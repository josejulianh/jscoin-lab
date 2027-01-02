// JScoin - Semana/Día 46: WebSockets educativos para notificaciones en tiempo real
// PROTOTIPO EDUCATIVO. NO apto para producción.
// Añade WebSockets (ws) para notificar en tiempo real minería, exportación e importación.
// Requiere: npm install elliptic express ws
// Continuación de la práctica 45.

const crypto = require('crypto');
const EC = require('elliptic').ec;
const ec = new EC('secp256k1');
const express = require('express');
const { WebSocketServer } = require('ws');
const http = require('http');

class Wallet {
  constructor() {
    this.keyPair = ec.genKeyPair();
    this.publicKey = this.keyPair.getPublic('hex');
    this.privateKey = this.keyPair.getPrivate('hex');
  }

  getAddress() {
    return this.publicKey;
  }

  sign(dataHash) {
    return this.keyPair.sign(dataHash).toDER('hex');
  }

  static verify(publicKey, dataHash, signature) {
    try {
      const key = ec.keyFromPublic(publicKey, 'hex');
      return key.verify(dataHash, signature);
    } catch {
      return false;
    }
  }
}

class Transaction {
  constructor(fromAddress, toAddress, amount) {
    this.fromAddress = fromAddress;
    this.toAddress = toAddress;
    this.amount = amount;
    this.timestamp = Date.now();
    this.signature = null;
  }

  calculateHash() {
    return crypto.createHash('sha256')
      .update(this.fromAddress + this.toAddress + this.amount + this.timestamp)
      .digest('hex');
  }

  sign(wallet) {
    if (wallet.getAddress() !== this.fromAddress) {
      throw new Error('No puedes firmar transacciones de otras wallets');
    }
    this.signature = wallet.sign(this.calculateHash());
  }

  isValid() {
    if (this.fromAddress === null) return true;
    if (!this.signature) return false;
    return Wallet.verify(this.fromAddress, this.calculateHash(), this.signature);
  }

  toJSON() {
    return {
      fromAddress: this.fromAddress,
      toAddress: this.toAddress,
      amount: this.amount,
      timestamp: this.timestamp,
      signature: this.signature
    };
  }

  static fromJSON(obj) {
    const tx = new Transaction(obj.fromAddress, obj.toAddress, obj.amount);
    tx.timestamp = obj.timestamp;
    tx.signature = obj.signature;
    return tx;
  }
}

class Block {
  constructor(timestamp, transactions, previousHash = '') {
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return crypto.createHash('sha256')
      .update(this.previousHash + this.timestamp + JSON.stringify(this.transactions) + this.nonce)
      .digest('hex');
  }

  mineBlock(difficulty = 2) {
    const target = '0'.repeat(difficulty);
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }

  hasValidTransactions() {
    return this.transactions.every(tx => tx.isValid());
  }

  toJSON() {
    return {
      timestamp: this.timestamp,
      transactions: this.transactions.map(tx => tx.toJSON ? tx.toJSON() : tx),
      previousHash: this.previousHash,
      nonce: this.nonce,
      hash: this.hash
    };
  }

  static fromJSON(obj) {
    const txs = (obj.transactions || []).map(tx => Transaction.fromJSON(tx));
    const block = new Block(obj.timestamp, txs, obj.previousHash);
    block.nonce = obj.nonce;
    block.hash = obj.hash;
    return block;
  }
}

class Blockchain {
  constructor(difficulty = 2) {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = difficulty;
    this.pendingTransactions = [];
    this.miningReward = 100;
    this.broadcast = null; // función de broadcast WS (inyectada)
  }

