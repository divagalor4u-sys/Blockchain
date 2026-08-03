import React, { useState } from 'react';
import {
  Gauge,
  Cpu,
  Zap,
  Activity,
  Calculator,
  HelpCircle,
  BarChart3,
  Sliders,
  ChevronDown,
  ChevronUp,
  Info,
  Clock,
  Sparkles,
  TrendingUp,
  Layers,
  ArrowRight,
  LineChart as LineChartIcon
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from 'recharts';
import { Block } from '../types';

interface NetworkHashRateWidgetProps {
  difficulty: number;
  blockchain: Block[];
  currentMiningHps: number;
  peakHps: number;
  activeMiningBlockIndex: number | null;
  onRunBenchmark: () => void;
  isBenchmarking: boolean;
  benchmarkResult: number | null;
}

export const NetworkHashRateWidget: React.FC<NetworkHashRateWidgetProps> = ({
  difficulty,
  blockchain,
  currentMiningHps,
  peakHps,
  activeMiningBlockIndex,
  onRunBenchmark,
  isBenchmarking,
  benchmarkResult
}) => {
  const [showFormula, setShowFormula] = useState<boolean>(false);
  const [targetBlockTimeSec, setTargetBlockTimeSec] = useState<number>(1); // Default target 1s for simulation
  const [customDiff, setCustomDiff] = useState<number>(difficulty);

  // Filter mined blocks with solveTimeMs or default estimates
  const minedBlocks = blockchain.filter(b => b.isMined);

  // Compute total expected hashes for a given difficulty D = 16^D
  const getExpectedHashesForDifficulty = (d: number): number => {
    return Math.pow(16, d);
  };

  const expectedHashesCurrent = getExpectedHashesForDifficulty(difficulty);

  // Calculate average solve time from mined blocks
  const solveTimesMs = minedBlocks.map(b => b.solveTimeMs || (b.nonce > 0 ? (b.nonce / Math.max(peakHps || 1000, 100)) * 1000 : 100));
  const avgSolveTimeMs = solveTimesMs.length > 0
    ? solveTimesMs.reduce((acc, val) => acc + val, 0) / solveTimesMs.length
    : 150;

  const lastBlock = minedBlocks[minedBlocks.length - 1];
  const lastBlockSolveTimeMs = lastBlock?.solveTimeMs || 150;

  // Network Hash Rate based on expected hashes (16^D) divided by avg solve time in seconds
  const avgSolveTimeSec = Math.max(avgSolveTimeMs / 1000, 0.0001);
  const calculatedNetworkHashRate = Math.round(expectedHashesCurrent / avgSolveTimeSec);

  // Last block network hash rate
  const lastBlockSolveTimeSec = Math.max(lastBlockSolveTimeMs / 1000, 0.0001);
  const lastBlockNetworkHashRate = Math.round(expectedHashesCurrent / lastBlockSolveTimeSec);

  // Measured local CPU hash rate (from active mining, benchmark, or peak)
  const localCpuHashRate = currentMiningHps > 0
    ? currentMiningHps
    : (benchmarkResult || peakHps || 1500);

  // Required Hash Rate for target block time in calculator
  const calcExpectedHashes = getExpectedHashesForDifficulty(customDiff);
  const calcRequiredHashRate = Math.round(calcExpectedHashes / Math.max(targetBlockTimeSec, 0.01));

  // Estimate time to mine at current local CPU speed
  const estimatedSecondsToMineAtLocalHps = localCpuHashRate > 0
    ? (expectedHashesCurrent / localCpuHashRate).toFixed(2)
    : 'N/A';

  const formatHashRate = (hps: number): string => {
    if (isNaN(hps) || hps <= 0) return '0 H/s';
    if (hps >= 1_000_000_000) return `${(hps / 1_000_000_000).toFixed(2)} GH/s`;
    if (hps >= 1_000_000) return `${(hps / 1_000_000).toFixed(2)} MH/s`;
    if (hps >= 1_000) return `${(hps / 1_000).toFixed(1)} KH/s`;
    return `${hps.toLocaleString()} H/s`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5 relative overflow-hidden">
      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start sm:items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-slate-900 text-white shadow-xs">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">Network Hash Rate Monitor</h3>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Activity className="w-3 h-3 text-indigo-600 animate-pulse" />
                Proof-of-Work Engine
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Calculates estimated total network computing power based on solve time and target difficulty (<span className="font-mono font-semibold">16^D / Δt</span>).
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFormula(!showFormula)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Calculator className="w-3.5 h-3.5 text-indigo-600" />
            <span>{showFormula ? 'Hide Formula' : 'Formula Explainer'}</span>
            {showFormula ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onRunBenchmark}
            disabled={activeMiningBlockIndex !== null || isBenchmarking}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{isBenchmarking ? 'Benchmarking...' : 'Test CPU Speed'}</span>
          </button>
        </div>
      </div>

      {/* Primary Hash Rate Display Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Estimated Network Hash Rate Card */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-4 rounded-xl shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 p-3 opacity-10">
            <Zap className="w-20 h-20 text-indigo-400" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-indigo-200 uppercase tracking-wider flex items-center justify-between">
              <span>Estimated Network Hash Rate</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </div>
            <div className="text-2xl font-mono font-extrabold text-white mt-1">
              {formatHashRate(calculatedNetworkHashRate)}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-indigo-900/60 text-[11px] text-indigo-300 font-mono flex items-center justify-between">
            <span>Formula: 16^{difficulty} / {avgSolveTimeSec.toFixed(3)}s</span>
            <span className="text-emerald-400 font-bold">Active</span>
          </div>
        </div>

        {/* Avg Solve Time Card */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl shadow-2xs flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Avg Block Solve Time</span>
            </div>
            <div className="text-2xl font-mono font-bold text-slate-900 mt-1">
              {avgSolveTimeMs < 1000 ? `${Math.round(avgSolveTimeMs)} ms` : `${(avgSolveTimeMs / 1000).toFixed(2)} s`}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-200 text-[11px] text-slate-500 font-mono flex items-center justify-between">
            <span>Last Block: {lastBlockSolveTimeMs < 1000 ? `${Math.round(lastBlockSolveTimeMs)}ms` : `${(lastBlockSolveTimeMs / 1000).toFixed(2)}s`}</span>
            <span className="text-indigo-600 font-semibold">{minedBlocks.length} Blocks Mined</span>
          </div>
        </div>

        {/* Target Difficulty & Trials Card */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl shadow-2xs flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-slate-400" />
              <span>Target Difficulty</span>
            </div>
            <div className="text-2xl font-mono font-bold text-amber-600 mt-1 flex items-baseline gap-2">
              <span>{difficulty} Zeros</span>
              <span className="text-xs text-slate-500 font-sans font-normal">("{'0'.repeat(difficulty)}")</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-200 text-[11px] text-slate-500 font-mono flex items-center justify-between">
            <span>Expected Trials:</span>
            <span className="font-bold text-slate-800">{expectedHashesCurrent.toLocaleString()} hashes</span>
          </div>
        </div>

        {/* Local CPU Hash Rate & Share Card */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl shadow-2xs flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-slate-400" />
              <span>Local CPU Hash Engine</span>
            </div>
            <div className="text-2xl font-mono font-bold text-emerald-600 mt-1">
              {formatHashRate(localCpuHashRate)}
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-200 text-[11px] text-slate-500 font-mono flex items-center justify-between">
            <span>Est. Solve Time:</span>
            <span className="font-bold text-emerald-700">{estimatedSecondsToMineAtLocalHps}s</span>
          </div>
        </div>
      </div>

      {/* Real-time Recharts Line Chart: Hash Rate Progression Over Last 10 Mined Blocks */}
      {(() => {
        const last10MinedBlocks = minedBlocks.slice(-10);
        const chartData = last10MinedBlocks.map(b => {
          const timeSec = Math.max((b.solveTimeMs || 150) / 1000, 0.0001);
          const expHashes = getExpectedHashesForDifficulty(b.difficulty);
          const impliedHps = Math.round(expHashes / timeSec);

          return {
            blockLabel: `#${b.index}`,
            blockIndex: b.index,
            hashRate: impliedHps,
            hashRateFormatted: formatHashRate(impliedHps),
            solveTimeMs: Math.round(b.solveTimeMs || 150),
            difficulty: b.difficulty,
            nonce: b.nonce
          };
        });

        const CustomTooltip = ({ active, payload }: any) => {
          if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
              <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs font-mono space-y-1 z-50">
                <div className="flex items-center justify-between border-b border-slate-800 pb-1 mb-1 font-bold text-indigo-300">
                  <span>Block {data.blockLabel}</span>
                  <span className="text-[10px] text-amber-400 font-normal">{data.difficulty} Zeros</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400">Hash Rate:</span>
                  <span className="text-emerald-400 font-bold">{data.hashRateFormatted}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-400">Solve Time:</span>
                  <span className="text-white">{data.solveTimeMs < 1000 ? `${data.solveTimeMs}ms` : `${(data.solveTimeMs / 1000).toFixed(2)}s`}</span>
                </div>
                <div className="flex justify-between gap-4 text-[10px] text-slate-500 pt-0.5 border-t border-slate-800">
                  <span>Nonce:</span>
                  <span>#{data.nonce.toLocaleString()}</span>
                </div>
              </div>
            );
          }
          return null;
        };

        return (
          <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
              <div className="flex items-center space-x-2">
                <LineChartIcon className="w-4 h-4 text-indigo-600" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Real-time Hash Rate Progression (Last 10 Mined Blocks)
                </h4>
              </div>
              <div className="flex items-center space-x-3 text-[11px] font-mono text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" />
                  Implied H/s
                </span>
                <span>({last10MinedBlocks.length} Blocks Tracked)</span>
              </div>
            </div>

            <div className="h-48 w-full pt-2">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="blockLabel"
                      tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'monospace' }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                      tickFormatter={(val) => formatHashRate(val)}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="hashRate"
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#ffffff' }}
                      activeDot={{ r: 7, fill: '#4f46e5', stroke: '#c7d2fe', strokeWidth: 3 }}
                      isAnimationActive={true}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400 font-mono">
                  No mined blocks available yet. Mine blocks to view hash rate progression.
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Formula Explainer Panel */}
      {showFormula && (
        <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-4 text-xs space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center space-x-2 font-bold text-indigo-900 text-sm">
            <HelpCircle className="w-4 h-4 text-indigo-600" />
            <span>How Proof-of-Work Network Hash Rate is Calculated</span>
          </div>
          <p className="text-slate-600 leading-relaxed font-medium">
            In Proof-of-Work blockchains like Bitcoin, the total network hash rate cannot be directly measured by a central server. Instead, it is cryptographically inferred from two known parameters:
          </p>

          <div className="bg-white border border-indigo-100 rounded-lg p-3 font-mono text-slate-800 space-y-1.5">
            <div className="text-indigo-700 font-bold">Formula:</div>
            <div className="text-sm font-bold text-slate-900">
              Network Hash Rate (H/s) = 16<sup>Difficulty</sup> / Solve Time (seconds)
            </div>
            <div className="text-[11px] text-slate-500 pt-1">
              Where <span className="font-bold text-slate-700">16<sup>Difficulty</sup></span> represents the expected statistical number of SHA-256 attempts required to produce a hash with <span className="font-bold text-slate-700">{difficulty}</span> leading hex zero(s).
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700 font-mono text-[11px]">
            <div className="bg-white/80 p-2.5 rounded-lg border border-indigo-100">
              <span className="text-indigo-600 font-bold block">Current App Calculation:</span>
              <span>16<sup>{difficulty}</sup> = {expectedHashesCurrent.toLocaleString()} hashes</span>
              <br />
              <span>Solve Time = {avgSolveTimeSec.toFixed(3)}s</span>
              <br />
              <span className="text-slate-900 font-bold">
                Rate = {expectedHashesCurrent.toLocaleString()} / {avgSolveTimeSec.toFixed(3)}s = {calculatedNetworkHashRate.toLocaleString()} H/s
              </span>
            </div>

            <div className="bg-white/80 p-2.5 rounded-lg border border-indigo-100">
              <span className="text-indigo-600 font-bold block">Why this matters:</span>
              <span>• Higher difficulty requires exponentially more hashes per block.</span>
              <span>• If block solve time decreases, the implied network hash rate has increased.</span>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Difficulty & Target Block Time Simulator */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
          <div className="flex items-center space-x-2">
            <Calculator className="w-4 h-4 text-indigo-600" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Interactive Network Hash Rate Calculator
            </h4>
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            Simulate required network hash rate for different block targets
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Difficulty Preset Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 flex justify-between">
              <span>Simulated Difficulty Target:</span>
              <span className="font-mono font-bold text-indigo-600">
                {customDiff} Zeros (16^{customDiff} = {calcExpectedHashes.toLocaleString()} hashes)
              </span>
            </label>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[1, 2, 3, 4, 5, 6].map(d => (
                <button
                  key={d}
                  onClick={() => setCustomDiff(d)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                    customDiff === d
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200'
                  }`}
                >
                  {d} {d === 1 ? 'Zero' : 'Zeros'}
                </button>
              ))}
            </div>
          </div>

          {/* Target Block Time Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-700">
              <span>Target Block Time Target (Δt):</span>
              <span className="font-mono font-bold text-amber-700">{targetBlockTimeSec} second(s)</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="60"
              step="0.5"
              value={targetBlockTimeSec}
              onChange={e => setTargetBlockTimeSec(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>0.1s (Ultra Fast)</span>
              <span>10s (Ethereum-style)</span>
              <span>60s (Bitcoin Testnet)</span>
            </div>
          </div>
        </div>

        {/* Calculated Output Banner */}
        <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-xs">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <span className="text-slate-500">Required Network Hash Rate to achieve {targetBlockTimeSec}s block time:</span>
              <span className="font-bold text-slate-900 block text-sm sm:inline sm:ml-2">
                {formatHashRate(calcRequiredHashRate)}
              </span>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
            {calcRequiredHashRate > localCpuHashRate ? (
              <span className="text-amber-700 font-semibold">
                Requires {Math.ceil(calcRequiredHashRate / Math.max(localCpuHashRate, 1))}x local CPU miners
              </span>
            ) : (
              <span className="text-emerald-700 font-semibold">
                Current local CPU could mine this solo!
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Mined Blocks Performance History Mini-Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            Mined Block Solve Performance History
          </span>
          <span className="font-mono text-slate-500 text-[11px]">
            {minedBlocks.length} Block(s)
          </span>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden bg-white text-xs font-mono">
          <div className="grid grid-cols-5 bg-slate-100/80 p-2.5 font-bold text-slate-600 text-[11px] border-b border-slate-200">
            <span>Block</span>
            <span>Difficulty</span>
            <span>Nonce</span>
            <span>Solve Time</span>
            <span>Implied H/s</span>
          </div>

          <div className="divide-y divide-slate-100 max-h-36 overflow-y-auto">
            {minedBlocks.map(b => {
              const timeSec = Math.max((b.solveTimeMs || 150) / 1000, 0.0001);
              const expHashes = getExpectedHashesForDifficulty(b.difficulty);
              const impliedHps = Math.round(expHashes / timeSec);

              return (
                <div key={b.index} className="grid grid-cols-5 p-2.5 hover:bg-slate-50 transition text-slate-700">
                  <span className="font-bold text-indigo-600">#{b.index}</span>
                  <span>{b.difficulty} Zeros</span>
                  <span className="text-slate-500">#{b.nonce.toLocaleString()}</span>
                  <span className="text-amber-700 font-semibold">
                    {b.solveTimeMs ? `${Math.round(b.solveTimeMs)}ms` : '< 150ms'}
                  </span>
                  <span className="font-bold text-emerald-700">
                    {formatHashRate(impliedHps)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
