import { Block, Transaction, NetworkNode, Wallet, SmartContract, ActivityLogEntry } from '../types';
import { calculateBlockHash, calculateMerkleRoot } from '../utils/crypto';

export const INITIAL_WALLETS: Wallet[] = [
  {
    address: '0xSatoshiMainnetAddress00000000001',
    name: 'Satoshi Nakamoto',
    balance: 50.0,
    publicKey: '04a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z',
    privateKey: 'priv_satoshi_secret_key_88329'
  },
  {
    address: '0xAliceCryptoExplorerWallet0000002',
    name: 'Alice Vance',
    balance: 14.5,
    publicKey: '04b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a',
    privateKey: 'priv_alice_secret_key_11029'
  },
  {
    address: '0xBobWeb3ValidatorWallet00000003',
    name: 'Bob Smith',
    balance: 8.2,
    publicKey: '04c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b',
    privateKey: 'priv_bob_secret_key_99412'
  },
  {
    address: '0xCharlieNodeOperatorWallet00004',
    name: 'Charlie Miller',
    balance: 22.0,
    publicKey: '04d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c',
    privateKey: 'priv_charlie_secret_key_44310'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_gen_001',
    from: '0x0000000000000000000000000000000000000000',
    to: '0xSatoshiMainnetAddress00000000001',
    amount: 50.0,
    currency: 'BTC',
    timestamp: 1770000000000,
    signature: 'sig_genesis_reward',
    status: 'mined'
  },
  {
    id: 'tx_002',
    from: '0xSatoshiMainnetAddress00000000001',
    to: '0xAliceCryptoExplorerWallet0000002',
    amount: 10.0,
    currency: 'BTC',
    timestamp: 1770000100000,
    signature: 'sig_valid_tx_002',
    status: 'mined'
  },
  {
    id: 'tx_003',
    from: '0xAliceCryptoExplorerWallet0000002',
    to: '0xBobWeb3ValidatorWallet00000003',
    amount: 2.5,
    currency: 'BTC',
    timestamp: 1770000200000,
    signature: 'sig_valid_tx_003',
    status: 'mined'
  }
];

export const PENDING_MEMPOOL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_pending_101',
    from: '0xAliceCryptoExplorerWallet0000002',
    to: '0xCharlieNodeOperatorWallet00004',
    amount: 1.25,
    currency: 'BTC',
    timestamp: Date.now() - 120000,
    signature: 'sig_pending_101_alice',
    status: 'pending'
  },
  {
    id: 'tx_pending_102',
    from: '0xCharlieNodeOperatorWallet00004',
    to: '0xBobWeb3ValidatorWallet00000003',
    amount: 3.8,
    currency: 'BTC',
    timestamp: Date.now() - 45000,
    signature: 'sig_pending_102_charlie',
    status: 'pending'
  }
];

