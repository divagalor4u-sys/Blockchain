import { Transaction, MerkleNode } from '../types';

/**
 * Fast synchronous SHA-256 implementation in TypeScript
 * so hash operations, tamper-detection, and mining can happen immediately without async lag.
 */
export function sha256Sync(ascii: string): string {
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  const lengthProperty = 'length';
  let i, j;
  let result = '';

  const words: number[] = [];
  const asciiBitLength = ascii[lengthProperty] * 8;

  let hash = (sha256Sync as any).h = (sha256Sync as any).h || [];
  const k = (sha256Sync as any).k = (sha256Sync as any).k || [];
  let primeCounter = k[lengthProperty];

  const isPrime = (n: number) => {
    for (let factor = 2; factor * factor <= n; factor++) {
      if (n % factor === 0) return false;
    }
    return true;
  };

  const getFractionalBits = (n: number) => Math.floor((n - Math.floor(n)) * maxWord);

  if (!primeCounter) {
    let candidate = 2;
    while (primeCounter < 64) {
      if (isPrime(candidate)) {
        if (primeCounter < 8) {
          hash[primeCounter] = getFractionalBits(Math.pow(candidate, 1 / 2));
        }
        k[primeCounter] = getFractionalBits(Math.pow(candidate, 1 / 3));
        primeCounter++;
      }
      candidate++;
    }
  }

  hash = hash.slice(0);

  for (i = 0; i < ascii[lengthProperty]; i++) {
    j = ascii.charCodeAt(i);
    if (j >> 8) return ''; // Only ASCII
    words[i >> 2] |= j << ((3 - (i % 4)) * 8);
  }

  words[asciiBitLength >> 5] |= 0x80 << (24 - (asciiBitLength % 32));
  words[(((asciiBitLength + 64) >> 9) << 4) + 15] = asciiBitLength;

  for (j = 0; j < words[lengthProperty]; j += 16) {
    const w = words.slice(j, j + 16);
    const oldHash = hash.slice(0);

    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];

      const s0 = (w15 >>> 7 | w15 << 25) ^ (w15 >>> 18 | w15 << 14) ^ (w15 >>> 3);
      const s1 = (w2 >>> 17 | w2 << 15) ^ (w2 >>> 19 | w2 << 13) ^ (w2 >>> 10);

      w[i] = i < 16 ? w[i] : (w[i - 16] + s0 + w[i - 7] + s1) | 0;

      const a = hash[0], e = hash[4];
      const temp1 = hash[7] +
        ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] | 0);

      const temp2 = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

      hash = [(temp1 + temp2) | 0, hash[0], hash[1], hash[2], (hash[3] + temp1) | 0, hash[4], hash[5], hash[6]];
    }

    for (i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (i = 0; i < 8; i++) {
    for (j = 3; j >= 0; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }

  return result;
}

/**
 * Calculate block hash from its properties
 */
export function calculateBlockHash(
  index: number,
  previousHash: string,
  timestamp: number,
  data: string,
  nonce: number,
  merkleRoot: string
): string {
  const payload = `${index}${previousHash}${timestamp}${data}${merkleRoot}${nonce}`;
  return sha256Sync(payload);
}

/**
 * Check if a hash matches the given difficulty target
 */
export function checkDifficulty(hash: string, difficulty: number): boolean {
  const prefix = '0'.repeat(difficulty);
  return hash.startsWith(prefix);
}

/**
 * Merkle Tree Root Calculation
 */
export function calculateMerkleRoot(transactions: Transaction[]): string {
  if (!transactions || transactions.length === 0) {
    return sha256Sync('empty_merkle_tree');
  }

  let hashes = transactions.map(tx =>
    sha256Sync(`${tx.id}:${tx.from}:${tx.to}:${tx.amount}:${tx.timestamp}`)
  );

  while (hashes.length > 1) {
    if (hashes.length % 2 !== 0) {
      hashes.push(hashes[hashes.length - 1]); // Duplicate last odd element
    }
    const nextLevel: string[] = [];
    for (let i = 0; i < hashes.length; i += 2) {
      nextLevel.push(sha256Sync(hashes[i] + hashes[i + 1]));
    }
    hashes = nextLevel;
  }

  return hashes[0];
}

/**
 * Build Merkle Tree structure for visualizer
 */
export function buildMerkleTree(transactions: Transaction[]): MerkleNode {
  if (!transactions || transactions.length === 0) {
    const hash = sha256Sync('empty_merkle_tree');
    return { hash };
  }

  let nodes: MerkleNode[] = transactions.map(tx => ({
    txId: tx.id,
    hash: sha256Sync(`${tx.id}:${tx.from}:${tx.to}:${tx.amount}:${tx.timestamp}`)
  }));

  if (nodes.length % 2 !== 0 && nodes.length > 1) {
    nodes.push({ ...nodes[nodes.length - 1] });
  }

  while (nodes.length > 1) {
    if (nodes.length % 2 !== 0) {
      nodes.push({ ...nodes[nodes.length - 1] });
    }
    const nextLevel: MerkleNode[] = [];
    for (let i = 0; i < nodes.length; i += 2) {
      const left = nodes[i];
      const right = nodes[i + 1];
      const combinedHash = sha256Sync(left.hash + right.hash);
      nextLevel.push({
        hash: combinedHash,
        left,
        right
      });
    }
    nodes = nextLevel;
  }

  return nodes[0];
}

/**
 * Convert Hex String to Binary String representation
 */
export function hexToBinary(hex: string): string {
  let bin = '';
  for (let i = 0; i < hex.length; i++) {
    const b = parseInt(hex[i], 16).toString(2).padStart(4, '0');
    bin += b;
  }
  return bin;
}

/**
 * Simulated Mining function (yields execution in chunks to prevent UI freeze)
 */
export async function mineBlockAsync(
  index: number,
  previousHash: string,
  timestamp: number,
  data: string,
  merkleRoot: string,
  difficulty: number,
  onProgress?: (nonce: number, hash: string, hashesPerSec: number) => void,
  shouldCancel?: () => boolean
): Promise<{ nonce: number; hash: string; iterations: number; timeMs: number }> {
  let nonce = 0;
  const startTime = Date.now();
  let lastReportTime = startTime;
  let hashesInInterval = 0;
  const targetPrefix = '0'.repeat(difficulty);

  const chunkSize = 500; // process 500 nonces per loop chunk

  while (true) {
    if (shouldCancel && shouldCancel()) {
      throw new Error('Mining cancelled');
    }

    for (let i = 0; i < chunkSize; i++) {
      const hash = calculateBlockHash(index, previousHash, timestamp, data, nonce, merkleRoot);
      hashesInInterval++;

      if (hash.startsWith(targetPrefix)) {
        const timeMs = Date.now() - startTime;
        return { nonce, hash, iterations: nonce, timeMs };
      }

      nonce++;
    }

    const now = Date.now();
    if (now - lastReportTime > 50) {
      const hps = Math.round((hashesInInterval / (now - lastReportTime)) * 1000);
      const currentHash = calculateBlockHash(index, previousHash, timestamp, data, nonce, merkleRoot);
      if (onProgress) {
        onProgress(nonce, currentHash, hps);
      }
      lastReportTime = now;
      hashesInInterval = 0;
      await new Promise(resolve => setTimeout(resolve, 0)); // yield thread
    }
  }
}

/**
 * Format timestamp into readable format
 */
export function formatTimestamp(ts: number): string {
  return new Date(ts).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

/**
 * Format hash short string (e.g., 0000a1b2...c3d4)
 */
export function truncateHash(hash: string, start = 8, end = 8): string {
  if (!hash || hash.length <= start + end) return hash;
  return `${hash.slice(0, start)}...${hash.slice(-end)}`;
}
