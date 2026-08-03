import React from 'react';
import {
  Boxes,
  Hash,
  Network,
  Wallet,
  GitMerge,
  FileCode,
  BookOpen,
  ShieldCheck,
  ShieldAlert,
  Zap,
  RotateCcw,
  CheckCircle2,
  ScrollText
} from 'lucide-react';
import { ActiveTab, ConnectedWalletInfo } from '../types';
import { truncateHash } from '../utils/crypto';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  difficulty: number;
  setDifficulty: (diff: number) => void;
  isChainValid: boolean;
  blockCount: number;
  mempoolCount: number;
  logCount: number;
  onResetChain: () => void;
  connectedWallet: ConnectedWalletInfo | null;
  onOpenConnectWalletModal: () => void;
  chainId?: string;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  difficulty,
  setDifficulty,
  isChainValid,
  blockCount,
  mempoolCount,
  logCount,
  onResetChain,
  connectedWallet,
  onOpenConnectWalletModal,
  chainId = '1337'
}) => {
  const chainIdHex = `0x${(parseInt(chainId, 10) || 1337).toString(16)}`;
  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'chain', label: 'Blockchain', icon: <Boxes className="w-4 h-4" /> },
    { id: 'hasher', label: 'SHA-256 Playground', icon: <Hash className="w-4 h-4" /> },
    { id: 'mempool', label: 'Mempool & Ledger', icon: <Wallet className="w-4 h-4" />, badge: mempoolCount },
    { id: 'merkle', label: 'Merkle Tree', icon: <GitMerge className="w-4 h-4" /> },
    { id: 'network', label: 'P2P Network', icon: <Network className="w-4 h-4" /> },
    { id: 'contracts', label: 'Smart Contracts', icon: <FileCode className="w-4 h-4" /> },
    { id: 'activity', label: 'Activity Log', icon: <ScrollText className="w-4 h-4" />, badge: logCount },
    { id: 'learn', label: 'Learn & Glossary', icon: <BookOpen className="w-4 h-4" /> }
  ];

  return (
    <header className="bg-white/90 border-b border-slate-200 text-slate-900 sticky top-0 z-50 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo & Status */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center shadow-sm">
              <Boxes className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-slate-900">
                  Blockchain<span className="text-indigo-600">Lab</span>
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 uppercase tracking-widest">
                  Simulator
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Interactive Proof-of-Work, Hashing & Ledger Visualizer
              </p>
            </div>
          </div>

          {/* Right Header Group: Connect Wallet & Controls */}
          <div className="flex items-center space-x-3">
            {/* Center Info Stats & Controls */}
            <div className="hidden lg:flex items-center space-x-3 bg-slate-50 px-3.5 py-1.5 rounded-xl border border-slate-200">
              {/* Validity Pill */}
              <div className="flex items-center space-x-1.5 text-xs font-medium">
                {isChainValid ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Chain Valid
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-semibold animate-pulse">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                    Chain Tampered!
                  </span>
                )}
              </div>

              <div className="h-4 w-px bg-slate-200" />

              {/* Block Height */}
              <div className="text-xs text-slate-700 font-medium">
                <span className="text-slate-500">Height:</span>{' '}
                <span className="font-mono font-bold text-slate-900">{blockCount} Blocks</span>
              </div>

              <div className="h-4 w-px bg-slate-200" />

              {/* Difficulty Target Selector */}
              <div className="flex items-center space-x-2 text-xs">
                <span className="text-slate-600 font-medium flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-500" />
                  Difficulty:
                </span>
                <select
                  value={difficulty}
                  onChange={e => setDifficulty(Number(e.target.value))}
                  className="bg-white text-slate-800 font-mono font-semibold text-xs border border-slate-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer shadow-xs"
                >
                  <option value={1}>1 Zero (0...)</option>
                  <option value={2}>2 Zeroes (00...)</option>
                  <option value={3}>3 Zeroes (000...)</option>
                  <option value={4}>4 Zeroes (0000...)</option>
                </select>
              </div>

              <div className="h-4 w-px bg-slate-200" />

              {/* RPC URL & Chain ID Endpoint Indicator */}
              <button
                onClick={onOpenConnectWalletModal}
                className="flex items-center space-x-2 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-mono font-bold transition cursor-pointer shadow-2xs"
                title="Click to configure Chain ID, RPC Endpoint & Wallet Connection"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-slate-700 bg-white px-1.5 py-0.5 rounded border border-indigo-200 text-[10px]">
                  Chain ID: {chainId} <span className="text-indigo-600 font-normal">({chainIdHex})</span>
                </span>
                <span>RPC: http://localhost:8545</span>
              </button>

              <div className="h-4 w-px bg-slate-200" />

              {/* Reset Chain Action */}
              <button
                onClick={onResetChain}
                title="Reset Blockchain to default initial valid state"
                className="text-slate-500 hover:text-slate-900 p-1 rounded-md hover:bg-slate-200/60 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Connect Wallet Button */}
            <button
              onClick={onOpenConnectWalletModal}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 cursor-pointer shadow-xs ${
                connectedWallet
                  ? 'bg-slate-900 hover:bg-slate-800 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/10'
              }`}
            >
              <Wallet className="w-4 h-4" />
              {connectedWallet ? (
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{truncateHash(connectedWallet.address, 4, 4)}</span>
                  <span className="font-mono text-[11px] text-slate-300">
                    ({connectedWallet.balance} {connectedWallet.currency})
                  </span>
                </div>
              ) : (
                <span>Connect Wallet</span>
              )}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 overflow-x-auto no-scrollbar py-2 border-t border-slate-200/80">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
