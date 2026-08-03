import React, { useState } from 'react';
import {
  Activity,
  ScrollText,
  Search,
  Filter,
  Download,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Info,
  XCircle,
  Pickaxe,
  ArrowRightLeft,
  FileCode,
  Network,
  RotateCcw,
  Wallet,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  Zap,
  SlidersHorizontal
} from 'lucide-react';
import { ActivityLogEntry, LogCategory, LogLevel } from '../types';
import { truncateHash, formatTimestamp } from '../utils/crypto';

interface ActivityLogProps {
  logs: ActivityLogEntry[];
  onClearLogs: () => void;
  onSimulateEvent: () => void;
}

export const ActivityLog: React.FC<ActivityLogProps> = ({
  logs,
  onClearLogs,
  onSimulateEvent
}) => {
  const [selectedCategory, setSelectedCategory] = useState<LogCategory | 'all'>('all');
  const [selectedLevel, setSelectedLevel] = useState<LogLevel | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Category counts
  const counts = {
    all: logs.length,
    mining: logs.filter(l => l.category === 'mining').length,
    transaction: logs.filter(l => l.category === 'transaction').length,
    contract: logs.filter(l => l.category === 'contract').length,
    chain: logs.filter(l => l.category === 'chain').length,
    network: logs.filter(l => l.category === 'network').length,
    wallet: logs.filter(l => l.category === 'wallet').length
  };

  // Filter logs based on category, level, search
  const filteredLogs = logs.filter(log => {
    if (selectedCategory !== 'all' && log.category !== selectedCategory) return false;
    if (selectedLevel !== 'all' && log.level !== selectedLevel) return false;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchTitle = log.title.toLowerCase().includes(q);
      const matchDesc = log.description.toLowerCase().includes(q);
      const matchHash = log.details?.blockHash?.toLowerCase().includes(q);
      const matchTx = log.details?.txId?.toLowerCase().includes(q);
      const matchFrom = log.details?.from?.toLowerCase().includes(q);
      const matchTo = log.details?.to?.toLowerCase().includes(q);
      return matchTitle || matchDesc || matchHash || matchTx || matchFrom || matchTo;
    }

    return true;
  });

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `blockchain_activity_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const getCategoryIcon = (category: LogCategory) => {
    switch (category) {
      case 'mining':
        return <Pickaxe className="w-4 h-4 text-emerald-600" />;
      case 'transaction':
        return <ArrowRightLeft className="w-4 h-4 text-indigo-600" />;
      case 'contract':
        return <FileCode className="w-4 h-4 text-purple-600" />;
      case 'chain':
        return <RotateCcw className="w-4 h-4 text-amber-600" />;
      case 'network':
        return <Network className="w-4 h-4 text-blue-600" />;
      case 'wallet':
        return <Wallet className="w-4 h-4 text-cyan-600" />;
      default:
        return <Activity className="w-4 h-4 text-slate-600" />;
    }
  };

  const getLevelBadge = (level: LogLevel) => {
    switch (level) {
      case 'success':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Success
          </span>
        );
      case 'warning':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            Warning
          </span>
        );
      case 'error':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3 h-3 text-rose-600" />
            Error
          </span>
        );
      case 'info':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Info className="w-3 h-3 text-blue-600" />
            Info
          </span>
        );
    }
  };

  const categories: { id: LogCategory | 'all'; label: string }[] = [
    { id: 'all', label: 'All Events' },
    { id: 'mining', label: 'Mining' },
    { id: 'transaction', label: 'Transactions' },
    { id: 'contract', label: 'Smart Contracts' },
    { id: 'chain', label: 'Chain State' },
    { id: 'network', label: 'P2P Network' },
    { id: 'wallet', label: 'Wallet' }
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-slate-900 text-white shadow-xs">
            <ScrollText className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">Blockchain Activity Log</h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Live Feed
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Real-time audit log recording proof-of-work mining, mempool events, smart contract execution, and chain resets.
            </p>
          </div>
        </div>

        {/* Top Control Actions */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap">
          <button
            onClick={onSimulateEvent}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
            title="Generate a realistic live test event in the log stream"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            Simulate Event
          </button>
          <button
            onClick={handleExportJSON}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            Export JSON
          </button>
          <button
            onClick={onClearLogs}
            disabled={logs.length === 0}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 hover:border-rose-200 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Events</div>
          <div className="text-xl font-mono font-bold text-slate-900 mt-1">{logs.length}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Mining Events</div>
          <div className="text-xl font-mono font-bold text-emerald-600 mt-1">{counts.mining}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Transactions</div>
          <div className="text-xl font-mono font-bold text-indigo-600 mt-1">{counts.transaction}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Contracts & Chain</div>
          <div className="text-xl font-mono font-bold text-purple-600 mt-1">{counts.contract + counts.chain}</div>
        </div>
      </div>

      {/* Filtering & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by title, description, hash, tx address, or block..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Clear
              </button>
            )}
          </div>

          {/* Level Dropdown Filter */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-medium text-slate-600">Level:</span>
            <select
              value={selectedLevel}
              onChange={e => setSelectedLevel(e.target.value as LogLevel | 'all')}
              className="bg-slate-50 border border-slate-200 text-xs font-semibold rounded-xl px-2.5 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
            >
              <option value="all">All Levels</option>
              <option value="success">Success Only</option>
              <option value="info">Info Only</option>
              <option value="warning">Warning Only</option>
              <option value="error">Error Only</option>
            </select>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-slate-100">
          {categories.map(cat => {
            const count = counts[cat.id];
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white font-semibold shadow-2xs'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/80'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Activity Timeline Log Feed */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-3">
            <ScrollText className="w-10 h-10 mx-auto text-slate-300 stroke-[1.5]" />
            <p className="text-sm font-semibold text-slate-600">No activity events found</p>
            <p className="text-xs text-slate-400">
              {searchQuery || selectedCategory !== 'all' || selectedLevel !== 'all'
                ? 'Try clearing your active filters or search terms.'
                : 'Blockchain events will populate automatically as you mine blocks, submit transactions, or reset the chain.'}
            </p>
            {(searchQuery || selectedCategory !== 'all' || selectedLevel !== 'all') && (
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedLevel('all');
                  setSearchQuery('');
                }}
                className="mt-2 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition"
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredLogs.map(log => {
              const isExpanded = expandedLogId === log.id;
              const hasDetails = log.details && Object.keys(log.details).length > 0;

              return (
                <div
                  key={log.id}
                  className="p-4 hover:bg-slate-50/70 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-3">
                    {/* Left Icon & Event Header */}
                    <div className="flex items-start space-x-3 min-w-0 flex-1">
                      <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 mt-0.5 shrink-0">
                        {getCategoryIcon(log.category)}
                      </div>

                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {log.title}
                          </span>
                          {getLevelBadge(log.level)}
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                            {log.category}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 font-medium leading-relaxed">
                          {log.description}
                        </p>

                        {/* Inline Key Metadata Preview */}
                        {log.details && (
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[11px] font-mono text-slate-500">
                            {log.details.blockIndex !== undefined && (
                              <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-semibold border border-slate-200">
                                Block #{log.details.blockIndex}
                              </span>
                            )}
                            {log.details.blockHash && (
                              <span className="text-slate-600">
                                Hash: {truncateHash(log.details.blockHash, 6, 6)}
                              </span>
                            )}
                            {log.details.txId && (
                              <span className="text-slate-600">
                                Tx: {log.details.txId}
                              </span>
                            )}
                            {log.details.amount !== undefined && (
                              <span className="text-emerald-700 font-semibold">
                                {log.details.amount} {log.details.currency || 'BTC'}
                              </span>
                            )}
                            {log.details.nonce !== undefined && (
                              <span className="text-slate-500">
                                Nonce: {log.details.nonce}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Timestamp & Expand Control */}
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-[11px] font-mono text-slate-400">
                        {formatTimestamp(log.timestamp)}
                      </span>

                      {hasDetails && (
                        <button
                          onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                          className="flex items-center text-xs font-semibold text-slate-500 hover:text-indigo-600 transition cursor-pointer"
                        >
                          <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
                          {isExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5 ml-1 text-slate-400" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 ml-1 text-slate-400" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expanded Inspector Panel */}
                  {isExpanded && log.details && (
                    <div className="mt-3.5 pt-3.5 border-t border-slate-100 bg-slate-900 text-slate-100 rounded-xl p-3.5 text-xs font-mono space-y-2">
                      <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1">
                        Technical Payload & Metadata
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 pt-1 text-[11px]">
                        {Object.entries(log.details).map(([key, val]) => {
                          if (val === undefined || val === null) return null;
                          const valStr = typeof val === 'object' ? JSON.stringify(val) : String(val);
                          return (
                            <div key={key} className="flex flex-col bg-slate-800/60 p-2 rounded-lg border border-slate-800">
                              <span className="text-[10px] text-indigo-400 font-semibold uppercase">{key}</span>
                              <div className="flex items-center justify-between gap-2 mt-0.5">
                                <span className="text-slate-200 break-all select-all font-mono">
                                  {valStr}
                                </span>
                                {typeof val === 'string' && val.length > 10 && (
                                  <button
                                    onClick={() => handleCopy(valStr, `${log.id}_${key}`)}
                                    className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition"
                                    title="Copy value"
                                  >
                                    {copiedId === `${log.id}_${key}` ? (
                                      <Check className="w-3 h-3 text-emerald-400" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
