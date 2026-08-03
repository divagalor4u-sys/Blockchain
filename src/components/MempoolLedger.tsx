import React, { useState } from 'react';
import {
  Wallet,
  Send,
  Pickaxe,
  Clock,
  ArrowRight,
  ShieldCheck,
  Zap,
  Plus,
  Coins,
  Copy,
  Check,
  ArrowUpDown,
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  TrendingDown,
  TrendingUp,
  Filter
} from 'lucide-react';
import { Transaction, Wallet as WalletType, Block, ConnectedWalletInfo, LogCategory, LogLevel } from '../types';
import { truncateHash, formatTimestamp } from '../utils/crypto';

interface MempoolLedgerProps {
  wallets: WalletType[];
  mempool: Transaction[];
  setMempool: React.Dispatch<React.SetStateAction<Transaction[]>>;
  blockchain: Block[];
  onMineMempoolIntoBlock: (txs: Transaction[], blockData: string) => void;
  connectedWallet?: ConnectedWalletInfo | null;
  onOpenConnectWalletModal?: () => void;
  onAddLog?: (category: LogCategory, level: LogLevel, title: string, description: string, details?: any) => void;
}

export const MempoolLedger: React.FC<MempoolLedgerProps> = ({
  wallets,
  mempool,
  setMempool,
  blockchain,
  onMineMempoolIntoBlock,
  connectedWallet,
  onOpenConnectWalletModal,
  onAddLog
}) => {
  const [senderAddr, setSenderAddr] = useState<string>(
    connectedWallet ? connectedWallet.address : (wallets[1]?.address || '')
  );
  const [recipientAddr, setRecipientAddr] = useState<string>(wallets[2]?.address || '');
  const [amount, setAmount] = useState<number>(1.5);
  const [currency, setCurrency] = useState<string>('BTC');
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);

  // Mempool sorting states
  const [sortBy, setSortBy] = useState<'timestamp' | 'amount'>('timestamp');
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');

  // Compute sorted mempool list
  const sortedMempool = [...mempool].sort((a, b) => {
    if (sortBy === 'amount') {
      return sortDirection === 'desc' ? b.amount - a.amount : a.amount - b.amount;
    }
    return sortDirection === 'desc' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp;
  });

  // Compute live wallet balances dynamically based on confirmed transactions in blockchain
  const computeLiveBalance = (walletAddress: string, initialBalance: number): number => {
    let balance = initialBalance;

    blockchain.forEach(block => {
      block.transactions?.forEach(tx => {
        if (tx.from === walletAddress) {
          balance -= tx.amount;
        }
        if (tx.to === walletAddress) {
          balance += tx.amount;
        }
      });
    });

    return Math.max(0, balance);
  };

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderAddr || !recipientAddr || amount <= 0) return;

    const newTx: Transaction = {
      id: `tx_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      from: senderAddr,
      to: recipientAddr,
      amount,
      currency,
      timestamp: Date.now(),
      signature: `sig_${Math.random().toString(36).substring(2, 10)}`,
      status: 'pending'
    };

    setMempool(prev => [newTx, ...prev]);

    if (onAddLog) {
      onAddLog(
        'transaction',
        'info',
        `New Transaction Created (${amount} ${currency})`,
        `Submitted signed transaction ${newTx.id} to Mempool from ${truncateHash(senderAddr, 6, 4)} to ${truncateHash(recipientAddr, 6, 4)}.`,
        {
          txId: newTx.id,
          from: senderAddr,
          to: recipientAddr,
          amount,
          currency,
          signature: newTx.signature
        }
      );
    }

    setAmount(1.0);
  };

  const handleCopy = (addr: string) => {
    navigator.clipboard.writeText(addr);
    setCopiedAddress(addr);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-900 border border-slate-200">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Mempool & Ledger Engine</h2>
            <p className="text-xs text-slate-500 font-medium">
              Unconfirmed transactions gather in the memory pool (Mempool) until miners package them into candidate blocks.
            </p>
          </div>
        </div>

        {mempool.length > 0 && (
          <button
            onClick={() => {
              onMineMempoolIntoBlock(sortedMempool, `Block mined with ${sortedMempool.length} transactions`);
            }}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm flex items-center space-x-2 transition active:scale-95 cursor-pointer"
          >
            <Pickaxe className="w-4 h-4 text-slate-950" />
            <span>Package Mempool into Block ({mempool.length})</span>
          </button>
        )}
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Transaction Form */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-200 pb-3">
            <Send className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Broadcast New Transaction</h3>
          </div>

          <form onSubmit={handleCreateTransaction} className="space-y-3 text-xs">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-slate-700 font-semibold">Sender Wallet (From)</label>
                {connectedWallet && senderAddr !== connectedWallet.address && (
                  <button
                    type="button"
                    onClick={() => setSenderAddr(connectedWallet.address)}
                    className="text-[10px] text-indigo-600 hover:underline font-bold"
                  >
                    Use Connected Wallet
                  </button>
                )}
              </div>
              <select
                value={senderAddr}
                onChange={e => setSenderAddr(e.target.value)}
                className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:border-indigo-500 font-medium"
              >
                {connectedWallet && (
                  <option value={connectedWallet.address}>
                    Connected: {connectedWallet.name} ({connectedWallet.address.slice(0, 8)}...)
                  </option>
                )}
                {wallets.map(w => (
                  <option key={w.address} value={w.address}>
                    {w.name} ({computeLiveBalance(w.address, w.balance).toFixed(2)} BTC)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Recipient Wallet (To)</label>
              <select
                value={recipientAddr}
                onChange={e => setRecipientAddr(e.target.value)}
                className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:border-indigo-500 font-medium"
              >
                {wallets.map(w => (
                  <option key={w.address} value={w.address}>
                    {w.name} ({computeLiveBalance(w.address, w.balance).toFixed(2)} BTC)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Amount</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={amount}
                  onChange={e => setAmount(Number(e.target.value))}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200 font-mono focus:outline-none focus:bg-white focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Currency</label>
                <select
                  value={currency}
                  onChange={e => setCurrency(e.target.value)}
                  className="w-full bg-slate-50 text-slate-900 p-2.5 rounded-xl border border-slate-200 font-mono focus:outline-none focus:bg-white focus:border-indigo-500"
                >
                  <option value="BTC">BTC</option>
                  <option value="ETH">ETH</option>
                  <option value="SOL">SOL</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition active:scale-95 flex items-center justify-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Broadcast to Mempool</span>
            </button>
          </form>
        </div>

        {/* Mempool Pending Transactions Queue */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-slate-900">
                Pending Mempool Queue ({mempool.length})
              </h3>
            </div>

            {/* Sorting Controls */}
            <div className="flex items-center flex-wrap gap-2 text-xs">
              <span className="text-slate-500 font-semibold flex items-center gap-1 text-[11px]">
                <Filter className="w-3 h-3 text-slate-400" />
                Sort:
              </span>

              {/* Preset buttons */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200 font-medium text-[11px]">
                <button
                  onClick={() => {
                    setSortBy('amount');
                    setSortDirection('desc');
                  }}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                    sortBy === 'amount' && sortDirection === 'desc'
                      ? 'bg-white font-bold text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Highest Amount First"
                >
                  <TrendingUp className="w-3 h-3 text-emerald-600" />
                  <span>Amount (High)</span>
                </button>

                <button
                  onClick={() => {
                    setSortBy('amount');
                    setSortDirection('asc');
                  }}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                    sortBy === 'amount' && sortDirection === 'asc'
                      ? 'bg-white font-bold text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Lowest Amount First"
                >
                  <TrendingDown className="w-3 h-3 text-amber-600" />
                  <span>Amount (Low)</span>
                </button>

                <button
                  onClick={() => {
                    setSortBy('timestamp');
                    setSortDirection('desc');
                  }}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                    sortBy === 'timestamp' && sortDirection === 'desc'
                      ? 'bg-white font-bold text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Newest First"
                >
                  <Clock className="w-3 h-3 text-indigo-600" />
                  <span>Newest</span>
                </button>

                <button
                  onClick={() => {
                    setSortBy('timestamp');
                    setSortDirection('asc');
                  }}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                    sortBy === 'timestamp' && sortDirection === 'asc'
                      ? 'bg-white font-bold text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title="Oldest First"
                >
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span>Oldest</span>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 max-h-80 overflow-y-auto">
            {sortedMempool.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200 text-slate-500 text-xs font-medium">
                Mempool is currently empty! Use the form to broadcast new transactions.
              </div>
            ) : (
              sortedMempool.map((tx, index) => {
                const senderWallet = wallets.find(w => w.address === tx.from);
                const recipientWallet = wallets.find(w => w.address === tx.to);

                return (
                  <div
                    key={tx.id}
                    className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs font-mono shadow-2xs hover:bg-slate-100/80 transition"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-5 h-5 rounded-full bg-slate-200 font-bold text-[10px] text-slate-700 flex items-center justify-center shrink-0">
                        #{index + 1}
                      </span>
                      <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                      <div>
                        <div className="text-slate-900 font-bold flex items-center gap-2">
                          <span>{senderWallet?.name || truncateHash(tx.from, 4, 4)}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                          <span>{recipientWallet?.name || truncateHash(tx.to, 4, 4)}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 font-sans">
                          {formatTimestamp(tx.timestamp)} • Sig: {tx.signature}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-bold text-amber-600 text-sm">
                        +{tx.amount} {tx.currency}
                      </div>
                      <span className="text-[10px] text-slate-400 font-sans font-medium block">
                        Priority Rank #{index + 1}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Account Wallets Overview */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-200 pb-3">
          <Wallet className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-900">Network Wallets & Public Addresses</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {wallets.map(w => {
            const liveBal = computeLiveBalance(w.address, w.balance);
            return (
              <div
                key={w.address}
                className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 relative overflow-hidden shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">{w.name}</span>
                  <button
                    onClick={() => handleCopy(w.address)}
                    className="text-slate-400 hover:text-slate-800"
                    title="Copy Address"
                  >
                    {copiedAddress === w.address ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="font-mono text-xs text-slate-500 break-all">
                  {truncateHash(w.address, 6, 6)}
                </div>

                <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                  <span className="text-[10px] text-slate-500 font-medium">Balance:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    {liveBal.toFixed(2)} BTC
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