// Helper to construct pre-mined initial blocks with valid difficulty target "00"
function createInitialChain(): Block[] {
  const difficulty = 2; // Target: hash starts with "00"
  const genesisTimestamp = 1770000000000;
  const genesisTxs = [INITIAL_TRANSACTIONS[0]];
  const genesisMerkle = calculateMerkleRoot(genesisTxs);
  const genesisData = 'Genesis Block: The Times 03/Jan/2009 Chancellor on brink of second bailout for banks';

  let gNonce = 0;
  let gHash = '';
  while (true) {
    gHash = calculateBlockHash(0, '0000000000000000000000000000000000000000000000000000000000000000', genesisTimestamp, genesisData, gNonce, genesisMerkle);
    if (gHash.startsWith('00')) break;
    gNonce++;
  }

  const block0: Block = {
    index: 0,
    timestamp: genesisTimestamp,
    transactions: genesisTxs,
    data: genesisData,
    previousHash: '0000000000000000000000000000000000000000000000000000000000000000',
    hash: gHash,
    nonce: gNonce,
    difficulty,
    merkleRoot: genesisMerkle,
    isMined: true,
    solveTimeMs: 45,
    minedBy: 'node_alpha'
  };

  // Block 1
  const b1Timestamp = 1770000100000;
  const b1Txs = [INITIAL_TRANSACTIONS[1]];
  const b1Merkle = calculateMerkleRoot(b1Txs);
  const b1Data = 'Block #1: Initial token distribution to Alice';

  let b1Nonce = 0;
  let b1Hash = '';
  while (true) {
    b1Hash = calculateBlockHash(1, block0.hash, b1Timestamp, b1Data, b1Nonce, b1Merkle);
    if (b1Hash.startsWith('00')) break;
    b1Nonce++;
  }

  const block1: Block = {
    index: 1,
    timestamp: b1Timestamp,
    transactions: b1Txs,
    data: b1Data,
    previousHash: block0.hash,
    hash: b1Hash,
    nonce: b1Nonce,
    difficulty,
    merkleRoot: b1Merkle,
    isMined: true,
    solveTimeMs: 140,
    minedBy: 'node_beta'
  };

  // Block 2
  const b2Timestamp = 1770000200000;
  const b2Txs = [INITIAL_TRANSACTIONS[2]];
  const b2Merkle = calculateMerkleRoot(b2Txs);
  const b2Data = 'Block #2: Micro-payment from Alice to Bob';

  let b2Nonce = 0;
  let b2Hash = '';
  while (true) {
    b2Hash = calculateBlockHash(2, block1.hash, b2Timestamp, b2Data, b2Nonce, b2Merkle);
    if (b2Hash.startsWith('00')) break;
    b2Nonce++;
  }

  const block2: Block = {
    index: 2,
    timestamp: b2Timestamp,
    transactions: b2Txs,
    data: b2Data,
    previousHash: block1.hash,
    hash: b2Hash,
    nonce: b2Nonce,
    difficulty,
    merkleRoot: b2Merkle,
    isMined: true,
    solveTimeMs: 220,
    minedBy: 'node_beta'
  };

  return [block0, block1, block2];
}

export const INITIAL_BLOCKCHAIN = createInitialChain();

export const INITIAL_NODES: NetworkNode[] = [
  {
    id: 'node_alpha',
    name: 'Node Alpha (US East)',
    role: 'Validator',
    chain: [...INITIAL_BLOCKCHAIN],
    isSyncing: false,
    status: 'synced'
  },
  {
    id: 'node_beta',
    name: 'Node Beta (EU West)',
    role: 'Miner',
    chain: [...INITIAL_BLOCKCHAIN],
    isSyncing: false,
    status: 'synced'
  },
  {
    id: 'node_gamma',
    name: 'Node Gamma (Asia Pacific)',
    role: 'Full Node',
    chain: [...INITIAL_BLOCKCHAIN],
    isSyncing: false,
    status: 'synced'
  },
  {
    id: 'node_delta',
    name: 'Node Delta (SA South)',
    role: 'Miner',
    chain: [...INITIAL_BLOCKCHAIN],
    isSyncing: false,
    status: 'synced'
  },
  {
    id: 'node_epsilon',
    name: 'Node Epsilon (EU Central)',
    role: 'Validator',
    chain: [...INITIAL_BLOCKCHAIN],
    isSyncing: false,
    status: 'synced'
  }
];

