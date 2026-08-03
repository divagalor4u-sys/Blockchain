import React, { useState } from 'react';
import {
  Pickaxe,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Key,
  Database,
  ArrowRight,
  ListFilter,
  Copy,
  Check,
  Zap,
  Info,
  Download,
  Layers,
  Sparkles,
  Hash
} from 'lucide-react';
import { Block } from '../types';
import { checkDifficulty, formatTimestamp, truncateHash } from '../utils/crypto';

interface BlockCardProps {
  block: Block;
  index: number;
  totalBlocks: number;
  onUpdateBlock: (updated: Block) => void;
  onMineBlock: (index: number) => Promise<void>;
  isMiningThisBlock: boolean;
  miningHps?: number;
  miningNonce?: number;
  onSelectBlockDetails: (block: Block) => void;
}

export const BlockCard: React.FC<BlockCardProps> = ({
  block,
  index,
  totalBlocks,
  onUpdateBlock,
  onMineBlock,
  isMiningThisBlock,
  miningHps = 0,
  miningNonce = 0,
  onSelectBlockDetails
}) => {
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedRoot, setCopiedRoot] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isValidDifficulty = checkDifficulty(block.hash, block.difficulty);
  // A block is considered strictly valid if its difficulty requirement is met AND its hash matches expected calculation
  const isValid = block.isValid !== false && isValidDifficulty;

  const totalTransactions = block.transactions ? block.transactions.length : (block.data ? 1 : 0);
  const solveDurationText = block.solveTimeMs
    ? (block.solveTimeMs < 1000 ? `${Math.round(block.solveTimeMs)} ms` : `${(block.solveTimeMs / 1000).toFixed(2)} s`)
    : '< 150 ms (Est.)';

  const handleNonceChange = (newNonce: number) => {
    onUpdateBlock({
      ...block,
      nonce: Math.max(0, newNonce)
    });
  };

  const handleDataChange = (newData: string) => {
    onUpdateBlock({
      ...block,
      data: newData
    });
  };

  const handleCopyHash = () => {
    navigator.clipboard.writeText(block.hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const handleCopyRoot = () => {
    navigator.clipboard.writeText(block.merkleRoot);
    setCopiedRoot(true);
    setTimeout(() => setCopiedRoot(false), 2000);
  };

  const handleDownloadJson = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const exportData = {
      index: block.index,
      timestamp: block.timestamp,
      formattedTimestamp: formatTimestamp(block.timestamp),
      data: block.data,
      nonce: isMiningThisBlock ? miningNonce : block.nonce,
      difficulty: block.difficulty,
      previousHash: block.previousHash,
      hash: block.hash,
      merkleRoot: block.merkleRoot,
      isValid: isValid,
      solveTimeMs: block.solveTimeMs,
      transactions: block.transactions || []
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `block_${block.index}_hash_${block.hash.slice(0, 8)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Determine prefix highlight length
  const difficultyPrefix = '0'.repeat(block.difficulty);
  const hashMatchesPrefix = block.hash.startsWith(difficultyPrefix);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative flex-shrink-0 w-80 sm:w-96 rounded-2xl border transition-all duration-300 shadow-sm flex flex-col group ${
        isValid
          ? 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md'
          : 'bg-white border-rose-300 ring-2 ring-rose-200/80 shadow-rose-100'
      }`}
    >
      {/* Block Summary Hover Tooltip Popover */}
      {isHovered && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 -translate-y-full w-80 bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-slate-700 z-50 animate-in fade-in zoom-in-95 duration-150 pointer-events-auto">
          {/* Tooltip Arrow Indicator */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-900 border-r border-b border-slate-700 rotate-45" />

          {/* Tooltip Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-2.5">
            <div className="flex items-center space-x-2">
              <span className="p-1 rounded bg-indigo-500/20 text-indigo-400">
                <Layers className="w-4 h-4" />
              </span>
              <span className="font-bold text-xs text-white">
                Block #{block.index} Summary
              </span>
            </div>
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-indigo-300 border border-slate-700">
              Target: {block.difficulty} Zeros
            </span>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs font-mono mb-3">
            <div className="bg-slate-800/80 p-2 rounded-xl border border-slate-700/60">
              <span className="text-[10px] text-slate-400 block font-sans font-medium uppercase">
                Total Transactions
              </span>
              <span className="text-sm font-bold text-emerald-400 block mt-0.5">
                {totalTransactions} {totalTransactions === 1 ? 'Tx' : 'Txs'}
              </span>
            </div>

            <div className="bg-slate-800/80 p-2 rounded-xl border border-slate-700/60">
              <span className="text-[10px] text-slate-400 block font-sans font-medium uppercase">
                Mining Duration
              </span>
              <span className="text-sm font-bold text-amber-400 block mt-0.5">
                {solveDurationText}
              </span>
            </div>
          </div>

          {/* Merkle Root Payload */}
          <div className="bg-slate-800/90 p-2.5 rounded-xl border border-slate-700/80 text-[11px] font-mono space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-[10px] font-sans font-semibold uppercase">
              <span className="flex items-center gap-1 text-slate-300">
                <Hash className="w-3 h-3 text-indigo-400" />
                Merkle Root
              </span>
              <button
                onClick={handleCopyRoot}
                className="hover:text-white transition flex items-center gap-1 text-[10px]"
              >
                {copiedRoot ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copiedRoot ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="text-indigo-200 break-all select-all pt-0.5 text-[11px]">
              {block.merkleRoot}
            </div>
          </div>

          {/* Footer note */}
          <div className="mt-2.5 pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between font-sans">
            <span>Nonce: #{block.nonce.toLocaleString()}</span>
            <span className={isValid ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
              {isValid ? 'Valid Proof-of-Work' : 'Invalid Hash Target'}
            </span>
          </div>
        </div>
      )}

      {/* Block Header Bar */}
      <div
        className={`px-4 py-3 flex items-center justify-between border-b ${
          isValid
            ? 'bg-emerald-50/70 border-emerald-100 text-emerald-900'
            : 'bg-rose-50/90 border-rose-200 text-rose-900'
        }`}
      >
        <div className="flex items-center space-x-2">
          <span className="font-mono font-bold text-sm bg-slate-900 px-2.5 py-1 rounded-lg text-white flex items-center gap-1.5 shadow-xs">
            <span className="text-amber-400">#</span>
            {block.index === 0 ? '0 (Genesis)' : block.index}
          </span>
          <span className="text-xs font-medium text-slate-600 flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-400" />
            {formatTimestamp(block.timestamp)}
          </span>
        </div>

        {/* Validation Status Badge & Action Buttons */}
        <div className="flex items-center space-x-1.5">
          {isValid ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Valid
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200 animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              Invalid
            </span>
          )}

          <button
            onClick={handleDownloadJson}
            className="text-slate-500 hover:text-indigo-600 p-1 hover:bg-indigo-50 rounded-md transition"
            title="Download Block Structure as JSON"
          >
            <Download className="w-4 h-4 text-indigo-600" />
          </button>

          <button
            onClick={() => onSelectBlockDetails(block)}
            className="text-slate-400 hover:text-slate-800 p-1 hover:bg-slate-200/60 rounded-md transition"
            title="Inspect Merkle Root & Details"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Block Body Content */}
      <div className="p-4 space-y-3.5 flex-1 text-xs text-slate-800">
        {/* Data Box */}
        <div>
          <label className="block text-slate-600 font-semibold mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Database className="w-3.5 h-3.5 text-indigo-600" />
              Block Data Payload
            </span>
            <span className="text-[10px] text-slate-400 font-normal">Edit to test tampering</span>
          </label>
          <textarea
            rows={2}
            value={block.data}
            onChange={e => handleDataChange(e.target.value)}
            className="w-full bg-slate-50 text-slate-900 font-mono text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition resize-none shadow-xs"
            placeholder="Payload / Data string..."
          />
        </div>

        {/* Included Transactions Preview */}
        {block.transactions && block.transactions.length > 0 && (
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between text-slate-600 mb-1.5 font-medium">
              <span className="flex items-center gap-1 text-[11px]">
                <ListFilter className="w-3.5 h-3.5 text-indigo-600" />
                Ledger Txs ({block.transactions.length})
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                Root: {truncateHash(block.merkleRoot, 4, 4)}
              </span>
            </div>
            <div className="space-y-1">
              {block.transactions.slice(0, 2).map((tx, idx) => (
                <div
                  key={tx.id || idx}
                  className="flex items-center justify-between text-[11px] font-mono text-slate-800 bg-white px-2 py-1 rounded border border-slate-200 shadow-2xs"
                >
                  <span className="truncate max-w-[120px] text-slate-500">
                    {truncateHash(tx.from, 4, 2)}
                  </span>
                  <ArrowRight className="w-3 h-3 text-slate-400 flex-shrink-0" />
                  <span className="truncate max-w-[120px] text-slate-500">
                    {truncateHash(tx.to, 4, 2)}
                  </span>
                  <span className="font-bold text-indigo-600">{tx.amount} {tx.currency}</span>
                </div>
              ))}
              {block.transactions.length > 2 && (
                <p className="text-[10px] text-slate-400 text-center pt-0.5">
                  +{block.transactions.length - 2} more transaction(s)
                </p>
              )}
            </div>
          </div>
        )}

        {/* Nonce Control & Mining Action */}
        <div className="grid grid-cols-2 gap-2 items-end">
          <div>
            <label className="block text-slate-600 font-semibold mb-1 flex items-center gap-1">
              <Key className="w-3.5 h-3.5 text-amber-500" />
              Nonce
            </label>
            <div className="flex items-center space-x-1">
              <input
                type="number"
                value={isMiningThisBlock ? miningNonce : block.nonce}
                onChange={e => handleNonceChange(Number(e.target.value))}
                disabled={isMiningThisBlock}
                className="w-full bg-slate-50 font-mono text-slate-900 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:bg-white focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => handleNonceChange(block.nonce + 1)}
                disabled={isMiningThisBlock}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 px-2 py-1 rounded-lg text-xs font-mono font-bold"
                title="Increment Nonce +1"
              >
                +1
              </button>
            </div>
          </div>

          <div>
            <button
              onClick={() => onMineBlock(index)}
              disabled={isMiningThisBlock}
              className={`w-full py-2 px-3 rounded-xl font-extrabold text-xs flex items-center justify-center space-x-1.5 transition-all shadow-sm ${
                isMiningThisBlock
                  ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse'
                  : 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-amber-500/10 active:scale-95'
              }`}
            >
              <Pickaxe className={`w-4 h-4 ${isMiningThisBlock ? 'animate-bounce text-amber-600' : ''}`} />
              <span>{isMiningThisBlock ? 'Mining...' : 'Mine Block'}</span>
            </button>
          </div>
        </div>

        {/* Mining Live Stats Feedback */}
        {isMiningThisBlock && (
          <div className="bg-amber-50 border border-amber-200 p-2 rounded-xl text-[11px] font-mono text-amber-900 flex items-center justify-between shadow-2xs">
            <span className="flex items-center gap-1 font-semibold">
              <Zap className="w-3 h-3 text-amber-600 animate-spin" />
              {miningHps.toLocaleString()} H/s
            </span>
            <span className="font-semibold">Nonce: #{miningNonce.toLocaleString()}</span>
          </div>
        )}

        {/* Previous Hash Field */}
        <div>
          <label className="block text-slate-500 font-mono text-[10px] mb-1 uppercase tracking-wider font-semibold">
            Previous Hash
          </label>
          <div className="font-mono text-[11px] bg-slate-50 text-slate-600 p-2 rounded-xl border border-slate-200 break-all select-all">
            {block.previousHash}
          </div>
        </div>

        {/* Current Hash Field */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-slate-600 font-mono text-[10px] uppercase tracking-wider font-semibold">
              Current Hash (SHA-256)
            </label>
            <div className="flex items-center space-x-2 text-[10px]">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-semibold transition p-0.5 rounded"
                title="Download full block JSON"
              >
                <Download className="w-3 h-3 text-indigo-600" />
                <span>Export JSON</span>
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={handleCopyHash}
                className="text-slate-500 hover:text-slate-800 flex items-center gap-1 font-medium"
              >
                {copiedHash ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                {copiedHash ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <div
            className={`font-mono text-[11px] p-2.5 rounded-xl border break-all transition-colors ${
              isValid
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                : 'bg-rose-50/90 border-rose-300 text-rose-950 font-semibold'
            }`}
          >
            {/* Highlight difficulty zeroes prefix */}
            {hashMatchesPrefix ? (
              <>
                <span className="font-bold text-amber-600 underline decoration-amber-500">
                  {block.hash.slice(0, block.difficulty)}
                </span>
                <span>{block.hash.slice(block.difficulty)}</span>
              </>
            ) : (
              <span>{block.hash}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
