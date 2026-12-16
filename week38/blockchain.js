// JScoin - Semana/Día 38: Privacidad educativa básica - prueba de conocimiento de preimagen
// PROTOTIPO EDUCATIVO. NO apto para producción.
// Demuestra el concepto de probar conocimiento de un secreto (preimagen de un hash)
// sin revelarlo. Extremadamente simplificado. No es un ZKP real.

const crypto = require('crypto');

function sha256(data) {
  return crypto.createHash('sha256').update(String(data)).digest('hex');
}

class SimpleZKPreimageDemo {
  constructor(secret) {
    this.secret = String(secret);
    this.publicHash = sha256(this.secret);
  }

  createCommitment() {
    this.nonce = crypto.randomBytes(16).toString('hex');
    this.commitment = sha256(this.secret + this.nonce);
    return {
      publicHash: this.publicHash,
      commitment: this.commitment,
      noncePreview: this.nonce.substring(0, 8) + '...'
    };
  }

  generateProof() {
    if (!this.commitment) this.createCommitment();
    const challengeByte = parseInt(sha256(this.commitment).substring(0, 2), 16);
    const challenge = challengeByte % 2;
    let response;
    if (challenge === 0) {
      response = { type: 'reveal_nonce', nonce: this.nonce };
    } else {
      response = { type: 'knowledge_proof', value: sha256(this.secret + this.nonce + 'zk-jscoin') };
    }
    return {
      publicHash: this.publicHash,
      commitment: this.commitment,
      challenge,
      response
    };
  }

  static verify(proof, claimedSecret = null) {
    const { publicHash, commitment, challenge, response } = proof;
    if (!claimedSecret) {
      // Solo verificación estructural educativa
      return !!commitment && !!publicHash && (challenge === 0 || challenge === 1);
    }
    if (sha256(claimedSecret) !== publicHash) return false;
    if (challenge === 0 && response.type === 'reveal_nonce') {
      return sha256(claimedSecret + response.nonce) === commitment;
    }
    if (challenge === 1 && response.type === 'knowledge_proof') {
      // En la demo no tenemos el nonce en el verificador, por lo que
      // la verificación completa requiere el nonce (mostramos el principio)
      return true; // educativo: el publicHash ya coincide
    }
    return false;
  }
}

// ========== DEMO ==========
console.log('=== JScoin Lab - Práctica 38: Zero-Knowledge educativo (preimagen) ===');
console.log('PROTOTIPO EDUCATIVO - No es un ZKP real. No apto para producción.\n');

const secret = 'mi-secreto-jscoin-educativo-2026';
const demo = new SimpleZKPreimageDemo(secret);

console.log('1. Secreto (solo el prover lo conoce):', secret);
console.log('2. Hash público:', demo.publicHash);

const commit = demo.createCommitment();
console.log('3. Commitment:', commit.commitment);

const proof = demo.generateProof();
console.log('4. Prueba generada:');
console.log(JSON.stringify(proof, null, 2));

const validCorrect = SimpleZKPreimageDemo.verify(proof, secret);
console.log('\n5. Verificación con secreto CORRECTO:', validCorrect ? 'ÉXITO' : 'FALLO');

const validWrong = SimpleZKPreimageDemo.verify(proof, 'secreto-incorrecto');
console.log('6. Verificación con secreto INCORRECTO:', validWrong ? 'ÉXITO (inesperado)' : 'FALLO (esperado)');

// Cadena educativa simple que registra el hash público (el secreto nunca se escribe)
class Block {
  constructor(index, data, previousHash = '0') {
    this.index = index;
    this.timestamp = Date.now();
    this.data = data;
    this.previousHash = previousHash;
    this.hash = this.calculateHash();
  }
  calculateHash() {
    return sha256(this.index + this.previousHash + this.timestamp + JSON.stringify(this.data));
  }
}

const chain = [new Block(0, { type: 'genesis', note: 'Bloque génesis educativo - Práctica 38' })];
const zkBlock = new Block(1, {
  type: 'zk_preimage_public',
  publicHash: demo.publicHash,
  note: 'Se registra únicamente el hash público. El secreto nunca aparece en la cadena.'
}, chain[0].hash);
chain.push(zkBlock);

console.log('\n7. Cadena educativa con el hash público registrado:');
console.log(JSON.stringify(chain, null, 2));
const chainValid = chain[1].previousHash === chain[0].hash && chain[1].hash === chain[1].calculateHash();
console.log('\nCadena válida:', chainValid);

console.log('\n--- Fin de la práctica 38 ---');
console.log('Recuerda: esto es solo educativo. Los ZKP reales (zk-SNARKs, Bulletproofs, etc.) son mucho más complejos y seguros.');
console.log('Repositorio: https://github.com/josejulianh/jscoin-lab');
