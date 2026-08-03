import React, { useState } from 'react';
import {
  GitMerge,
  Layers,
  ArrowDown,
  Info,
  CheckCircle2,
  Plus,
  Trash2,
  Hash
} from 'lucide-react';
import { Transaction } from '../types';
import { calculateMerkleRoot, buildMerkleTree, truncateHash, sha256Sync } from '../utils/crypto';

export const MerkleTreeVisualizer: React.FC = () => {
  const [sampleTxs, setSampleTxs] = useState<Transaction[]>([
    {
      id: 'tx_alice_bob',
      from: '0xAlice',
      to: '0xBob',
      amount: 2.5,
      currency: 'BTC',
      timestamp: 1770000000000,
      status: 'mined'
    },
    {
      id: 'tx_bob_charlie',
      from: '0xBob',
      to: '0xCharlie',
      amount: 1.0,
      currency: 'BTC',
      timestamp: 1770000100000,
      status: 'mined'
    },
    {
      id: 'tx_satoshi_alice',
      from: '0xSatoshi',
      to: '0xAlice',
      amount: 5.0,
      currency: 'BTC',
      timestamp: 1770000200000,
      status: 'mined'
    },
    {
      id: 'tx_charlie_satoshi',
      from: '0xCharlie',
      to: '0xSatoshi',
      amount: 0.8,
      currency: 'BTC',
      timestamp: 1770000300000,
      status: 'mined'
    }
  ]);

  const merkleRoot = calculateMerkleRoot(sampleTxs);
  const treeRootNode = buildMerkleTree(sampleTxs);

  const handleAddTx = () => {
    const newTx: Transaction = {
      id: `tx_user_${Date.now()}`,
      from: '0xUserA',
      to: '0xUserB',
      amount: Math.round((Math.random() * 5 + 0.5) * 10) / 10,
      currency: 'BTC',
      timestamp: Date.now(),
      status: 'mined'
    };
    setSampleTxs(prev => [...prev, newTx]);
  };

  const handleRemoveTx = (id: string) => {
    if (sampleTxs.length <= 1) return;
    setSampleTxs(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-900 border border-slate-200">
            <GitMerge className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Merkle Tree Root Visualizer</h2>
            <p className="text-xs text-slate-500 font-medium">
              Transactions are paired and repeatedly hashed together into a binary tree structure. The resulting Merkle Root summarizes the entire block data in 32 bytes!
            </p>
          </div>
        </div>

        <button
          onClick={handleAddTx}
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-xs flex items-center space-x-2 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Leaf Transaction</span>
        </button>
      </div>

      {/* Merkle Root Highlight Box */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-sm text-center space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 font-mono">
          Top-Level Block Header Merkle Root Hash
        </span>
        <div className="font-mono text-indigo-700 text-sm sm:text-base font-bold break-all bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
          {merkleRoot}
        </div>
      </div>

      {/* Main Grid: Leaf Transactions vs Tree Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaf Transactions List Editor */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              Leaf Transactions ({sampleTxs.length})
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Level 0 Leaves</span>
          </div>

          <div className="space-y-2.5">
            {sampleTxs.map((tx, idx) => {
              const leafHash = sha256Sync(`${tx.id}:${tx.from}:${tx.to}:${tx.amount}:${tx.timestamp}`);
              return (
                <div
                  key={tx.id}
                  className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1 font-mono text-xs shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">
                      Leaf #{idx + 1}: {tx.from} → {tx.to} ({tx.amount} {tx.currency})
                    </span>
                    {sampleTxs.length > 1 && (
                      <button
                        onClick={() => handleRemoveTx(tx.id)}
                        className="text-slate-400 hover:text-rose-600 transition"
                        title="Remove Leaf"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="text-[10px] text-indigo-600 font-semibold truncate">
                    Hash: {truncateHash(leafHash, 8, 8)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tree Hierarchical Visualizer */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <GitMerge className="w-4 h-4 text-amber-500" />
              Binary Tree Node Hierarchy
            </h3>
          </div>

          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 text-center space-y-6 font-mono text-xs">
            {/* Level 2: Merkle Root */}
            <div className="flex justify-center">
              <div className="bg-white border border-slate-200 p-3 rounded-xl max-w-xs w-full text-slate-900 shadow-2xs">
                <span className="text-[10px] text-slate-500 block font-bold">MERKLE ROOT NODE</span>
                <span className="truncate block text-indigo-600 font-bold">{truncateHash(treeRootNode.hash, 8, 8)}</span>
              </div>
            </div>

            <ArrowDown className="w-5 h-5 mx-auto text-slate-400" />

            {/* Level 1: Intermediate Nodes */}
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
              <div className="bg-white border border-slate-200 p-2.5 rounded-xl text-slate-800 shadow-2xs">
                <span className="text-[10px] text-slate-500 block font-bold">Left Branch Hash</span>
                <span className="truncate block text-slate-900 font-bold">
                  {treeRootNode.left ? truncateHash(treeRootNode.left.hash, 6, 6) : 'N/A'}
                </span>
              </div>

              <div className="bg-white border border-slate-200 p-2.5 rounded-xl text-slate-800 shadow-2xs">
                <span className="text-[10px] text-slate-500 block font-bold">Right Branch Hash</span>
                <span className="truncate block text-slate-900 font-bold">
                  {treeRootNode.right ? truncateHash(treeRootNode.right.hash, 6, 6) : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
