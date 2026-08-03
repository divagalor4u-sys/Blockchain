import React, { useState } from 'react';
import {
  Plus,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  Flame,
  ArrowRight,
  Info,
  X,
  Lock,
  Layers,
  Sparkles,
  HelpCircle,
  Gauge,
  Cpu,
  Zap,
  Activity,
  BarChart2,
  Download
} from 'lucide-react';
import { Block, Transaction, LogCategory, LogLevel } from '../types';
import { BlockCard } from './BlockCard';
import { NetworkHashRateWidget } from './NetworkHashRateWidget';
import {
  calculateBlockHash,
  calculateMerkleRoot,
  mineBlockAsync,
  formatTimestamp,
  truncateHash
} from '../utils/crypto';

interface BlockchainVisualizerProps {
  blockchain: Block[];
  setBlockchain: React.Dispatch<React.SetStateAction<Block[]>>;
  difficulty: number;
  pendingMempool: Transaction[];
  onMineMempoolIntoBlock: (txs: Transaction[], blockData: string) => void;
  onAddLog?: (category: LogCategory, level: LogLevel, title: string, description: string, details?: any) => void;
}

export const BlockchainVisualizer: React.FC<BlockchainVisualizerProps> = ({
  blockchain,
  setBlockchain,
  difficulty,
  pendingMempool,
  onMineMempoolIntoBlock,
  onAddLog
}) => {
  const [activeMiningBlockIndex, setActiveMiningBlockIndex] = useState<number | null>(null);
  const [miningHps, setMiningHps] = useState<number>(0);
  const [peakHps, setPeakHps] = useState<number>(0);
  const [miningNonce, setMiningNonce] = useState<number>(0);
  const [isBenchmarking, setIsBenchmarking] = useState<boolean>(false);
  const [benchmarkResult, setBenchmarkResult] = useState<number | null>(null);
  const [selectedBlockForModal, setSelectedBlockForModal] = useState<Block | null>(null);

  const [newBlockData, setNewBlockData] = useState<string>('New Block Transactions & Payload Data');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  const formatHashRate = (hps: number): string => {
    if (hps >= 1_000_000) return `${(hps / 1_000_000).toFixed(2)} MH/s`;
    if (hps >= 1_000) return `${(hps / 1_000).toFixed(1)} KH/s`;
    return `${hps.toLocaleString()} H/s`;
  };

  // Run a quick 2-second browser SHA-256 benchmark to measure max H/s
  const handleRunBenchmark = async () => {
    if (activeMiningBlockIndex !== null || isBenchmarking) return;
    setIsBenchmarking(true);
    setMiningHps(0);

    const startTime = Date.now();
    let count = 0;
    let lastReport = startTime;

    while (Date.now() - startTime < 2000) {
      for (let i = 0; i < 500; i++) {
        calculateBlockHash(0, '00000000', startTime, 'benchmark_payload', count, '00000000');
        count++;
      }
      const now = Date.now();
      if (now - lastReport > 60) {
        const currentHps = Math.round((count / (now - startTime)) * 1000);
        setMiningHps(currentHps);
        setPeakHps(prev => Math.max(prev, currentHps));
        setMiningNonce(count);
        lastReport = now;
        await new Promise(r => setTimeout(r, 0));
      }
    }

    const finalHps = Math.round((count / (Date.now() - startTime)) * 1000);
    setBenchmarkResult(finalHps);
    setPeakHps(prev => Math.max(prev, finalHps));
    setMiningHps(0);
    setIsBenchmarking(false);
  };

  // Recalculate validity for the entire chain
  const validateChainState = (blocks: Block[]): { isValid: boolean; brokenIndex: number | null } => {
    for (let i = 0; i < blocks.length; i++) {
      const current = blocks[i];
      const prev = i > 0 ? blocks[i - 1] : null;

      // Check if previous hash matches prior block's hash
      if (i > 0 && prev && current.previousHash !== prev.hash) {
        return { isValid: false, brokenIndex: i };
      }

      // Check if current hash satisfies difficulty prefix
      const targetPrefix = '0'.repeat(current.difficulty);
      if (!current.hash.startsWith(targetPrefix)) {
        return { isValid: false, brokenIndex: i };
      }

      // Check if current hash matches computed hash
      const computed = calculateBlockHash(
        current.index,
        current.previousHash,
        current.timestamp,
        current.data,
        current.nonce,
        current.merkleRoot
      );
      if (computed !== current.hash) {
        return { isValid: false, brokenIndex: i };
      }
    }
    return { isValid: true, brokenIndex: null };
  };

  const chainStatus = validateChainState(blockchain);

  // Handle single block update (data or nonce change)
  const handleUpdateBlock = (updatedBlock: Block) => {
    const newHash = calculateBlockHash(
      updatedBlock.index,
      updatedBlock.previousHash,
      updatedBlock.timestamp,
      updatedBlock.data,
      updatedBlock.nonce,
      updatedBlock.merkleRoot
    );

    if (onAddLog) {
      onAddLog(
        'chain',
        'warning',
        `Block #${updatedBlock.index} Modified (Chain Alert)`,
        `Block payload or nonce edited. Hash recomputed to ${truncateHash(newHash, 6, 6)}. Subsequents invalidated.`,
        {
          blockIndex: updatedBlock.index,
          blockHash: newHash,
          nonce: updatedBlock.nonce,
          data: updatedBlock.data
        }
      );
    }

    setBlockchain(prev => {
      const copy = [...prev];
      const idx = updatedBlock.index;

      copy[idx] = {
        ...updatedBlock,
        hash: newHash
      };

      // Cascade hash recalculation down the chain (which breaks subsequent blocks unless re-mined)
      for (let j = idx + 1; j < copy.length; j++) {
        const prevBlock = copy[j - 1];
        const prevHash = prevBlock.hash;
        const recomputedHash = calculateBlockHash(
          copy[j].index,
          prevHash,
          copy[j].timestamp,
          copy[j].data,
          copy[j].nonce,
          copy[j].merkleRoot
        );
        copy[j] = {
          ...copy[j],
          previousHash: prevHash,
          hash: recomputedHash
        };
      }

      return copy;
    });
  };

  // Mine a specific block
  const handleMineBlock = async (blockIndex: number) => {
    if (activeMiningBlockIndex !== null) return;

    setActiveMiningBlockIndex(blockIndex);
    const targetBlock = blockchain[blockIndex];

    try {
      const result = await mineBlockAsync(
        targetBlock.index,
        targetBlock.previousHash,
        targetBlock.timestamp,
        targetBlock.data,
        targetBlock.merkleRoot,
        targetBlock.difficulty,
        (nonce, _hash, hps) => {
          setMiningNonce(nonce);
          setMiningHps(hps);
          setPeakHps(prev => Math.max(prev, hps));
        }
      );

      if (onAddLog) {
        onAddLog(
          'mining',
          'success',
          `Block #${targetBlock.index} Successfully Mined`,
          `Found valid proof-of-work hash with ${targetBlock.difficulty} leading zeroes. Nonce: ${result.nonce}.`,
          {
            blockIndex: targetBlock.index,
            blockHash: result.hash,
            nonce: result.nonce,
            difficulty: targetBlock.difficulty,
            timeMs: result.timeMs
          }
        );
      }

      // Update mined block and cascade previousHash to subsequent blocks
      setBlockchain(prev => {
        const copy = [...prev];
        copy[blockIndex] = {
          ...copy[blockIndex],
          nonce: result.nonce,
          hash: result.hash,
          isMined: true,
          isValid: true,
          solveTimeMs: result.timeMs
        };

        for (let j = blockIndex + 1; j < copy.length; j++) {
          const prevBlock = copy[j - 1];
          const prevHash = prevBlock.hash;
          const recomputedHash = calculateBlockHash(
            copy[j].index,
            prevHash,
            copy[j].timestamp,
            copy[j].data,
            copy[j].nonce,
            copy[j].merkleRoot
          );
          copy[j] = {
            ...copy[j],
            previousHash: prevHash,
            hash: recomputedHash
          };
        }

        return copy;
      });
    } catch (err) {
      console.log('Mining cancelled or failed', err);
    } finally {
      setActiveMiningBlockIndex(null);
      setMiningHps(0);
      setMiningNonce(0);
    }
  };

  // Re-mine the entire chain sequentially from corrupted index
  const handleRemineChain = async () => {
    if (activeMiningBlockIndex !== null) return;

    const startIdx = chainStatus.brokenIndex !== null ? chainStatus.brokenIndex : 0;

    for (let i = startIdx; i < blockchain.length; i++) {
      setActiveMiningBlockIndex(i);
      const currentBlock = blockchain[i];

      // Get latest previous hash from copy
      const prevHash = i > 0 ? blockchain[i - 1].hash : currentBlock.previousHash;

      const result = await mineBlockAsync(
        currentBlock.index,
        prevHash,
        currentBlock.timestamp,
        currentBlock.data,
        currentBlock.merkleRoot,
        currentBlock.difficulty,
        (nonce, _hash, hps) => {
          setMiningNonce(nonce);
          setMiningHps(hps);
          setPeakHps(prev => Math.max(prev, hps));
        }
      );

      // Update state for current block
      setBlockchain(prev => {
        const copy = [...prev];
        copy[i] = {
          ...copy[i],
          previousHash: prevHash,
          nonce: result.nonce,
          hash: result.hash,
          isMined: true,
          solveTimeMs: result.timeMs
        };
        return copy;
      });
    }

    setActiveMiningBlockIndex(null);
    setMiningHps(0);
    setMiningNonce(0);
  };

  // Tamper simulator button: Corrupts block #1 data
  const handleTamperTest = () => {
    if (blockchain.length < 2) return;
    const tamperedBlock = {
      ...blockchain[1],
      data: blockchain[1].data + ' [MALICIOUS TAMPER: +10,000 BTC UNSECURED TRANSFER]'
    };
    handleUpdateBlock(tamperedBlock);
  };

  // Add new block
  const handleAddNewBlock = () => {
    const lastBlock = blockchain[blockchain.length - 1];
    const newIndex = blockchain.length;
    const newTimestamp = Date.now();
    const merkleRoot = calculateMerkleRoot([]);

    const initialHash = calculateBlockHash(
      newIndex,
      lastBlock.hash,
      newTimestamp,
      newBlockData,
      0,
      merkleRoot
    );

    const newBlock: Block = {
      index: newIndex,
      timestamp: newTimestamp,
      transactions: [],
      data: newBlockData,
      previousHash: lastBlock.hash,
      hash: initialHash,
      nonce: 0,
      difficulty,
      merkleRoot,
      isMined: false
    };

    setBlockchain(prev => [...prev, newBlock]);
    setShowAddModal(false);
    setNewBlockData('New Block Transactions & Payload Data');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Alert & Action Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Immutable Ledger Visualizer</h2>
            {chainStatus.isValid ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Valid Cryptographic Chain
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200 animate-pulse">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                Chain Broken at Block #{chainStatus.brokenIndex}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Each block contains a cryptographic hash of the previous block, creating an unbreakable chain.
            Edit any field to see how tampering invalidates the sequence!
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleTamperTest}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 flex items-center space-x-1.5 transition active:scale-95 shadow-2xs"
            title="Inject fake transaction into Block #1 to test chain invalidation"
          >
            <Flame className="w-4 h-4 text-rose-600" />
            <span>Simulate Tamper</span>
          </button>

          <button
            onClick={handleRemineChain}
            disabled={activeMiningBlockIndex !== null || chainStatus.isValid}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition ${
              chainStatus.isValid
                ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                : 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm active:scale-95 font-extrabold'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Re-mine Invalid Blocks</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-sm flex items-center space-x-1.5 transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Block</span>
          </button>
        </div>
      </div>

      {/* Network Hash Rate & Proof-of-Work Calculator Widget */}
      <NetworkHashRateWidget
        difficulty={difficulty}
        blockchain={blockchain}
        currentMiningHps={miningHps}
        peakHps={peakHps}
        activeMiningBlockIndex={activeMiningBlockIndex}
        onRunBenchmark={handleRunBenchmark}
        isBenchmarking={isBenchmarking}
        benchmarkResult={benchmarkResult}
      />

      {/* Horizontal Linked Chain View */}
      <div className="relative overflow-x-auto pb-6 pt-28 px-1 no-scrollbar">
        <div className="flex items-center space-x-4 min-w-max">
          {blockchain.map((block, idx) => {
            const isLast = idx === blockchain.length - 1;
            const nextBlock = !isLast ? blockchain[idx + 1] : null;
            const isLinkBroken = nextBlock ? nextBlock.previousHash !== block.hash : false;

            return (
              <React.Fragment key={block.index}>
                <BlockCard
                  block={block}
                  index={idx}
                  totalBlocks={blockchain.length}
                  onUpdateBlock={handleUpdateBlock}
                  onMineBlock={handleMineBlock}
                  isMiningThisBlock={activeMiningBlockIndex === idx}
                  miningHps={miningHps}
                  miningNonce={miningNonce}
                  onSelectBlockDetails={b => setSelectedBlockForModal(b)}
                />

                {/* Chain Link Connection Node */}
                {!isLast && (
                  <div className="flex flex-col items-center justify-center space-y-1 py-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all shadow-2xs ${
                        isLinkBroken
                          ? 'bg-rose-100 border-rose-300 text-rose-700 animate-pulse'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      }`}
                    >
                      {isLinkBroken ? (
                        <X className="w-5 h-5 text-rose-600" />
                      ) : (
                        <Lock className="w-4 h-4 text-emerald-600" />
                      )}
                    </div>
                    <div
                      className={`h-0.5 w-12 ${
                        isLinkBroken ? 'bg-rose-400' : 'bg-emerald-400'
                      }`}
                    />
                    <span className="text-[10px] font-mono font-bold text-slate-500">
                      {isLinkBroken ? 'HASH MISMATCH' : 'LINKED'}
                    </span>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Add New Block Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl relative text-slate-900">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 mb-4">
              <div className="p-2 rounded-xl bg-slate-100 text-slate-900 border border-slate-200">
                <Plus className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Append Block to Chain</h3>
            </div>

            <p className="text-xs text-slate-500 mb-4 font-medium">
              Constructing Block #{blockchain.length}. It will point to previous hash{' '}
              <span className="font-mono text-indigo-600 font-bold">
                {truncateHash(blockchain[blockchain.length - 1].hash, 6, 6)}
              </span>
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Block Data Payload
                </label>
                <textarea
                  rows={3}
                  value={newBlockData}
                  onChange={e => setNewBlockData(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:border-indigo-500 font-mono"
                  placeholder="Enter block data, notes, or contract state..."
                />
              </div>

              {pendingMempool.length > 0 && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                  <div className="text-slate-700 mb-1 flex items-center justify-between font-semibold">
                    <span>Include Mempool Txs</span>
                    <span className="text-amber-800 font-bold bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                      {pendingMempool.length} pending
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Will package pending unconfirmed transactions into this block's Merkle root.
                  </p>
                </div>
              )}

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddNewBlock}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-xs"
                >
                  Create Candidate Block
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Block Inspector Modal */}
      {selectedBlockForModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 shadow-xl relative max-h-[90vh] overflow-y-auto text-slate-900">
            <button
              onClick={() => setSelectedBlockForModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pr-8">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-slate-100 text-slate-900 border border-slate-200">
                  <Info className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Block Inspector: #{selectedBlockForModal.index}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Detailed Cryptographic Breakdown & Raw Data Schema
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const exportData = {
                    index: selectedBlockForModal.index,
                    timestamp: selectedBlockForModal.timestamp,
                    formattedTimestamp: formatTimestamp(selectedBlockForModal.timestamp),
                    data: selectedBlockForModal.data,
                    nonce: selectedBlockForModal.nonce,
                    difficulty: selectedBlockForModal.difficulty,
                    previousHash: selectedBlockForModal.previousHash,
                    hash: selectedBlockForModal.hash,
                    merkleRoot: selectedBlockForModal.merkleRoot,
                    transactions: selectedBlockForModal.transactions || []
                  };
                  const jsonString = JSON.stringify(exportData, null, 2);
                  const blob = new Blob([jsonString], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `block_${selectedBlockForModal.index}_hash_${selectedBlockForModal.hash.slice(0, 8)}.json`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  URL.revokeObjectURL(url);
                }}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center space-x-1.5 shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>Download JSON</span>
              </button>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5">
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">TIMESTAMP:</span>
                  <span className="text-slate-900 font-medium">{formatTimestamp(selectedBlockForModal.timestamp)}</span>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">NONCE:</span>
                  <span className="text-amber-700 font-bold">{selectedBlockForModal.nonce}</span>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">DIFFICULTY TARGET:</span>
                  <span className="text-indigo-600 font-semibold">{selectedBlockForModal.difficulty} leading zeroes</span>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">MERKLE ROOT:</span>
                  <span className="text-slate-900 break-all">{selectedBlockForModal.merkleRoot}</span>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">PREVIOUS HASH:</span>
                  <span className="text-slate-600 break-all">{selectedBlockForModal.previousHash}</span>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">CURRENT BLOCK HASH:</span>
                  <span className="text-emerald-700 break-all font-bold">{selectedBlockForModal.hash}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-700 font-sans font-semibold block mb-1">
                  Raw Transactions Ledger ({selectedBlockForModal.transactions?.length || 0})
                </span>
                <pre className="bg-slate-900 p-3 rounded-xl text-slate-200 text-[11px] overflow-x-auto max-h-40">
                  {JSON.stringify(selectedBlockForModal.transactions, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