  createGenesisBlock() {
    return new Block(Date.now(), [], '0');
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  setBroadcast(fn) {
    this.broadcast = fn;
  }

  minePendingTransactions(miningRewardAddress) {
    const rewardTx = new Transaction(null, miningRewardAddress, this.miningReward);
    this.pendingTransactions.push(rewardTx);
    const block = new Block(Date.now(), this.pendingTransactions, this.getLatestBlock().hash);
    block.mineBlock(this.difficulty);
    this.chain.push(block);
    this.pendingTransactions = [];
    if (this.broadcast) {
      this.broadcast({ type: 'blockMined', hash: block.hash, blocks: this.chain.length });
    }
    return block;
  }

  addTransaction(transaction) {
    if (!transaction.fromAddress || !transaction.toAddress) throw new Error('Faltan direcciones');
    if (!transaction.isValid()) throw new Error('Transacción no válida');
    this.pendingTransactions.push(transaction);
    if (this.broadcast) {
      this.broadcast({ type: 'txAdded', pending: this.pendingTransactions.length });
    }
  }

  getBalanceOfAddress(address) {
    let balance = 0;
    for (const block of this.chain) {
      for (const tx of block.transactions) {
        if (tx.fromAddress === address) balance -= tx.amount;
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
    }
    return true;
  }

  toExportJSON() {
    return {
      difficulty: this.difficulty,
      miningReward: this.miningReward,
      chain: this.chain.map(b => b.toJSON()),
      pendingTransactions: this.pendingTransactions.map(tx => tx.toJSON())
    };
  }

  static fromExportJSON(data) {
    const bc = new Blockchain(data.difficulty || 2);
    bc.miningReward = data.miningReward || 100;
    bc.chain = (data.chain || []).map(b => Block.fromJSON(b));
    bc.pendingTransactions = (data.pendingTransactions || []).map(tx => Transaction.fromJSON(tx));
    return bc;
  }
}

function runAutomatedDemo() {
  console.log('=== DEMO AUTOMÁTICA - Práctica 46 ===');
  const alice = new Wallet();
  const bob = new Wallet();
  let chain = new Blockchain(2);

  chain.minePendingTransactions(alice.getAddress());
  const tx = new Transaction(alice.getAddress(), bob.getAddress(), 40);
  tx.sign(alice);
  chain.addTransaction(tx);
  chain.minePendingTransactions(alice.getAddress());

  console.log('Cadena válida:', chain.isChainValid());
  console.log('Bloques:', chain.chain.length);
  console.log('DEMO OK\n');
  return chain;
}

function startServer(chain) {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });

  const clients = new Set();

  wss.on('connection', (ws) => {
    clients.add(ws);
    ws.send(JSON.stringify({ type: 'welcome', blocks: chain.chain.length }));
    ws.on('close', () => clients.delete(ws));
  });

  const broadcast = (msg) => {
    const data = JSON.stringify(msg);
    for (const client of clients) {
      if (client.readyState === 1) client.send(data);
    }
  };

  chain.setBroadcast(broadcast);

  app.get('/api/status', (req, res) => {
    res.json({
      blocks: chain.chain.length,
      pending: chain.pendingTransactions.length,
      valid: chain.isChainValid(),
      difficulty: chain.difficulty
    });
  });

  app.get('/api/chain/export', (req, res) => {
    broadcast({ type: 'exportRequested' });
    res.json(chain.toExportJSON());
  });

  app.post('/api/chain/import', (req, res) => {
    try {
      const imported = Blockchain.fromExportJSON(req.body);
      if (!imported.isChainValid()) {
        return res.status(400).json({ error: 'Cadena importada no válida' });
      }
      chain.chain = imported.chain;
      chain.pendingTransactions = imported.pendingTransactions;
      chain.difficulty = imported.difficulty;
      chain.miningReward = imported.miningReward;
      broadcast({ type: 'chainImported', blocks: chain.chain.length });
      res.json({ ok: true, blocks: chain.chain.length, valid: chain.isChainValid() });
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });

  app.post('/api/mine', (req, res) => {
    const address = req.body.address || 'miner';
    const block = chain.minePendingTransactions(address);
    res.json({ ok: true, hash: block.hash, blocks: chain.chain.length });
  });

  app.get('/api/balance/:address', (req, res) => {
    const address = req.params.address;
    res.json({ address: address.substring(0, 16) + '...', balance: chain.getBalanceOfAddress(address) });
  });

  const PORT = 3000;
  server.listen(PORT, () => {
    console.log(`API + WebSocket educativo en http://localhost:${PORT}`);
    console.log('WS: ws://localhost:3000');
    console.log('Endpoints: /api/status  /api/chain/export  /api/chain/import  /api/mine  /api/balance/:address');
    console.log('PROTOTIPO EDUCATIVO - No apto para producción');
  });
}

console.log('=== JScoin Lab - Práctica 46: WebSockets educativos tiempo real ===');
console.log('PROTOTIPO EDUCATIVO - No apto para producción\n');

const chain = runAutomatedDemo();
startServer(chain);

module.exports = { Wallet, Transaction, Block, Blockchain };
