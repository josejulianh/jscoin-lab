// JScoin - Semana/Día 37: Sharding educativo básico (opcional avanzado)
// PROTOTIPO EDUCATIVO. NO apto para producción.
// Extiende el laboratorio con un modelo de sharding muy simplificado (varias cadenas locales).
// No tiene P2P real, cross-shard real ni seguridad de producción.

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
const NUM_SHARDS = 3;

function log(level, message, extra = {}) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level}] ${message}`, Object.keys(extra).length ? extra : '');
}

class Transaction {
  constructor(fromAddress, toAddress, amount, fee = 0, data = null) {
    this.fromAddress = fromAddress;
    this.toAddress = toAddress;
    this.amount = amount;
    this.fee = fee;
    this.timestamp = Date.now();
    this.signature = null;
    this.id = crypto.randomBytes(8).toString('hex');
    this.data = data;
  }

  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(this.fromAddress + this.toAddress + this.amount + this.fee + this.timestamp + this.id + JSON.stringify(this.data || ''))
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
  constructor(timestamp, transactions, previousHash = '', difficulty = 2, miner = 'unknown', shardId = 0) {
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.previousHash = previousHash;
    this.difficulty = difficulty;
    this.nonce = 0;
    this.miner = miner;
    this.shardId = shardId;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(this.previousHash + this.timestamp + JSON.stringify(this.transactions) + this.nonce + this.difficulty + this.miner + this.shardId)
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

class Shard {
  constructor(id) {
    this.id = id;
    this.chain = [this.createGenesisBlock()];
    this.pendingTransactions = [];
    this.difficulty = 2;
    this.miningReward = 50;
  }

  createGenesisBlock() {
    const genesis = new Block(Date.now(), [], '0', 2, 'genesis', this.id);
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
      miningRewardAddress,
      this.id
    );
    block.mineBlock();
    this.chain.push(block);
    this.pendingTransactions = [];
    return block;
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
}

class ShardedBlockchain {
  constructor(numShards = NUM_SHARDS) {
    this.shards = [];
    for (let i = 0; i < numShards; i++) {
      this.shards.push(new Shard(i));
    }
    this.startTime = Date.now();
  }

  // Asigna shard basado en el hash de la dirección de destino
  getShardForAddress(address) {
    if (!address) return 0;
    const hash = crypto.createHash('sha256').update(address).digest('hex');
    const num = parseInt(hash.substring(0, 8), 16);
    return num % this.shards.length;
  }

  addTransaction(transaction) {
    if (!transaction.fromAddress || !transaction.toAddress) {
      throw new Error('Transacción debe incluir from y to');
    }
    if (!transaction.isValid()) {
      throw new Error('No se puede añadir transacción inválida');
    }
    const shardId = this.getShardForAddress(transaction.toAddress);
    this.shards[shardId].pendingTransactions.push(transaction);
    return shardId;
  }

  mineShard(shardId, miningRewardAddress) {
    if (shardId < 0 || shardId >= this.shards.length) {
      throw new Error('Shard inválido');
    }
    return this.shards[shardId].minePendingTransactions(miningRewardAddress);
  }

  getBalanceOfAddress(address) {
    // Balance total sumando todos los shards (educativo)
    let total = 0;
    for (const shard of this.shards) {
      total += shard.getBalanceOfAddress(address);
    }
    return total;
  }

  getMetrics() {
    const shardStats = this.shards.map(s => ({
      id: s.id,
      blocks: s.chain.length,
      pending: s.pendingTransactions.length,
      valid: s.isChainValid()
    }));
    return {
      numShards: this.shards.length,
      shards: shardStats,
      uptimeSeconds: Math.floor((Date.now() - this.startTime) / 1000),
      labStatus: 'Práctica 37 - Sharding educativo'
    };
  }
}

class Wallet {
  constructor() {
    this.keyPair = ec.genKeyPair();
    this.address = this.keyPair.getPublic('hex');
  }
}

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
const jscoin = new ShardedBlockchain(NUM_SHARDS);
const miner = new Wallet();
const alice = new Wallet();
const bob = new Wallet();

log('INFO', '=== JScoin Lab - Práctica 37: Sharding educativo básico ===');
log('INFO', 'PROTOTIPO EDUCATIVO - No apto para producción');
log('INFO', `Miner: ${miner.address.substring(0, 16)}...`);
log('INFO', `Alice: ${alice.address.substring(0, 16)}...`);
log('INFO', `Bob  : ${bob.address.substring(0, 16)}...`);
log('INFO', `Número de shards: ${NUM_SHARDS}`);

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

app.use((req, res, next) => {
  log('INFO', `${req.method} ${req.path}`);
  next();
});

app.post('/login', (req, res) => {
  const { address } = req.body || {};
  if (!address || typeof address !== 'string') {
    return res.status(400).json({ error: 'Falta address válida' });
  }
  const token = generateToken(address);
  res.json({ token, address, message: 'Token educativo generado (expira en 1h)' });
});

app.get('/api/info', (req, res) => {
  res.json({
    message: 'JScoin Lab - Práctica 37: Sharding educativo básico (prototipo educativo)',
    wallets: {
      miner: miner.address,
      alice: alice.address,
      bob: bob.address
    },
    numShards: NUM_SHARDS,
    warning: 'PROTOTIPO EDUCATIVO. No apto para producción.'
  });
});

app.get('/shards', (req, res) => {
  res.json(jscoin.getMetrics());
});

app.get('/shards/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id < 0 || id >= jscoin.shards.length) {
    return res.status(400).json({ error: 'Shard inválido' });
  }
  res.json(jscoin.shards[id].chain);
});

app.get('/metrics', (req, res) => res.json({
  ...jscoin.getMetrics(),
  balances: {
    miner: jscoin.getBalanceOfAddress(miner.address),
    alice: jscoin.getBalanceOfAddress(alice.address),
    bob: jscoin.getBalanceOfAddress(bob.address)
  }
}));

app.get('/balance/:address', (req, res) => {
  const balance = jscoin.getBalanceOfAddress(req.params.address);
  res.json({ address: req.params.address, balance, note: 'Balance total sumando todos los shards (educativo)' });
});

app.get('/health', (req, res) => {
  const allValid = jscoin.shards.every(s => s.isChainValid());
  res.json({
    status: 'ok',
    allShardsValid: allValid,
    shards: jscoin.shards.length,
    lab: 'Práctica 37 - Sharding educativo'
  });
});

app.post('/transaction', authMiddleware, (req, res) => {
  try {
    const { from, to, amount, fee = 0, privateKey } = req.body;
    if (from !== req.userAddress) {
      return res.status(403).json({ error: 'Solo puedes enviar desde tu dirección autenticada' });
    }
    const tx = new Transaction(from, to, Number(amount), Number(fee));
    if (privateKey) {
      const key = ec.keyFromPrivate(privateKey);
      tx.sign(key);
    } else {
      tx.signature = 'demo-signature';
    }
    const shardId = jscoin.addTransaction(tx);
    broadcast({ type: 'tx_added', shardId, txId: tx.id });
    res.json({ message: 'Transacción añadida al mempool del shard', txId: tx.id, shardId });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/mine', authMiddleware, (req, res) => {
  try {
    const { address, shardId } = req.body || {};
    if (!address || address !== req.userAddress) {
      return res.status(403).json({ error: 'Solo puedes minar con tu dirección autenticada' });
    }
    const sid = parseInt(shardId);
    if (isNaN(sid)) {
      return res.status(400).json({ error: 'Debes indicar shardId' });
    }
    const block = jscoin.mineShard(sid, address);
    broadcast({ type: 'new_block', shardId: sid, block });
    res.json({
      message: 'Bloque minado en el shard',
      shardId: sid,
      blockIndex: jscoin.shards[sid].chain.length - 1,
      hash: block.hash,
      chainValid: jscoin.shards[sid].isChainValid()
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const PORT = 3000;
server.listen(PORT, () => {
  log('INFO', `Servidor educativo corriendo en http://localhost:${PORT}`);
  log('INFO', `Shards: GET /shards , GET /shards/:id`);
  log('INFO', '--- Fin de la práctica 37 (sharding educativo) ---');
  log('INFO', 'Repositorio: https://github.com/josejulianh/jscoin-lab');
});
