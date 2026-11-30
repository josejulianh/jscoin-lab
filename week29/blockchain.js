// JScoin - Semana/Día 29: API REST educativa básica con Express
// PROTOTIPO EDUCATIVO. NO apto para producción.
// Expone la cadena, mempool y balances vía HTTP de forma simplificada.
// No tiene autenticación, rate limiting, red P2P real ni seguridad de producción.

const crypto = require('crypto');
const EC = require('elliptic').ec;
const ec = new EC('secp256k1');
const express = require('express');
const app = express();
app.use(express.json());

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

// ========== DEMO + SERVIDOR ==========
const jscoin = new Blockchain();
const miner = new Wallet();
const alice = new Wallet();
const bob = new Wallet();

console.log('=== JScoin Lab - Práctica 29: API REST educativa ===');
console.log('PROTOTIPO EDUCATIVO - No apto para producción\n');
console.log('Wallets de demo:');
console.log('Miner:', miner.address.substring(0, 16) + '...');
console.log('Alice:', alice.address.substring(0, 16) + '...');
console.log('Bob  :', bob.address.substring(0, 16) + '...');

// Endpoints
app.get('/', (req, res) => {
  res.json({
    message: 'JScoin Lab - API REST educativa (prototipo)',
    endpoints: [
      'GET  /chain',
      'GET  /stats',
      'GET  /mempool',
      'GET  /balance/:address',
      'POST /transaction  {from, to, amount, fee?, privateKey?}',
      'POST /mine         {address}'
    ],
    warning: 'PROTOTIPO EDUCATIVO. No apto para producción.'
  });
});

app.get('/chain', (req, res) => {
  res.json(jscoin.chain);
});

app.get('/stats', (req, res) => {
  res.json(jscoin.getStats());
});

app.get('/mempool', (req, res) => {
  res.json(jscoin.pendingTransactions);
});

app.get('/balance/:address', (req, res) => {
  const balance = jscoin.getBalanceOfAddress(req.params.address);
  res.json({ address: req.params.address, balance });
});

app.post('/transaction', (req, res) => {
  try {
    const { from, to, amount, fee = 0, privateKey } = req.body;
    if (!from || !to || !amount) {
      return res.status(400).json({ error: 'Faltan from, to o amount' });
    }
    const tx = new Transaction(from, to, Number(amount), Number(fee));
    if (privateKey) {
      const key = ec.keyFromPrivate(privateKey);
      tx.sign(key);
    } else {
      // Demo: firma falsa simplificada solo para pruebas (NO usar en serio)
      tx.signature = 'demo-signature';
    }
    // En este prototipo aceptamos la tx de demo aunque la firma sea simplificada
    jscoin.pendingTransactions.push(tx);
    res.json({ message: 'Transacción añadida al mempool', txId: tx.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/mine', (req, res) => {
  const { address } = req.body;
  if (!address) return res.status(400).json({ error: 'Falta address del minero' });
  const block = jscoin.minePendingTransactions(address);
  res.json({
    message: 'Bloque minado',
    blockIndex: jscoin.chain.length - 1,
    hash: block.hash,
    transactions: block.transactions.length,
    chainValid: jscoin.isChainValid()
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`\nServidor educativo corriendo en http://localhost:${PORT}`);
  console.log('Prueba: curl http://localhost:3000/stats');
  console.log('\n--- Fin de la práctica 29 ---');
  console.log('Repositorio: https://github.com/josejulianh/jscoin-lab');
});
