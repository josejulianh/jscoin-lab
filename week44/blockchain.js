// JScoin - Semana/Día 44: Exportación e importación de la cadena completa
// PROTOTIPO EDUCATIVO. NO apto para producción.
// Añade export/import de la cadena a JSON + comandos en el CLI.
// Requiere: npm install elliptic
// Continuación de la práctica 43.

const crypto = require('crypto');
const EC = require('elliptic').ec;
const ec = new EC('secp256k1');
const fs = require('fs');
const readline = require('readline');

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

  save(filename, password) {
    const iv = crypto.randomBytes(16);
    const key = crypto.scryptSync(password, 'jscoin-salt-educativo', 32);
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
    let encrypted = cipher.update(this.privateKey, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const data = { iv: iv.toString('hex'), encrypted, publicKey: this.publicKey };
    fs.writeFileSync(filename, JSON.stringify(data, null, 2));
    return filename;
  }

  static load(filename, password) {
    if (!fs.existsSync(filename)) throw new Error('Archivo no encontrado');
    const data = JSON.parse(fs.readFileSync(filename, 'utf8'));
    const key = crypto.scryptSync(password, 'jscoin-salt-educativo', 32);
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, Buffer.from(data.iv, 'hex'));
    let decrypted = decipher.update(data.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    const wallet = new Wallet();
    wallet.keyPair = ec.keyFromPrivate(decrypted, 'hex');
    wallet.publicKey = wallet.keyPair.getPublic('hex');
    wallet.privateKey = decrypted;
    if (wallet.publicKey !== data.publicKey) {
      throw new Error('Contraseña incorrecta o archivo corrupto');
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
    if (!transaction.fromAddress || !transaction.toAddress) throw new Error('Faltan direcciones');
    if (!transaction.isValid()) throw new Error('Transacción no válida');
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
            counterparty: tx.fromAddress === address ? tx.toAddress : tx.fromAddress,
            timestamp: tx.timestamp,
            block: block.hash.substring(0, 12) + '...'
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

  exportToFile(filename = 'chain-backup.json') {
    const data = {
      difficulty: this.difficulty,
      miningReward: this.miningReward,
      chain: this.chain.map(b => b.toJSON()),
      pendingTransactions: this.pendingTransactions.map(tx => tx.toJSON())
    };
    fs.writeFileSync(filename, JSON.stringify(data, null, 2));
    return filename;
  }

  static importFromFile(filename = 'chain-backup.json') {
    if (!fs.existsSync(filename)) throw new Error('Archivo de cadena no encontrado');
    const data = JSON.parse(fs.readFileSync(filename, 'utf8'));
    const bc = new Blockchain(data.difficulty || 2);
    bc.miningReward = data.miningReward || 100;
    bc.chain = (data.chain || []).map(b => Block.fromJSON(b));
    bc.pendingTransactions = (data.pendingTransactions || []).map(tx => Transaction.fromJSON(tx));
    return bc;
  }
}

function runAutomatedDemo() {
  console.log('=== DEMO AUTOMÁTICA - Práctica 44 ===');
  const password = 'demo-44';
  const walletFile = 'demo-wallet.json';
  const chainFile = 'chain-backup.json';

  let alice = new Wallet();
  alice.save(walletFile, password);
  alice = Wallet.load(walletFile, password);

  const bob = new Wallet();
  let chain = new Blockchain(2);

  chain.minePendingTransactions(alice.getAddress());
  const tx = new Transaction(alice.getAddress(), bob.getAddress(), 40);
  tx.sign(alice);
  chain.addTransaction(tx);
  chain.minePendingTransactions(alice.getAddress());

  const originalBalance = chain.getBalanceOfAddress(alice.getAddress());
  chain.exportToFile(chainFile);
  console.log('Cadena exportada a', chainFile);

  const imported = Blockchain.importFromFile(chainFile);
  console.log('Cadena importada. Válida:', imported.isChainValid());
  console.log('Saldo original Alice:', originalBalance);
  console.log('Saldo importado Alice:', imported.getBalanceOfAddress(alice.getAddress()));
  console.log('DEMO OK\n');
  return { alice, bob, chain: imported };
}

async function startCLI() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const question = (q) => new Promise(resolve => rl.question(q, resolve));

  let currentWallet = null;
  let chain = new Blockchain(2);
  const walletFile = 'cli-wallet.json';
  const chainFile = 'cli-chain.json';

  console.log('\n=== JScoin Lab - CLI Educativo (Práctica 44) ===');
  console.log('PROTOTIPO EDUCATIVO - No apto para producción');
  console.log('Comandos: create | load | balance | history | send | mine | export | import | status | help | exit\n');

  while (true) {
    const cmd = (await question('jscoin> ')).trim().toLowerCase();

    if (cmd === 'exit' || cmd === 'quit') {
      console.log('Hasta luego. Recuerda: solo educativo.');
      break;
    }

    if (cmd === 'help') {
      console.log(`
create          - Crear nueva wallet y guardarla
load            - Cargar wallet desde archivo
balance         - Ver saldo de la wallet actual
history         - Ver historial de transacciones
mine            - Minar bloque pendiente (recompensa a ti)
send <dir> <amt>- Crear y firmar tx (luego mine para confirmar)
export          - Exportar cadena completa a JSON
import          - Importar cadena desde JSON
status          - Estado de la cadena
help            - Esta ayuda
exit            - Salir
      `);
      continue;
    }

    if (cmd === 'create') {
      const pass = await question('Contraseña (educativa): ');
      currentWallet = new Wallet();
      currentWallet.save(walletFile, pass);
      console.log('Wallet creada:', currentWallet.getAddress().substring(0, 20) + '...');
      continue;
    }

    if (cmd === 'load') {
      const pass = await question('Contraseña: ');
      try {
        currentWallet = Wallet.load(walletFile, pass);
        console.log('Wallet cargada:', currentWallet.getAddress().substring(0, 20) + '...');
      } catch (e) {
        console.log('Error:', e.message);
      }
      continue;
    }

    if (cmd === 'export') {
      chain.exportToFile(chainFile);
      console.log('Cadena exportada a', chainFile);
      continue;
    }

    if (cmd === 'import') {
      try {
        chain = Blockchain.importFromFile(chainFile);
        console.log('Cadena importada. Bloques:', chain.chain.length, 'Válida:', chain.isChainValid());
      } catch (e) {
        console.log('Error:', e.message);
      }
      continue;
    }

    if (!currentWallet && cmd !== 'status' && cmd !== 'export' && cmd !== 'import') {
      console.log('Primero crea o carga una wallet (create / load)');
      continue;
    }

    if (cmd === 'balance') {
      console.log('Saldo:', chain.getBalanceOfAddress(currentWallet.getAddress()));
      continue;
    }

    if (cmd === 'history') {
      const hist = chain.getTransactionHistory(currentWallet.getAddress());
      console.log(JSON.stringify(hist, null, 2));
      continue;
    }

    if (cmd === 'mine') {
      chain.minePendingTransactions(currentWallet.getAddress());
      console.log('Bloque minado. Nuevo saldo:', chain.getBalanceOfAddress(currentWallet.getAddress()));
      continue;
    }

    if (cmd.startsWith('send ')) {
      const parts = cmd.split(' ');
      if (parts.length < 3) {
        console.log('Uso: send <dirección> <cantidad>');
        continue;
      }
      const to = parts[1];
      const amount = parseFloat(parts[2]);
      if (isNaN(amount) || amount <= 0) {
        console.log('Cantidad inválida');
        continue;
      }
      try {
        const tx = new Transaction(currentWallet.getAddress(), to, amount);
        tx.sign(currentWallet);
        chain.addTransaction(tx);
        console.log('Transacción firmada y añadida al mempool. Usa "mine" para confirmar.');
      } catch (e) {
        console.log('Error:', e.message);
      }
      continue;
    }

    if (cmd === 'status') {
      console.log('Bloques:', chain.chain.length);
      console.log('Pendientes:', chain.pendingTransactions.length);
      console.log('Cadena válida:', chain.isChainValid());
      continue;
    }

    console.log('Comando no reconocido. Escribe "help".');
  }

  rl.close();
}

console.log('=== JScoin Lab - Práctica 44: Exportación e importación de la cadena ===');
console.log('PROTOTIPO EDUCATIVO - No apto para producción\n');

runAutomatedDemo();

console.log('Iniciando CLI interactivo (escribe "help" para ver comandos)...\n');
startCLI().catch(console.error);

module.exports = { Wallet, Transaction, Block, Blockchain };
