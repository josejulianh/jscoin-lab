// JScoin - Semana/Día 39: Testing educativo con assert nativo de Node.js
// PROTOTIPO EDUCATIVO. NO apto para producción.
// Incluye una blockchain simplificada (bloques + PoW básico) y pruebas unitarias/de integración.
// Usa solo el módulo nativo 'assert'.

const crypto = require('crypto');
const assert = require('assert').strict;

function sha256(data) {
  return crypto.createHash('sha256').update(String(data)).digest('hex');
}

class Block {
  constructor(index, timestamp, data, previousHash = '0') {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return sha256(
      this.index +
      this.previousHash +
      this.timestamp +
      JSON.stringify(this.data) +
      this.nonce
    );
  }

  mineBlock(difficulty = 2) {
    const target = '0'.repeat(difficulty);
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }
}

class Blockchain {
  constructor(difficulty = 2) {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = difficulty;
  }

  createGenesisBlock() {
    const genesis = new Block(0, Date.now(), 'Genesis Block', '0');
    genesis.mineBlock(this.difficulty);
    return genesis;
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(data) {
    const previous = this.getLatestBlock();
    const newBlock = new Block(
      previous.index + 1,
      Date.now(),
      data,
      previous.hash
    );
    newBlock.mineBlock(this.difficulty);
    this.chain.push(newBlock);
    return newBlock;
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];

      if (current.hash !== current.calculateHash()) return false;
      if (current.previousHash !== previous.hash) return false;
      if (!current.hash.startsWith('0'.repeat(this.difficulty))) return false;
    }
    return true;
  }
}

// ========== DEMO ========== 
console.log('=== JScoin Lab - Práctica 39: Testing educativo (assert nativo) ===');
console.log('PROTOTIPO EDUCATIVO - No apto para producción.\n');

const jscoin = new Blockchain(2);
jscoin.addBlock({ from: 'Alice', to: 'Bob', amount: 10 });
jscoin.addBlock({ from: 'Bob', to: 'Charlie', amount: 5 });

console.log('Cadena creada con', jscoin.chain.length, 'bloques.');
console.log('¿Cadena válida?', jscoin.isChainValid());

// ========== PRUEBAS EDUCATIVAS ========== 
console.log('\n--- Ejecutando pruebas ---');

let testsPassed = 0;
const totalTests = 6;

function runTest(name, fn) {
  try {
    fn();
    console.log(`✅ ${name}`);
    testsPassed++;
  } catch (err) {
    console.error(`❌ ${name} → ${err.message}`);
  }
}

// 1. Cadena inicial válida
runTest('La cadena inicial es válida', () => {
  const chain = new Blockchain(2);
  assert.ok(chain.isChainValid());
});

// 2. Añadir bloque mantiene validez
runTest('Añadir un bloque mantiene la validez', () => {
  const chain = new Blockchain(2);
  chain.addBlock({ msg: 'test' });
  assert.ok(chain.isChainValid());
  assert.strictEqual(chain.chain.length, 2);
});

// 3. Alterar datos invalida la cadena
runTest('Alterar datos invalida la cadena', () => {
  const chain = new Blockchain(2);
  chain.addBlock({ amount: 100 });
  chain.chain[1].data.amount = 999;
  assert.strictEqual(chain.isChainValid(), false);
});

// 4. Hash calculado coincide
runTest('El hash del bloque coincide con calculateHash()', () => {
  const block = new Block(1, Date.now(), { test: true }, '0');
  assert.strictEqual(block.hash, block.calculateHash());
});

// 5. PoW cumple dificultad
runTest('El bloque minado cumple la dificultad', () => {
  const block = new Block(1, Date.now(), 'data', '0');
  block.mineBlock(2);
  assert.ok(block.hash.startsWith('00'));
  assert.ok(block.nonce > 0);
});

// 6. Cadena con varios bloques
runTest('Cadena con varios bloques es válida', () => {
  const chain = new Blockchain(2);
  chain.addBlock({ a: 1 });
  chain.addBlock({ b: 2 });
  chain.addBlock({ c: 3 });
  assert.ok(chain.isChainValid());
  assert.strictEqual(chain.chain.length, 4);
});

console.log(`\nPruebas pasadas: ${testsPassed}/${totalTests}`);

if (testsPassed === totalTests) {
  console.log('\n🎉 Todas las pruebas educativas pasaron correctamente.');
} else {
  console.log('\n⚠️ Algunas pruebas fallaron. Revisa el código.');
}

console.log('\n--- Fin de la práctica 39 ---');
console.log('Recuerda: esto es solo un prototipo educativo.');
console.log('Repositorio: https://github.com/josejulianh/jscoin-lab');
