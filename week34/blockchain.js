// JScoin - Semana/Día 34: Validación de entradas, middleware de errores y logging educativo
// PROTOTIPO EDUCATIVO. NO apto para producción.
// Añade validación básica de entradas y manejo centralizado de errores sobre la base de la práctica 33.
// No tiene esquemas avanzados (Joi/Zod), logging persistente ni seguridad de producción.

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

// ========== LOGGING EDUCATIVO ==========
function log(level, message, extra = {}) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level}] ${message}`, Object.keys(extra).length ? extra : '');
}

// ========== RATE LIMITER EDUCATIVO (en memoria) ==========
const rateLimitStore = new Map();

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
      log('WARN', `Rate limit bloqueado ${key} (${record.count}/${max})`);
      return res.status(429).json({
        error: 'Demasiadas peticiones. Inténtalo de nuevo más tarde.',
        retryAfter
      });
    }

    next();
  };
}

// ========== VALIDACIÓN EDUCATIVA ==========
function validateTransactionBody(req, res, next) {
  const { from, to, amount, fee = 0, privateKey } = req.body || {};

  if (!from || typeof from !== 'string' || from.length < 10) {
    return res.status(400).json({ error: 'Campo "from" requerido y debe ser una dirección válida (string largo)' });
  }
  if (!to || typeof to !== 'string' || to.length < 10) {
    return res.status(400).json({ error: 'Campo "to" requerido y debe ser una dirección válida' });
  }
  if (amount === undefined || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'Campo "amount" requerido, debe ser número > 0' });
  }
  if (typeof fee !== 'number' || fee < 0) {
    return res.status(400).json({ error: 'Campo "fee" debe ser número >= 0' });
  }
  if (privateKey && typeof privateKey !== 'string') {
    return res.status(400).json({ error: 'privateKey debe ser string si se proporciona' });
  }

  next();
}

// ========== ERROR MIDDLEWARE EDUCATIVO ==========
function errorHandler(err, req, res, next) {
  log('ERROR', `Error no controlado en ${req.method} ${req.path}`, { message: err.message, stack: err.stack?.split('\n')[0] });
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
    warning: 'PROTOTIPO EDUCATIVO - No expongas detalles en producción'
  });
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
    this.errorCount = 0;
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
      chainValid: this.isChainValid(),
      errorCount: this.errorCount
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

log('INFO', '=== JScoin Lab - Práctica 34: Validación y errores educativos ===');
log('INFO', 'PROTOTIPO EDUCATIVO - No apto para producción');
log('INFO', `Miner: ${miner.address.substring(0, 16)}...`);
log('INFO', `Alice: ${alice.address.substring(0, 16)}...`);
log('INFO', `Bob  : ${bob.address.substring(0, 16)}...`);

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
const loginLimiter = rateLimit(60000, 5);
const txLimiter = rateLimit(60000, 10, (req) => req.userAddress || req.ip);
const mineLimiter = rateLimit(60000, 3, (req) => req.userAddress || req.ip);

// Logging simple de peticiones
app.use((req, res, next) => {
  log('INFO', `${req.method} ${req.path}`);
  next();
});

// Login educativo
app.post('/login', loginLimiter, (req, res) => {
  const { address } = req.body || {};
  if (!address || typeof address !== 'string') {
    return res.status(400).json({ error: 'Falta address válida' });
  }
  const token = generateToken(address);
  log('INFO', `Login educativo para ${address.substring(0, 16)}...`);
  res.json({ token, address, message: 'Token educativo generado (expira en 1h)' });
});

// Endpoints públicos
app.get('/api/info', (req, res) => {
  res.json({
    message: 'JScoin Lab - Práctica 34: Validación y errores educativos (prototipo)',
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

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    chainValid: jscoin.isChainValid(),
    blocks: jscoin.chain.length,
    errors: jscoin.errorCount,
    uptime: process.uptime()
  });
});

// Endpoints protegidos + rate limited + validación
app.post('/transaction', authMiddleware, txLimiter, validateTransactionBody, (req, res, next) => {
  try {
    const { from, to, amount, fee = 0, privateKey } = req.body;
    if (from !== req.userAddress) {
      return res.status(403).json({ error: 'Solo puedes enviar desde tu dirección autenticada' });
    }
    const tx = new Transaction(from, to, Number(amount), Number(fee));
    if (privateKey) {
      try {
        const key = ec.keyFromPrivate(privateKey);
        tx.sign(key);
      } catch (e) {
        jscoin.errorCount++;
        throw new Error('privateKey inválida o no coincide con from');
      }
    } else {
      tx.signature = 'demo-signature';
    }
    jscoin.pendingTransactions.push(tx);

    broadcast({ type: 'mempool_update', mempool: jscoin.pendingTransactions, stats: jscoin.getStats() });

    log('INFO', `Tx añadida: ${tx.id} (${amount} de ${from.substring(0, 8)}...)`);
    res.json({ message: 'Transacción añadida al mempool', txId: tx.id });
  } catch (err) {
    jscoin.errorCount++;
    next(err);
  }
});

app.post('/mine', authMiddleware, mineLimiter, (req, res, next) => {
  try {
    const { address } = req.body || {};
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

    log('INFO', `Bloque minado #${jscoin.chain.length - 1} por ${address.substring(0, 8)}...`);
    res.json({
      message: 'Bloque minado',
      blockIndex: jscoin.chain.length - 1,
      hash: block.hash,
      transactions: block.transactions.length,
      chainValid: jscoin.isChainValid()
    });
  } catch (err) {
    jscoin.errorCount++;
    next(err);
  }
});

// Middleware de errores al final
app.use(errorHandler);

const PORT = 3000;
server.listen(PORT, () => {
  log('INFO', `Servidor educativo corriendo en http://localhost:${PORT}`);
  log('INFO', `WebSocket en ws://localhost:${PORT}`);
  log('INFO', 'Rate limits: login 5/min, tx 10/min, mine 3/min');
  log('INFO', 'Endpoints protegidos requieren Authorization: Bearer <token>');
  log('INFO', 'Obtén token en POST /login { "address": "..." }');
  log('INFO', '--- Fin de la práctica 34 ---');
  log('INFO', 'Repositorio: https://github.com/josejulianh/jscoin-lab');
});
