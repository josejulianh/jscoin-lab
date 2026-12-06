// JScoin - Semana/Día 33: Rate Limiting educativo y protección básica
// PROTOTIPO EDUCATIVO. NO apto para producción.
// Añade rate limiting simple en memoria sobre la base de la práctica 32.
// No tiene Redis, ni protección DDoS real, ni seguridad de producción.

const crypto = require('crypto');
const EC = require('elliptic').ec;
const ec = new EC('secp256k1');
const express = require('express');
const path = require('path');
const http = require('http');
const WebSocket = require('ws');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const SECRET = 'jscoin-educational-secret-do-not-use-in-production';

// ========== RATE LIMITER EDUCATIVO (en memoria) ==========
const rateLimitStore = new Map(); // key -> { count, resetTime }

function rateLimit(windowMs = 60000, max = 10, keyGenerator = (req) => req.ip) {
  return (req, res, next) => {
    const key = keyGenerator(req);
    const now = Date.now();
    let record = rateLimitStore.get(key);

    if (!record || now > record.resetTime) {
      record = { count: 1, resetTime: now + windowMs };
      rateLimitStore.set(key, record);
    } else {
      record.count++;
    }

    res.set('X-RateLimit-Limit', max);
    res.set('X-RateLimit-Remaining', Math.max(0, max - record.count));
    res.set('X-RateLimit-Reset', record.resetTime);

    if (record.count > max) {
      const retryAfter = Math.ceil((record.resetTime - now) / 1000);
      res.set('Retry-After', retryAfter);
      console.log(`[RATE LIMIT] Bloqueado ${key} (${record.count}/${max})`);
      return res.status(429).json({
        error: 'Demasiadas peticiones. Inténtalo de nuevo más tarde.',
        retryAfter
      });
    }

    next();
  };
}

class Transaction {
  constructor(fromAddress, toAddress, amount, fee = 0) {
    this.fromAddress = fromAddress;
    this.toAddress = toAddress;
    this.amount = amount;
    this.fee = fee;
    this.timestamp = Date.now();
    this.signature = null;
    this.id = crypto.randomBytes(8).toString('hex');
  }

  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(this.fromAddress + this.toAddress + this.amount + this.fee + this.timestamp + this.id)
      .digest('hex');
  }

  sign(signingKey) {
    if (signingKey.getPublic('hex') !== this.fromAddress) {
      throw new Error('No puedes firmar transacciones de otras wallets');
    }
    const hashTx = this.calculateHash();
    const sig = signingKey.sign(hashTx, 'base64');
    this.signature = sig.toDER('hex');
  }

  isValid() {
    if (this.fromAddress === null) return true;
    if (!this.signature) return false;
    try {
      const publicKey = ec.keyFromPublic(this.fromAddress, 'hex');
      return publicKey.verify(this.calculateHash(), this.signature) && this.amount > 0 && this.fee >= 0;
    } catch (e) {
      return false;
    }
  }
}

class Block {
  constructor(timestamp, transactions, previousHash = '', difficulty = 2, miner = 'unknown') {
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.previousHash = previousHash;
    this.difficulty = difficulty;
    this.nonce = 0;
    this.miner = miner;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(this.previousHash + this.timestamp + JSON.stringify(this.transactions) + this.nonce + this.difficulty + this.miner)
      .digest('hex');
  }

  mineBlock() {
    const target = '0'.repeat(this.difficulty);
    while (this.hash.substring(0, this.difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }

  hasValidTransactions() {
    for (const tx of this.transactions) {
      if (!tx.isValid()) return false;
    }
    return true;
  }
}

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 2;
    this.pendingTransactions = [];
    this.miningReward = 50;
  }

  createGenesisBlock() {
    const genesis = new Block(Date.now(), [], '0', 2, 'genesis');
    genesis.hash = genesis.calculateHash();
    return genesis;
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  minePendingTransactions(miningRewardAddress) {
    const rewardTx = new Transaction(null, miningRewardAddress, this.miningReward);
    const block = new Block(
      Date.now(),
      [rewardTx, ...this.pendingTransactions],
      this.getLatestBlock().hash,
      this.difficulty,
      miningRewardAddress
    );
    block.mineBlock();
    this.chain.push(block);
    this.pendingTransactions = [];
    return block;
  }

  addTransaction(transaction) {
    if (!transaction.fromAddress || !transaction.toAddress) {
      throw new Error('Transacción debe incluir from y to');
    }
    if (!transaction.isValid()) {
      throw new Error('No se puede añadir transacción inválida');
    }
    this.pendingTransactions.push(transaction);
  }

  getBalanceOfAddress(address) {
    let balance = 0;
    for (const block of this.chain) {
      for (const tx of block.transactions) {
        if (tx.fromAddress === address) balance -= tx.amount + (tx.fee || 0);
        if (tx.toAddress === address) balance += tx.amount;
      }
    }
    return balance;
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];
      if (!current.hasValidTransactions()) return false;
      if (current.hash !== current.calculateHash()) return false;
      if (current.previousHash !== previous.hash) return false;
      if (current.hash.substring(0, current.difficulty) !== '0'.repeat(current.difficulty)) return false;
    }
    return true;
  }

  getStats() {
    let totalTx = 0;
    for (const block of this.chain) {
      totalTx += block.transactions.length;
    }
    return {
      blocks: this.chain.length,
      transactions: totalTx,
      pending: this.pendingTransactions.length,
      difficulty: this.difficulty,
      chainValid: this.isChainValid()
    };
  }
}