export const INITIAL_SMART_CONTRACTS: SmartContract[] = [
  {
    id: 'contract_escrow_101',
    name: 'Automated Decentralized Escrow',
    address: '0xContractEscrow000000000000000000001',
    owner: '0xAliceCryptoExplorerWallet0000002',
    state: {
      buyer: 'Alice Vance',
      seller: 'Bob Smith',
      amount: '5.0 BTC',
      isFunded: true,
      isApprovedByBuyer: false,
      isApprovedBySeller: false,
      status: 'Awaiting Approvals'
    },
    code: `// Decentralized Escrow Contract
contract SimpleEscrow {
    address public buyer;
    address public seller;
    uint256 public amount;
    bool public isApproved;

    function fund() public payable {
        require(msg.value > 0, "Funding must be positive");
        isFunded = true;
    }

    function releaseFunds() public {
        require(msg.sender == buyer, "Only buyer can release");
        payable(seller).transfer(amount);
        status = "Completed";
    }
}`,
    history: [
      {
        timestamp: Date.now() - 3600000,
        action: 'Contract Deployed',
        params: { buyer: 'Alice Vance', seller: 'Bob Smith', amount: '5.0 BTC' },
        txHash: '0x992a8371ef823190282bc7a'
      },
      {
        timestamp: Date.now() - 1800000,
        action: 'Escrow Funded',
        params: { amount: '5.0 BTC', fundedBy: 'Alice Vance' },
        txHash: '0x883109a1f82739218c3'
      }
    ]
  },
  {
    id: 'contract_token_202',
    name: 'Simple Token Staking Vault',
    address: '0xContractVault000000000000000000002',
    owner: '0xSatoshiMainnetAddress00000000001',
    state: {
      totalStaked: '120.0 STK',
      rewardAPY: '8.5%',
      stakersCount: 14,
      vaultStatus: 'Active Staking Phase'
    },
    code: `// Token Staking Vault
contract StakingVault {
    mapping(address => uint256) public balances;
    uint256 public rewardRate = 85; // 8.5%

    function stake(uint256 amount) external {
        balances[msg.sender] += amount;
    }
}`,
    history: [
      {
        timestamp: Date.now() - 7200000,
        action: 'Vault Initialized',
        params: { rewardAPY: '8.5%' },
        txHash: '0x102931a283e72102'
      }
    ]
  }
];

export const INITIAL_ACTIVITY_LOGS: ActivityLogEntry[] = [
  {
    id: 'log_gen_01',
    timestamp: Date.now() - 300000,
    category: 'mining',
    level: 'success',
    title: 'Genesis Block Mined',
    description: 'Genesis Block #0 successfully sealed with target difficulty "00". Reward transaction created.',
    details: {
      blockIndex: 0,
      blockHash: INITIAL_BLOCKCHAIN[0]?.hash || '00000000',
      previousHash: '0000000000000000000000000000000000000000000000000000000000000000',
      difficulty: 2,
      nonce: INITIAL_BLOCKCHAIN[0]?.nonce || 0,
      txCount: 1
    }
  },
  {
    id: 'log_tx_02',
    timestamp: Date.now() - 240000,
    category: 'transaction',
    level: 'info',
    title: 'Transaction Submitted to Mempool',
    description: 'Alice Vance sent 10.0 BTC to Satoshi Nakamoto.',
    details: {
      txId: 'tx_002',
      from: '0xSatoshiMainnetAddress00000000001',
      to: '0xAliceCryptoExplorerWallet0000002',
      amount: 10.0,
      currency: 'BTC'
    }
  },
  {
    id: 'log_block_1',
    timestamp: Date.now() - 180000,
    category: 'mining',
    level: 'success',
    title: 'Block #1 Confirmed & Added to Chain',
    description: 'Block #1 mined successfully containing 1 confirmed transaction.',
    details: {
      blockIndex: 1,
      blockHash: INITIAL_BLOCKCHAIN[1]?.hash || '00000000',
      difficulty: 2,
      nonce: INITIAL_BLOCKCHAIN[1]?.nonce || 0,
      txCount: 1
    }
  },
  {
    id: 'log_contract_01',
    timestamp: Date.now() - 120000,
    category: 'contract',
    level: 'info',
    title: 'Smart Contract Executed: Escrow Funded',
    description: 'Alice Vance funded 5.0 BTC into Automated Decentralized Escrow contract.',
    details: {
      contractName: 'Automated Decentralized Escrow',
      contractAddress: '0xContractEscrow000000000000000000001',
      txId: '0x883109a1f82739218c3'
    }
  },
  {
    id: 'log_net_01',
    timestamp: Date.now() - 60000,
    category: 'network',
    level: 'info',
    title: 'P2P Consensus Active',
    description: 'Nodes Alpha, Beta, and Gamma synchronized to Block height #2.',
    details: {
      nodeName: 'P2P Cluster (3 Nodes)',
      blockIndex: 2
    }
  }
];

