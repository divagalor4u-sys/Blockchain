export interface Transaction {
  id: string;
  from: string;
  to: string;
  amount: number;
  currency: string;
  timestamp: number;
  signature?: string;
  status: 'pending' | 'mined' | 'rejected';
}

export interface Block {
  index: number;
  timestamp: number;
  transactions: Transaction[];
  data: string; // Generic custom string payload
  previousHash: string;
  hash: string;
  nonce: number;
  difficulty: number;
  merkleRoot: string;
  isMined: boolean;
  isValid?: boolean;
  solveTimeMs?: number;
  minedBy?: string; // Node ID or Node Name that mined this block
}

export interface NetworkNode {
  id: string;
  name: string;
  role: 'Validator' | 'Full Node' | 'Miner';
  chain: Block[];
  isSyncing: boolean;
  status: 'online' | 'offline' | 'forked' | 'synced';
}

export interface Wallet {
  address: string;
  name: string;
  balance: number;
  publicKey: string;
  privateKey: string;
}

export interface SmartContract {
  id: string;
  name: string;
  address: string;
  owner: string;
  state: Record<string, any>;
  code: string;
  history: {
    timestamp: number;
    action: string;
    params: Record<string, any>;
    txHash: string;
  }[];
}

export interface MerkleNode {
  hash: string;
  left?: MerkleNode;
  right?: MerkleNode;
  txId?: string;
}

export interface ConnectedWalletInfo {
  address: string;
  name: string;
  providerType: 'metamask' | 'simulated' | 'custom';
  networkName: string;
  balance: number;
  currency: string;
  chainId?: string;
}

export type LogCategory = 'mining' | 'transaction' | 'contract' | 'chain' | 'network' | 'wallet';
export type LogLevel = 'info' | 'success' | 'warning' | 'error';

export interface ActivityLogEntry {
  id: string;
  timestamp: number;
  category: LogCategory;
  level: LogLevel;
  title: string;
  description: string;
  details?: {
    blockIndex?: number;
    blockHash?: string;
    previousHash?: string;
    txId?: string;
    from?: string;
    to?: string;
    amount?: number;
    currency?: string;
    contractName?: string;
    contractAddress?: string;
    nodeName?: string;
    walletAddress?: string;
    nonce?: number;
    difficulty?: number;
    hashRate?: string;
    txCount?: number;
    timeMs?: number;
    [key: string]: any;
  };
}

export type ActiveTab = 'chain' | 'hasher' | 'network' | 'mempool' | 'merkle' | 'contracts' | 'activity' | 'learn';