class Wallet {
  constructor() {
    this.keyPair = ec.genKeyPair();
    this.address = this.keyPair.getPublic('hex');
  }
}

// ========== AUTH HELPERS (EDUCATIVO) ==========
function generateToken(address) {
  const payload = { address, iat: Date.now() };
  const data = JSON.stringify(payload);
  const hmac = crypto.createHmac('sha256', SECRET).update(data).digest('hex');
  return Buffer.from(JSON.stringify({ data: payload, sig: hmac })).toString('base64');
}

function verifyToken(token) {
  try {
    const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
    const expected = crypto.createHmac('sha256', SECRET).update(JSON.stringify(decoded.data)).digest('hex');
    if (decoded.sig !== expected) return null;
    if (Date.now() - decoded.data.iat > 3600000) return null;
    return decoded.data.address;
  } catch (e) {
    return null;
  }
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token requerido. Usa Authorization: Bearer <token>' });
  }
  const token = authHeader.split(' ')[1];
  const address = verifyToken(token);
  if (!address) {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
  req.userAddress = address;
  next();
}

// ========== DEMO + SERVIDOR ==========
const jscoin = new Blockchain();
const miner = new Wallet();
const alice = new Wallet();
const bob = new Wallet();

console.log('=== JScoin Lab - Práctica 33: Rate Limiting educativo ===');
console.log('PROTOTIPO EDUCATIVO - No apto para producción\n');
console.log('Wallets de demo:');
console.log('Miner:', miner.address.substring(0, 16) + '...');
console.log('Alice:', alice.address.substring(0, 16) + '...');
console.log('Bob  :', bob.address.substring(0, 16) + '...');

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

function broadcast(data) {
  const message = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Rate limits educativos
const loginLimiter = rateLimit(60000, 5); // 5 login por minuto por IP
const txLimiter = rateLimit(60000, 10, (req) => req.userAddress || req.ip); // 10 tx por minuto
const mineLimiter = rateLimit(60000, 3, (req) => req.userAddress || req.ip); // 3 minados por minuto

// Login educativo (por dirección, sin password real)
app.post('/login', loginLimiter, (req, res) => {
  const { address } = req.body;
  if (!address) return res.status(400).json({ error: 'Falta address' });
  const token = generateToken(address);
  res.json({ token, address, message: 'Token educativo generado (expira en 1h)' });
});

// Endpoints públicos
app.get('/api/info', (req, res) => {
  res.json({
    message: 'JScoin Lab - Práctica 33: Rate Limiting educativo (prototipo)',
    wallets: {
      miner: miner.address,
      alice: alice.address,
      bob: bob.address
    },
    warning: 'PROTOTIPO EDUCATIVO. No apto para producción.'
  });
});

app.get('/chain', (req, res) => res.json(jscoin.chain));
app.get('/stats', (req, res) => res.json(jscoin.getStats()));
app.get('/mempool', (req, res) => res.json(jscoin.pendingTransactions));
app.get('/balance/:address', (req, res) => {
  const balance = jscoin.getBalanceOfAddress(req.params.address);
  res.json({ address: req.params.address, balance });
});

// Endpoints protegidos + rate limited
app.post('/transaction', authMiddleware, txLimiter, (req, res) => {
  try {
    const { from, to, amount, fee = 0, privateKey } = req.body;
    if (from !== req.userAddress) {
      return res.status(403).json({ error: 'Solo puedes enviar desde tu dirección autenticada' });
    }
    if (!from || !to || !amount) {
      return res.status(400).json({ error: 'Faltan from, to o amount' });
    }
    const tx = new Transaction(from, to, Number(amount), Number(fee));
    if (privateKey) {
      const key = ec.keyFromPrivate(privateKey);
      tx.sign(key);
    } else {
      tx.signature = 'demo-signature';
    }
    jscoin.pendingTransactions.push(tx);

    broadcast({ type: 'mempool_update', mempool: jscoin.pendingTransactions, stats: jscoin.getStats() });

    res.json({ message: 'Transacción añadida al mempool', txId: tx.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/mine', authMiddleware, mineLimiter, (req, res) => {
  const { address } = req.body;
  if (!address) return res.status(400).json({ error: 'Falta address del minero' });
  if (address !== req.userAddress) {
    return res.status(403).json({ error: 'Solo puedes minar con tu dirección autenticada' });
  }
  const block = jscoin.minePendingTransactions(address);

  broadcast({
    type: 'new_block',
    block,
    chain: jscoin.chain,
    mempool: jscoin.pendingTransactions,
    stats: jscoin.getStats()
  });

  res.json({
    message: 'Bloque minado',
    blockIndex: jscoin.chain.length - 1,
    hash: block.hash,
    transactions: block.transactions.length,
    chainValid: jscoin.isChainValid()
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`\nServidor educativo corriendo en http://localhost:${PORT}`);
  console.log(`WebSocket en ws://localhost:${PORT}`);
  console.log('Rate limits: login 5/min, tx 10/min, mine 3/min');
  console.log('Endpoints protegidos requieren Authorization: Bearer <token>');
  console.log('Obtén token en POST /login { "address": "..." }');
  console.log('\n--- Fin de la práctica 33 ---');
  console.log('Repositorio: https://github.com/josejulianh/jscoin-lab');
});
