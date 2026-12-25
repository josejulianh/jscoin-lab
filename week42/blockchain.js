// JScoin - Semana/Día 42: Persistencia educativa de wallets
// PROTOTIPO EDUCATIVO. NO apto para producción.
// Guarda y carga la wallet con cifrado simple (AES) solo para demo.
// Requiere: npm install elliptic

const crypto = require('crypto');
const EC = require('elliptic').ec;
const ec = new EC('secp256k1');
const fs = require('fs');

class Wallet {
  constructor() {
    this.keyPair = ec.genKeyPair();
    this.publicKey = this.keyPair.getPublic('hex');
    this.privateKey = this.keyPair.getPrivate('hex'); // Solo para demo educativa
  }

  getAddress() {
    return this.publicKey;
  }

  sign(dataHash) {
    const sig = this.keyPair.sign(dataHash);
    return sig.toDER('hex');
  }

  static verify(publicKey, dataHash, signature) {
    const key = ec.keyFromPublic(publicKey, 'hex');
    return key.verify(dataHash, signature);
  }

  // Persistencia educativa: guarda la clave privada cifrada con una contraseña
  // ADVERTENCIA: AES simple con contraseña débil. NO usar en producción.
  save(filename, password) {
    const iv = crypto.randomBytes(16);
    const key = crypto.scryptSync(password, 'jscoin-salt-educativo', 32);
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
    let encrypted = cipher.update(this.privateKey, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const data = { iv: iv.toString('hex'), encrypted, publicKey: this.publicKey };
    fs.writeFileSync(filename, JSON.stringify(data, null, 2));
    console.log(`Wallet guardada en ${filename} (cifrada educativamente)`);
  }

  static load(filename, password) {
    const data = JSON.parse(fs.readFileSync(filename, 'utf8'));
    const key = crypto.scryptSync(password, 'jscoin-salt-educativo', 32);
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, Buffer.from(data.iv, 'hex'));
    let decrypted = decipher.update(data.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    const wallet = new Wallet();
    // Reconstruir keyPair desde la privada (simplificado)
    wallet.keyPair = ec.keyFromPrivate(decrypted, 'hex');
    wallet.publicKey = wallet.keyPair.getPublic('hex');
    wallet.privateKey = decrypted;
    if (wallet.publicKey !== data.publicKey) {
      throw new Error('Clave pública no coincide (contraseña incorrecta o archivo corrupto)');
    }
    return wallet;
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
    if (this.fromAddress === null) return true;
    if (!this.signature) throw new Error('No hay firma');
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

  getTransactionHistory(address) {
    const history = [];
    for (const block of this.chain) {
      for (const tx of block.transactions) {
        if (tx.fromAddress === address || tx.toAddress === address) {
          history.push({
            type: tx.fromAddress === address ? 'enviado' : 'recibido',
            amount: tx.amount,
            from: tx.fromAddress,
            to: tx.toAddress,
            timestamp: tx.timestamp,
            blockHash: block.hash.substring(0, 16) + '...'
          });
        }
      }
    }
    return history;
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
console.log('=== JScoin Lab - Práctica 42: Persistencia educativa de wallets ===');
console.log('PROTOTIPO EDUCATIVO - No apto para producción\n');

const password = 'clave-educativa-123'; // NUNCA uses contraseñas así en la vida real
const walletFile = 'alice-wallet.json';

// Crear y guardar wallet
let alice = new Wallet();
console.log('Wallet Alice creada:', alice.getAddress().substring(0, 24) + '...');
alice.save(walletFile, password);

// Cargar wallet (simulando reinicio)
console.log('\nCargando wallet desde archivo...');
alice = Wallet.load(walletFile, password);
console.log('Wallet Alice cargada:', alice.getAddress().substring(0, 24) + '...');

const bob = new Wallet();
const jscoin = new Blockchain(2);

// Minar recompensa
jscoin.minePendingTransactions(alice.getAddress());
console.log('\nSaldo Alice tras minar:', jscoin.getBalanceOfAddress(alice.getAddress()));

// Transacción
const tx = new Transaction(alice.getAddress(), bob.getAddress(), 25);
tx.sign(alice);
jscoin.addTransaction(tx);
jscoin.minePendingTransactions(alice.getAddress());

console.log('\n--- Resultados ---');
console.log('Saldo Alice:', jscoin.getBalanceOfAddress(alice.getAddress()));
console.log('Saldo Bob:  ', jscoin.getBalanceOfAddress(bob.getAddress()));
console.log('¿Cadena válida?', jscoin.isChainValid());

console.log('\n--- Historial de Alice ---');
console.log(JSON.stringify(jscoin.getTransactionHistory(alice.getAddress()), null, 2));

// Prueba de contraseña incorrecta
console.log('\n--- Prueba contraseña incorrecta ---');
try {
  Wallet.load(walletFile, 'mala-contraseña');
} catch (e) {
  console.log('Error esperado:', e.message);
}

console.log('\nRecuerda: esto es solo un prototipo educativo.');
console.log('Repositorio: https://github.com/josejulianh/jscoin-lab');

module.exports = { Wallet, Transaction, Block, Blockchain };
