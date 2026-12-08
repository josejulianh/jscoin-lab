// JScoin - Semana/Día 35: Cierre del laboratorio - Exportación, métricas y checklist educativo
// PROTOTIPO EDUCATIVO. NO apto para producción.
// Cierre del laboratorio progresivo. Añade exportación y métricas finales.
// No tiene persistencia real, P2P, consenso de producción ni seguridad de nivel real.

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

function log(level, message, extra = {}) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [${level}] ${message}`, Object.keys(extra).length ? extra : '');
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
    this.startTime = Date.now();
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

  getMetrics() {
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
      uptimeSeconds: Math.floor((Date.now() - this.startTime) / 1000),
      labStatus: 'Cierre del laboratorio educativo'
    };
  }

  exportToCSV() {
    let csv = 'blockIndex,timestamp,from,to,amount,fee,txId\n';
    this.chain.forEach((block, index) => {
      block.transactions.forEach(tx => {
        csv += `${index},${block.timestamp},${tx.fromAddress || 'COINBASE'},${tx.toAddress},${tx.amount},${tx.fee || 0},${tx.id}\n`;
      });
    });
    return csv;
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
const jscoin = new Blockchain();
const miner = new Wallet();
const alice = new Wallet();
const bob = new Wallet();

log('INFO', '=== JScoin Lab - Práctica 35: Cierre del laboratorio ===');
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
    message: 'JScoin Lab - Práctica 35: Cierre del laboratorio (prototipo educativo)',
    wallets: {
      miner: miner.address,
      alice: alice.address,
      bob: bob.address
    },
    warning: 'PROTOTIPO EDUCATIVO. No apto para producción. Laboratorio finalizado.'
  });
});

app.get('/chain', (req, res) => res.json(jscoin.chain));
app.get('/stats', (req, res) => res.json(jscoin.getMetrics()));
app.get('/metrics', (req, res) => res.json({
  ...jscoin.getMetrics(),
  balances: {
    miner: jscoin.getBalanceOfAddress(miner.address),
    alice: jscoin.getBalanceOfAddress(alice.address),
    bob: jscoin.getBalanceOfAddress(bob.address)
  }
}));
app.get('/mempool', (req, res) => res.json(jscoin.pendingTransactions));
app.get('/balance/:address', (req, res) => {
  const balance = jscoin.getBalanceOfAddress(req.params.address);
  res.json({ address: req.params.address, balance });
});

app.get('/export/json', (req, res) => {
  res.setHeader('Content-Disposition', 'attachment; filename="jscoin-chain.json"');
  res.json({
    chain: jscoin.chain,
    metrics: jscoin.getMetrics(),
    exportedAt: new Date().toISOString(),
    warning: 'PROTOTIPO EDUCATIVO'
  });
});

app.get('/export/csv', (req, res) => {
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="jscoin-transactions.csv"');
  res.send(jscoin.exportToCSV());
});

app.get('/checklist', (req, res) => {
  res.json({
    title: 'Checklist educativo de producción (lo que FALTA para un sistema real)',
    items: [
      'Red P2P real con descubrimiento de peers y propagación gossip',
      'Consenso robusto (PoW con dificultad adaptativa real, o PoS, etc.) y resolución de forks',
      'Modelo UTXO completo o account model con estado verificado',
      'Sistema de scripts/contratos con verificación segura',
      'Persistencia en base de datos, backups y recuperación',
      'Seguridad de claves (hardware wallets, no exponer private keys)',
      'HTTPS, rate limiting real, autenticación robusta y auditoría',
      'Monitoreo, logging estructurado y alertas',
      'Pruebas exhaustivas, revisiones de código y auditoría de seguridad',
      'Gobernanza, upgrades y resistencia a ataques (51%, eclipse, etc.)'
    ],
    conclusion: 'Este laboratorio es solo educativo. Nunca uses este código con dinero real.'
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    chainValid: jscoin.isChainValid(),
    blocks: jscoin.chain.length,
    lab: 'Cierre - Práctica 35'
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
    jscoin.pendingTransactions.push(tx);
    broadcast({ type: 'mempool_update', mempool: jscoin.pendingTransactions });
    res.json({ message: 'Transacción añadida al mempool', txId: tx.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/mine', authMiddleware, (req, res) => {
  try {
    const { address } = req.body || {};
    if (!address || address !== req.userAddress) {
      return res.status(403).json({ error: 'Solo puedes minar con tu dirección autenticada' });
    }
    const block = jscoin.minePendingTransactions(address);
    broadcast({ type: 'new_block', block, chain: jscoin.chain });
    res.json({
      message: 'Bloque minado',
      blockIndex: jscoin.chain.length - 1,
      hash: block.hash,
      chainValid: jscoin.isChainValid()
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const PORT = 3000;
server.listen(PORT, () => {
  log('INFO', `Servidor educativo corriendo en http://localhost:${PORT}`);
  log('INFO', 'Nuevos endpoints: /export/json, /export/csv, /metrics, /checklist');
  log('INFO', '--- Fin de la práctica 35 (cierre del laboratorio) ---');
  log('INFO', 'Repositorio: https://github.com/josejulianh/jscoin-lab');
  log('INFO', '¡Gracias por completar el laboratorio progresivo de JScoin!');
});
