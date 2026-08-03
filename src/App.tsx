import React, { useState } from 'react';
import { Header } from './components/Header';
import { BlockchainVisualizer } from './components/BlockchainVisualizer';
import { Sha256Playground } from './components/Sha256Playground';
import { P2PNetwork } from './components/P2PNetwork';
import { MempoolLedger } from './components/MempoolLedger';
import { SmartContractSandbox } from './components/SmartContractSandbox';
import { MerkleTreeVisualizer } from './components/MerkleTreeVisualizer';
import { CryptoGlossary } from './components/CryptoGlossary';
import { ConnectWalletModal } from './components/ConnectWalletModal';
import { ActivityLog } from './components/ActivityLog';

import {
  INITIAL_BLOCKCHAIN,
  INITIAL_NODES,
  INITIAL_WALLETS,
  PENDING_MEMPOOL_TRANSACTIONS,
  INITIAL_SMART_CONTRACTS,
  INITIAL_ACTIVITY_LOGS
} from './data/initialData';

import {
  ActiveTab,
  Block,
  Transaction,
  NetworkNode,
  Wallet,
  SmartContract,
  ConnectedWalletInfo,
  ActivityLogEntry,
  LogCategory,
  LogLevel
} from './types';

import { calculateBlockHash, calculateMerkleRoot, checkDifficulty, truncateHash } from './utils/crypto';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('chain');
  const [difficulty, setDifficulty] = useState<number>(2); // Default 2 leading zeroes "00"

  const [connectedWallet, setConnectedWallet] = useState<ConnectedWalletInfo | null>(null);
  const [isConnectWalletModalOpen, setIsConnectWalletModalOpen] = useState<boolean>(true);
  const [chainId, setChainId] = useState<string>('1337');

  const [blockchain, setBlockchain] = useState<Block[]>(INITIAL_BLOCKCHAIN);
  const [mempool, setMempool] = useState<Transaction[]>(PENDING_MEMPOOL_TRANSACTIONS);
  const [wallets] = useState<Wallet[]>(INITIAL_WALLETS);
  const [nodes, setNodes] = useState<NetworkNode[]>(INITIAL_NODES);
  const [contracts, setContracts] = useState<SmartContract[]>(INITIAL_SMART_CONTRACTS);
  const [logs, setLogs] = useState<ActivityLogEntry[]>(INITIAL_ACTIVITY_LOGS);

  // Add a new activity log entry
  const handleAddLog = (
    category: LogCategory,
    level: LogLevel,
    title: string,
    description: string,
    details?: Record<string, any>
  ) => {
    const newLog: ActivityLogEntry = {
      id: `log_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      timestamp: Date.now(),
      category,
      level,
      title,
      description,
      details
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // Difficulty adjustment wrapper with log event
  const handleSetDifficulty = (newDiff: number) => {
    setDifficulty(newDiff);
    handleAddLog(
      'mining',
      'info',
      `Target Difficulty Changed to ${newDiff}`,
      `Proof-of-work algorithm updated to target ${newDiff} leading zero(es) ("${'0'.repeat(newDiff)}").`,
      { difficulty: newDiff }
    );
  };

  // Check if entire chain is valid
  const isChainValid = (() => {
    for (let i = 0; i < blockchain.length; i++) {
      const blk = blockchain[i];
      if (i > 0 && blk.previousHash !== blockchain[i - 1].hash) return false;

      // Check difficulty target
      if (!checkDifficulty(blk.hash, blk.difficulty)) return false;

      // Check recomputed hash
      const computed = calculateBlockHash(
        blk.index,
        blk.previousHash,
        blk.timestamp,
        blk.data,
        blk.nonce,
        blk.merkleRoot
      );
      if (computed !== blk.hash) return false;
    }
    return true;
  })();

  // Reset blockchain to initial state
  const handleResetChain = () => {
    setBlockchain(INITIAL_BLOCKCHAIN);
    setMempool(PENDING_MEMPOOL_TRANSACTIONS);
    setNodes(INITIAL_NODES);
    handleAddLog(
      'chain',
      'warning',
      'Blockchain Reset Triggered',
      'Restored genesis state, reset transaction mempool and network nodes.',
      { blockHeight: INITIAL_BLOCKCHAIN.length }
    );
  };

  // Mine pending mempool transactions into a new candidate block
  const handleMineMempoolIntoBlock = (txsToInclude: Transaction[], blockData: string) => {
    const lastBlock = blockchain[blockchain.length - 1];
    const newIndex = blockchain.length;
    const newTimestamp = Date.now();
    const merkleRoot = calculateMerkleRoot(txsToInclude);

    const initialHash = calculateBlockHash(
      newIndex,
      lastBlock.hash,
      newTimestamp,
      blockData,
      0,
      merkleRoot
    );

    const newBlock: Block = {
      index: newIndex,
      timestamp: newTimestamp,
      transactions: txsToInclude.map(t => ({ ...t, status: 'mined' })),
      data: blockData,
      previousHash: lastBlock.hash,
      hash: initialHash,
      nonce: 0,
      difficulty,
      merkleRoot,
      isMined: false
    };

    setBlockchain(prev => [...prev, newBlock]);

    // Clear mined txs from mempool
    const minedIds = new Set(txsToInclude.map(t => t.id));
    setMempool(prev => prev.filter(t => !minedIds.has(t.id)));

    handleAddLog(
      'mining',
      'success',
      `Candidate Block #${newIndex} Created from Mempool`,
      `Packaged ${txsToInclude.length} transaction(s) into block #${newIndex} with Merkle Root ${truncateHash(merkleRoot, 6, 6)}. Ready for proof-of-work mining.`,
      {
        blockIndex: newIndex,
        blockHash: initialHash,
        merkleRoot,
        txCount: txsToInclude.length,
        difficulty
      }
    );

    // Switch view to blockchain tab
    setActiveTab('chain');
  };

  // Handler when smart contract produces a transaction
  const handleContractTxCreated = (actionName: string, details: string) => {
    const contractTx: Transaction = {
      id: `tx_sc_${Date.now()}`,
      from: '0xContractAddress',
      to: '0xRecipientAddress',
      amount: 0.0,
      currency: 'ETH',
      timestamp: Date.now(),
      signature: `sig_sc_call`,
      status: 'pending'
    };
    setMempool(prev => [contractTx, ...prev]);

    handleAddLog(
      'contract',
      'info',
      `Smart Contract Action: ${actionName}`,
      `Smart contract call executed (${details}). Generated pending transaction ${contractTx.id}.`,
      { actionName, details, txId: contractTx.id }
    );
  };

  // Simulate a live test event for user inspection
  const handleSimulateEvent = () => {
    const mockEvents = [
      {
        category: 'mining' as LogCategory,
        level: 'success' as LogLevel,
        title: 'Proof-of-Work Benchmark Executed',
        description: 'SHA-256 hash engine calculated 1.48 MH/s across 3,000,000 nonces in 2.0s.',
        details: { hashRate: '1.48 MH/s', duration: '2000ms', noncesTested: 3000000 }
      },
      {
        category: 'transaction' as LogCategory,
        level: 'info' as LogLevel,
        title: 'P2P Mempool Transaction Broadcast',
        description: 'Alice Vance broadcasted 2.5 BTC transfer to Bob Smith across 3 active validator nodes.',
        details: { from: '0xAliceCryptoExplorerWallet0000002', to: '0xBobWeb3ValidatorWallet00000003', amount: 2.5, currency: 'BTC' }
      },
      {
        category: 'chain' as LogCategory,
        level: 'warning' as LogLevel,
        title: 'Chain Integrity Verification Alert',
        description: 'Block #2 timestamp audited. All blocks passed difficulty target check.',
        details: { blockIndex: 2, difficulty }
      },
      {
        category: 'contract' as LogCategory,
        level: 'success' as LogLevel,
        title: 'Escrow State Released',
        description: 'Decentralized Escrow released 5.0 BTC to seller wallet following buyer cryptographic signature.',
        details: { contractName: 'Automated Decentralized Escrow', amount: 5.0, currency: 'BTC' }
      },
      {
        category: 'wallet' as LogCategory,
        level: 'info' as LogLevel,
        title: 'Web3 Keypair Authenticated',
        description: 'Connected keypair 0x71C...976F linked to local simulation context.',
        details: { providerType: 'MetaMask', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' }
      }
    ];

    const randomEv = mockEvents[Math.floor(Math.random() * mockEvents.length)];
    handleAddLog(randomEv.category, randomEv.level, randomEv.title, randomEv.description, randomEv.details);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-slate-900 selection:text-white">
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        difficulty={difficulty}
        setDifficulty={handleSetDifficulty}
        isChainValid={isChainValid}
        blockCount={blockchain.length}
        mempoolCount={mempool.length}
        logCount={logs.length}
        onResetChain={handleResetChain}
        connectedWallet={connectedWallet}
        onOpenConnectWalletModal={() => setIsConnectWalletModalOpen(true)}
        chainId={chainId}
      />

      {/* Connect Wallet Modal */}
      <ConnectWalletModal
        isOpen={isConnectWalletModalOpen}
        onClose={() => setIsConnectWalletModalOpen(false)}
        connectedWallet={connectedWallet}
        setConnectedWallet={setConnectedWallet}
        simulatedWallets={wallets}
        onAddLog={handleAddLog}
        chainId={chainId}
        setChainId={setChainId}
      />

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'chain' && (
          <BlockchainVisualizer
            blockchain={blockchain}
            setBlockchain={setBlockchain}
            difficulty={difficulty}
            pendingMempool={mempool}
            onMineMempoolIntoBlock={handleMineMempoolIntoBlock}
            onAddLog={handleAddLog}
          />
        )}

        {activeTab === 'hasher' && <Sha256Playground />}

        {activeTab === 'mempool' && (
          <MempoolLedger
            wallets={wallets}
            mempool={mempool}
            setMempool={setMempool}
            blockchain={blockchain}
            onMineMempoolIntoBlock={handleMineMempoolIntoBlock}
            connectedWallet={connectedWallet}
            onOpenConnectWalletModal={() => setIsConnectWalletModalOpen(true)}
            onAddLog={handleAddLog}
          />
        )}

        {activeTab === 'merkle' && <MerkleTreeVisualizer />}

        {activeTab === 'network' && (
          <P2PNetwork
            nodes={nodes}
            setNodes={setNodes}
            mainChain={blockchain}
            onAddLog={handleAddLog}
          />
        )}

        {activeTab === 'contracts' && (
          <SmartContractSandbox
            contracts={contracts}
            setContracts={setContracts}
            onContractTxCreated={handleContractTxCreated}
          />
        )}

        {activeTab === 'activity' && (
          <ActivityLog
            logs={logs}
            onClearLogs={() => setLogs([])}
            onSimulateEvent={handleSimulateEvent}
          />
        )}

        {activeTab === 'learn' && <CryptoGlossary />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-medium text-slate-600">
            Blockchain Lab Simulator — Built with React & SHA-256 Web Cryptography
          </span>
          <span className="font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
            Current Target Difficulty: {difficulty} Zeroes ("{'0'.repeat(difficulty)}")
          </span>
        </div>
      </footer>
    </div>
  );
}
