// JScoin - Semana/Día 41: Wallet educativa básica
// PROTOTIPO EDUCATIVO. NO apto para producción.
// Generación de claves, firmas ECDSA y verificación de transacciones.
// Requiere: npm install elliptic

const crypto = require('crypto');
const EC = require('elliptic').ec;
const ec = new EC('secp256k1');

class Wallet {
  constructor() {
    this.keyPair = ec.genKeyPair();
    this.publicKey = this.keyPair.getPublic('hex');
    this.privateKey = this.keyPair.getPrivate('hex'); // Solo para demo educativa
  }

  getAddress() {
    return this.publicKey;
  }

  // Firma un mensaje (hash de la transacción)
  sign(dataHash) {
    const sig = this.keyPair.sign(dataHash);
    return sig.toDER('hex');
  }

  // Verifica una firma
  static verify(publicKey, dataHash, signature) {
    const key = ec.keyFromPublic(publicKey, 'hex');
    return key.verify(dataHash, signature);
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
    return crypto
      .createHash('sha256')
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
    if (this.fromAddress === null) return true; // Recompensa de minería
    if (!this.signature) {
      throw new Error('No hay firma en esta transacción');
    }
    return Wallet.verify(this.fromAddress, this.calculateHash(), this.signature);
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
    return crypto
      .createHash('sha256')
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
    for (const tx of this.transactions) {
      if (!tx.isValid()) return false;
    }
    return true;
  }
}

class Blockchain {
  constructor(difficulty = 2) {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = difficulty;
    this.pendingTransactions = [];
    this.miningReward = 100;
  }

  createGenesisBlock() {
    return new Block(Date.now(), [], '0');
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  minePendingTransactions(miningRewardAddress) {
    const rewardTx = new Transaction(null, miningRewardAddress, this.miningReward);
    this.pendingTransactions.push(rewardTx);

    const block = new Block(Date.now(), this.pendingTransactions, this.getLatestBlock().hash);
    block.mineBlock(this.difficulty);

    this.chain.push(block);
    this.pendingTransactions = [];
    return block;
  }

  addTransaction(transaction) {
    if (!transaction.fromAddress || !transaction.toAddress) {
      throw new Error('La transacción debe incluir from y to');
    }
    if (!transaction.isValid()) {
      throw new Error('Transacción no válida');
    }
    this.pendingTransactions.push(transaction);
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
}

// ========== DEMO / PRUEBAS VERIFICABLES ==========
console.log('=== JScoin Lab - Práctica 41: Wallet educativa básica ===');
console.log('PROTOTIPO EDUCATIVO - No apto para producción\n');

// Crear wallets
const alice = new Wallet();
const bob = new Wallet();

console.log('Wallet Alice:', alice.getAddress().substring(0, 24) + '...');
console.log('Wallet Bob:  ', bob.getAddress().substring(0, 24) + '...\n');

const jscoin = new Blockchain(2);

// Minar recompensa inicial para Alice
console.log('Minando bloque de recompensa para Alice...');
jscoin.minePendingTransactions(alice.getAddress());
console.log('Saldo Alice después de minar:', jscoin.getBalanceOfAddress(alice.getAddress()));

// Crear y firmar transacción Alice → Bob
const tx = new Transaction(alice.getAddress(), bob.getAddress(), 40);
tx.sign(alice);
jscoin.addTransaction(tx);

console.log('\nMinando segundo bloque...');
jscoin.minePendingTransactions(alice.getAddress());

console.log('\n--- Resultados ---');
console.log('Saldo Alice:', jscoin.getBalanceOfAddress(alice.getAddress()));
console.log('Saldo Bob:  ', jscoin.getBalanceOfAddress(bob.getAddress()));
console.log('¿Cadena válida?', jscoin.isChainValid());

// Prueba de verificación de firma
console.log('\n--- Verificación de firma ---');
const hash = tx.calculateHash();
console.log('Firma válida?', Wallet.verify(alice.getAddress(), hash, tx.signature));

// Prueba de alteración (debe fallar)
console.log('\n--- Prueba de alteración ---');
try {
  jscoin.chain[1].transactions[0].amount = 999;
  console.log('¿Cadena válida después de alterar?', jscoin.isChainValid());
} catch (e) {
  console.log('Validación falló como se esperaba:', e.message);
}

console.log('\nRecuerda: esto es solo un prototipo educativo.');
console.log('Repositorio: https://github.com/josejulianh/jscoin-lab');

module.exports = { Wallet, Transaction, Block, Blockchain };
