import React, { useState } from 'react';
import {
  Network,
  Server,
  Radio,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  GitBranch,
  ArrowRight,
  Database,
  Flame,
  ShieldCheck,
  Pickaxe,
  Sparkles,
  Cpu,
  Zap,
  Activity,
  Globe,
  Wifi,
  Award,
  Info,
  Share2
} from 'lucide-react';
import { NetworkNode, Block, LogCategory, LogLevel } from '../types';
import { calculateBlockHash, calculateMerkleRoot, truncateHash } from '../utils/crypto';

interface P2PNetworkProps {
  nodes: NetworkNode[];
  setNodes: React.Dispatch<React.SetStateAction<NetworkNode[]>>;
  mainChain: Block[];
  onAddLog?: (
    category: LogCategory,
    level: LogLevel,
    title: string,
    description: string,
    details?: Record<string, any>
  ) => void;
}

// 2D Coordinates for nodes in the P2P Topology Map (viewBox 0 0 800 360)
const NODE_TOPOLOGY_POSITIONS: Record<string, { x: number; y: number; region: string; latency: string }> = {
  node_alpha: { x: 180, y: 90, region: 'US East', latency: '24 ms' },
  node_beta: { x: 620, y: 90, region: 'EU West', latency: '18 ms' },
  node_gamma: { x: 700, y: 270, region: 'Asia Pacific', latency: '85 ms' },
  node_delta: { x: 400, y: 320, region: 'SA South', latency: '65 ms' },
  node_epsilon: { x: 100, y: 270, region: 'EU Central', latency: '32 ms' }
};

// Peer Connection Links between nodes
const P2P_LINKS = [
  { from: 'node_alpha', to: 'node_beta', latency: '38 ms' },
  { from: 'node_beta', to: 'node_gamma', latency: '85 ms' },
  { from: 'node_gamma', to: 'node_delta', latency: '110 ms' },
  { from: 'node_delta', to: 'node_epsilon', latency: '65 ms' },
  { from: 'node_epsilon', to: 'node_alpha', latency: '24 ms' },
  { from: 'node_alpha', to: 'node_delta', latency: '72 ms' },
  { from: 'node_beta', to: 'node_epsilon', latency: '18 ms' },
  { from: 'node_beta', to: 'node_delta', latency: '95 ms' }
];

export const P2PNetwork: React.FC<P2PNetworkProps> = ({ nodes, setNodes, mainChain, onAddLog }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('node_alpha');
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);
  const [animatingMinerId, setAnimatingMinerId] = useState<string | null>(null);
  const [broadcastLog, setBroadcastLog] = useState<string[]>([
    `[${new Date().toLocaleTimeString()}] P2P Mesh Network online. 5 peers interconnected across 8 active links.`
  ]);

  const selectedNode = nodes.find(n => n.id === selectedNodeId) || nodes[0];

  // Identify the most recent block and its miner node
  const latestMinedBlock = mainChain && mainChain.length > 0 ? mainChain[mainChain.length - 1] : null;
  const latestMinerNodeId = latestMinedBlock?.minedBy || 'node_beta';
  const latestMinerNode = nodes.find(n => n.id === latestMinerNodeId) || nodes.find(n => n.role === 'Miner') || nodes[1];

  // Tamper with a specific node's local blockchain copy
  const handleTamperNodeChain = (nodeId: string) => {
    setNodes(prev =>
      prev.map(n => {
        if (n.id !== nodeId) return n;
        const tamperedChain = [...n.chain];
        if (tamperedChain.length > 1) {
          tamperedChain[1] = {
            ...tamperedChain[1],
            data: tamperedChain[1].data + ' [UNAUTHORIZED NODE FORK DATA]'
          };
          // Recalculate hash to make it invalid for difficulty
          tamperedChain[1].hash = calculateBlockHash(
            tamperedChain[1].index,
            tamperedChain[1].previousHash,
            tamperedChain[1].timestamp,
            tamperedChain[1].data,
            tamperedChain[1].nonce,
            tamperedChain[1].merkleRoot
          );
        }
        return {
          ...n,
          chain: tamperedChain,
          status: 'forked'
        };
      })
    );

    const logMsg = `[${new Date().toLocaleTimeString()}] Malicious payload injected into ${nodeId}. Status changed to FORKED.`;
    setBroadcastLog(prev => [logMsg, ...prev]);

    if (onAddLog) {
      onAddLog('network', 'error', `P2P Node Fork: ${nodeId}`, `Unauthorized block payload injected into local copy of ${nodeId}.`, { nodeId });
    }
  };

  // Run Consensus Mechanism (51% Majority Rules)
  const handleRunConsensus = () => {
    setIsBroadcasting(true);
    setBroadcastLog(prev => [
      `[${new Date().toLocaleTimeString()}] Initiating Network Consensus Protocol across ${nodes.length} peers...`,
      ...prev
    ]);

    setTimeout(() => {
      const canonicalChain = [...mainChain];

      setNodes(prev =>
        prev.map(node => ({
          ...node,
          chain: [...canonicalChain],
          status: 'synced',
          isSyncing: false
        }))
      );

      setIsBroadcasting(false);
      setBroadcastLog(prev => [
        `[${new Date().toLocaleTimeString()}] Consensus Achieved! All nodes synchronized to canonical valid chain height #${canonicalChain.length}.`,
        ...prev
      ]);

      if (onAddLog) {
        onAddLog('network', 'success', 'Network Consensus Achieved', `All ${nodes.length} P2P nodes synchronized to canonical block height #${canonicalChain.length}.`);
      }
    }, 1200);
  };

  // Simulate a block mining event from a specific node
  const handleSimulateMineFromNode = (minerNodeId: string) => {
    const minerNode = nodes.find(n => n.id === minerNodeId);
    if (!minerNode) return;

    setAnimatingMinerId(minerNodeId);
    setIsBroadcasting(true);

    const nextIndex = mainChain.length;
    const prevHash = mainChain.length > 0 ? mainChain[mainChain.length - 1].hash : '0000000000000000000000000000000000000000000000000000000000000000';
    const timestamp = Date.now();
    const data = `Block #${nextIndex} mined by ${minerNode.name} via P2P Proof-of-Work engine`;
    const difficulty = 2; // "00"
    const merkleRoot = calculateMerkleRoot([]);

    // Solve PoW
    let nonce = 0;
    let hash = '';
    const startTime = performance.now();
    while (true) {
      hash = calculateBlockHash(nextIndex, prevHash, timestamp, data, nonce, merkleRoot);
      if (hash.startsWith('00')) break;
      nonce++;
    }
    const solveTimeMs = performance.now() - startTime;

    const newBlock: Block = {
      index: nextIndex,
      timestamp,
      transactions: [],
      data,
      previousHash: prevHash,
      hash,
      nonce,
      difficulty,
      merkleRoot,
      isMined: true,
      isValid: true,
      solveTimeMs,
      minedBy: minerNodeId
    };

    setBroadcastLog(prev => [
      `[${new Date().toLocaleTimeString()}] ⛏️ ${minerNode.name} solved Proof-of-Work for Block #${nextIndex}! Nonce: #${nonce}. Solved in ${Math.round(solveTimeMs)}ms.`,
      `[${new Date().toLocaleTimeString()}] 📡 Broadcasting Block #${nextIndex} (${truncateHash(hash, 6, 6)}) to 8 P2P peer links...`,
      ...prev
    ]);

    // Propagate block to nodes after broadcast delay
    setTimeout(() => {
      const updatedChain = [...mainChain, newBlock];
      setNodes(prev =>
        prev.map(n => ({
          ...n,
          chain: n.status === 'forked' ? n.chain : [...updatedChain],
          status: n.status === 'forked' ? 'forked' : 'synced'
        }))
      );

      setIsBroadcasting(false);
      setAnimatingMinerId(null);

      setBroadcastLog(prev => [
        `[${new Date().toLocaleTimeString()}] ✅ Block #${nextIndex} propagation complete! ${minerNode.name} confirmed as Latest Block Miner.`,
        ...prev
      ]);

      if (onAddLog) {
        onAddLog(
          'mining',
          'success',
          `Block #${nextIndex} Mined by ${minerNode.name}`,
          `P2P gossip protocol propagated new block across connected peers.`,
          { blockIndex: nextIndex, minedBy: minerNodeId, timeMs: solveTimeMs }
        );
      }
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Network Header Banner & Status Summary */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-xl bg-slate-900 text-amber-400 border border-slate-800 shadow-sm">
              <Network className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Peer-to-Peer Consensus Network</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase">
                  P2P Mesh Online
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Distributed peers maintain independent copies of the ledger. Consensus algorithms resolve forks and propagate mined blocks via gossip protocols.
              </p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <button
              onClick={handleRunConsensus}
              disabled={isBroadcasting}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-xs flex items-center space-x-2 transition active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Radio className={`w-4 h-4 ${isBroadcasting ? 'animate-ping text-amber-400' : ''}`} />
              <span>{isBroadcasting ? 'Broadcasting Consensus...' : 'Execute Consensus Sync'}</span>
            </button>
          </div>
        </div>

        {/* Live Network Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 text-xs font-mono">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-[10px] text-slate-500 block font-bold font-sans uppercase">Interconnected Peers</span>
            <span className="text-base font-bold text-slate-900 block mt-0.5">
              {nodes.length} Nodes (8 Links)
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-[10px] text-slate-500 block font-bold font-sans uppercase">Current Block Height</span>
            <span className="text-base font-bold text-indigo-600 block mt-0.5">
              #{mainChain.length} Blocks
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-[10px] text-slate-500 block font-bold font-sans uppercase">Network Status</span>
            <span className={`text-base font-bold block mt-0.5 ${nodes.some(n => n.status === 'forked') ? 'text-rose-600' : 'text-emerald-600'}`}>
              {nodes.some(n => n.status === 'forked') ? 'FORK DETECTED' : '100% HEALTHY'}
            </span>
          </div>

          {/* Highlighted Latest Block Miner Widget in Metrics */}
          <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-300 shadow-2xs">
            <span className="text-[10px] text-amber-800 block font-bold font-sans uppercase flex items-center gap-1">
              <Award className="w-3 h-3 text-amber-600" />
              Latest Block Miner
            </span>
            <span className="text-sm font-bold text-amber-900 block mt-0.5 truncate">
              {latestMinerNode.name}
            </span>
          </div>
        </div>
      </div>

      {/* Visual Interactive Node Topology Graph (P2P Mesh Network) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl text-white space-y-4 relative overflow-hidden">
        {/* Topology Graph Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                P2P Network Topology & Gossip Protocol Mesh
              </h3>
              <p className="text-[11px] text-slate-400 font-medium">
                Live interactive visual representation of connected nodes. Highlighted node represents the most recent block miner.
              </p>
            </div>
          </div>

          {/* Legend Badges */}
          <div className="flex items-center space-x-3 text-[11px] font-mono text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-amber-300/50 animate-pulse" />
              Latest Block Miner
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              Synced Peer
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              Forked Node
            </span>
          </div>
        </div>

        {/* SVG Topology Network Canvas Viewport */}
        <div className="relative w-full h-[380px] bg-slate-950/80 rounded-xl border border-slate-800/80 overflow-hidden flex items-center justify-center p-2">
          {/* Subtle Grid Background pattern */}
          <div
            className="absolute inset-0 opacity-15"
            style={{
              backgroundImage: `radial-gradient(#818cf8 1px, transparent 1px)`,
              backgroundSize: '24px 24px'
            }}
          />

          {/* SVG Overlay for Connection Lines and Packet Animations */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid meet">
            <defs>
              {/* Glowing gradients for active block propagation */}
              <linearGradient id="linkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
              </linearGradient>

              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Render Peer-to-Peer SVG Links */}
            {P2P_LINKS.map((link, idx) => {
              const fromPos = NODE_TOPOLOGY_POSITIONS[link.from];
              const toPos = NODE_TOPOLOGY_POSITIONS[link.to];
              if (!fromPos || !toPos) return null;

              const isConnectedToMiner = link.from === latestMinerNodeId || link.to === latestMinerNodeId;

              return (
                <g key={idx}>
                  {/* Outer glow link line if connected to latest miner or broadcasting */}
                  {(isConnectedToMiner || isBroadcasting) && (
                    <line
                      x1={fromPos.x}
                      y1={fromPos.y}
                      x2={toPos.x}
                      y2={toPos.y}
                      stroke="url(#linkGradient)"
                      strokeWidth="3"
                      strokeOpacity="0.6"
                      filter="url(#glow)"
                    />
                  )}

                  {/* Base connection line */}
                  <line
                    x1={fromPos.x}
                    y1={fromPos.y}
                    x2={toPos.x}
                    y2={toPos.y}
                    stroke={isConnectedToMiner ? '#f59e0b' : '#334155'}
                    strokeWidth={isConnectedToMiner ? '2' : '1.5'}
                    strokeDasharray={isBroadcasting ? '6 6' : 'none'}
                    className={isBroadcasting ? 'animate-pulse' : ''}
                  />

                  {/* Animated Traveling Packet Dots */}
                  {(isBroadcasting || isConnectedToMiner) && (
                    <circle r="3" fill="#fbbf24">
                      <animateMotion
                        path={`M ${fromPos.x} ${fromPos.y} L ${toPos.x} ${toPos.y}`}
                        dur={`${2 + (idx % 3)}s`}
                        repeatCount="indefinite"
                      />
                    </circle>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Render Nodes as Interactive Nodes inside SVG Viewport */}
          <div className="absolute inset-0 w-full h-full pointer-events-none">
            {nodes.map(node => {
              const pos = NODE_TOPOLOGY_POSITIONS[node.id] || { x: 400, y: 180, region: 'Global', latency: '20 ms' };
              const isMiner = node.id === latestMinerNodeId;
              const isSelected = node.id === selectedNodeId;
              const isForked = node.status === 'forked';
              const isAnimatingThis = animatingMinerId === node.id;

              // Convert viewBox 800x360 coordinates to percentage position
              const leftPercent = (pos.x / 800) * 100;
              const topPercent = (pos.y / 360) * 100;

              return (
                <div
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-pointer group z-10 transition-transform hover:scale-105"
                >
                  {/* Ambient Pulsating Radar Ring for Latest Miner */}
                  {isMiner && (
                    <>
                      <div className="absolute -inset-4 rounded-full bg-amber-500/20 animate-ping pointer-events-none" />
                      <div className="absolute -inset-2 rounded-2xl border-2 border-amber-400/60 animate-pulse pointer-events-none" />
                    </>
                  )}

                  {/* Floating Badge for Most Recent Miner Node */}
                  {isMiner && (
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-slate-950 font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-lg border border-amber-200 flex items-center gap-1.5 z-20 animate-bounce">
                      <Sparkles className="w-3 h-3 text-slate-950 fill-slate-950" />
                      <span>LATEST BLOCK MINER</span>
                    </div>
                  )}

                  {/* Node Main Container Card */}
                  <div
                    className={`px-3 py-2 rounded-xl border font-mono transition-all shadow-md flex items-center space-x-2.5 ${
                      isMiner
                        ? 'bg-slate-900 border-amber-400 ring-2 ring-amber-400/80 shadow-amber-500/20'
                        : isSelected
                        ? 'bg-indigo-950/90 border-indigo-400 ring-2 ring-indigo-400/60'
                        : isForked
                        ? 'bg-rose-950/80 border-rose-500 text-rose-200'
                        : 'bg-slate-900/90 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {/* Node Icon */}
                    <div
                      className={`p-1.5 rounded-lg border ${
                        isMiner
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : isForked
                          ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                          : 'bg-slate-800 text-indigo-400 border-slate-700'
                      }`}
                    >
                      {isMiner ? (
                        <Pickaxe className="w-4 h-4 text-slate-950 animate-bounce" />
                      ) : (
                        <Server className="w-4 h-4" />
                      )}
                    </div>

                    {/* Node Info */}
                    <div className="text-left text-xs">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <span>{node.name.split(' ')[0]} {node.name.split(' ')[1]}</span>
                        {isMiner && <CrownIcon className="w-3 h-3 text-amber-400" />}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-2">
                        <span className={isMiner ? 'text-amber-300 font-semibold' : 'text-slate-400'}>
                          {node.role}
                        </span>
                        <span>•</span>
                        <span className="text-indigo-300">Height: #{node.chain.length}</span>
                      </div>
                    </div>
                  </div>

                  {/* Sub-label for Latest Block Info */}
                  {isMiner && latestMinedBlock && (
                    <div className="mt-1 text-[9px] font-mono text-amber-300 bg-slate-900/90 border border-amber-500/40 px-2 py-0.5 rounded-md shadow-xs text-center whitespace-nowrap">
                      Block #{latestMinedBlock.index} ({latestMinedBlock.solveTimeMs ? `${Math.round(latestMinedBlock.solveTimeMs)}ms` : '140ms'})
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Distributed Nodes Grid (Detailed Cards with Miner Actions) */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {nodes.map(node => {
          const isSelected = node.id === selectedNodeId;
          const isForked = node.status === 'forked';
          const isLatestMiner = node.id === latestMinerNodeId;

          return (
            <div
              key={node.id}
              onClick={() => setSelectedNodeId(node.id)}
              className={`bg-white border rounded-2xl p-4 transition-all cursor-pointer shadow-sm space-y-3 relative overflow-hidden ${
                isLatestMiner
                  ? 'border-amber-400 ring-2 ring-amber-300/80 bg-amber-50/20'
                  : isSelected
                  ? 'border-indigo-600 ring-2 ring-indigo-100'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Highlight Badge for Latest Miner */}
              {isLatestMiner && (
                <div className="bg-amber-500 text-slate-950 text-[10px] font-bold px-2.5 py-0.5 rounded-b-lg absolute top-0 left-1/2 -translate-x-1/2 shadow-xs flex items-center gap-1">
                  <Pickaxe className="w-3 h-3 text-slate-950" />
                  <span>Latest Miner</span>
                </div>
              )}

              {/* Status Header */}
              <div className={`flex items-center justify-between border-b pb-2 ${isLatestMiner ? 'pt-3 border-amber-200' : 'border-slate-100'}`}>
                <div className="flex items-center space-x-1.5 truncate">
                  <Server className={`w-3.5 h-3.5 shrink-0 ${isLatestMiner ? 'text-amber-600' : 'text-indigo-600'}`} />
                  <span className="font-bold text-xs text-slate-900 truncate">{node.name}</span>
                </div>
                <span
                  className={`text-[9px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                    isForked
                      ? 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse'
                      : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                  }`}
                >
                  {isForked ? 'FORK' : 'SYNCED'}
                </span>
              </div>

              {/* Node Details */}
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-slate-500">
                  <span className="font-sans font-medium">Role:</span>
                  <span className="font-semibold text-slate-800">{node.role}</span>
                </div>

                <div className="flex justify-between text-slate-500">
                  <span className="font-sans font-medium">Height:</span>
                  <span className="text-indigo-600 font-bold">{node.chain.length} Blocks</span>
                </div>

                <div className="flex justify-between text-slate-500">
                  <span className="font-sans font-medium">Tip Hash:</span>
                  <span className="text-slate-700">
                    {truncateHash(node.chain[node.chain.length - 1]?.hash || '', 4, 4)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-1.5">
                {node.role === 'Miner' && (
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      handleSimulateMineFromNode(node.id);
                    }}
                    disabled={isBroadcasting}
                    className="w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-[10px] flex items-center justify-center space-x-1 transition shadow-2xs disabled:opacity-50 cursor-pointer"
                  >
                    <Pickaxe className="w-3 h-3 text-slate-950" />
                    <span>Mine Block from Node</span>
                  </button>
                )}

                <button
                  onClick={e => {
                    e.stopPropagation();
                    handleTamperNodeChain(node.id);
                  }}
                  className="w-full py-1 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-200 hover:border-rose-200 text-[10px] font-semibold flex items-center justify-center space-x-1 transition cursor-pointer"
                >
                  <Flame className="w-3 h-3 text-rose-500" />
                  <span>Tamper Local Copy</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Node Chain View & Consensus Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Node Blockchain Details */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center space-x-2">
              <Database className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Local Ledger Copy: <span className="text-indigo-600">{selectedNode.name}</span>
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-mono font-medium">
              Role: {selectedNode.role}
            </span>
          </div>

          <div className="space-y-3">
            {selectedNode.chain.map((blk, idx) => (
              <div
                key={idx}
                className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs gap-2 font-mono shadow-2xs"
              >
                <div className="flex items-center space-x-3">
                  <span className="font-bold text-slate-900 bg-white border border-slate-200 px-2 py-1 rounded">
                    #{blk.index}
                  </span>
                  <div>
                    <div className="text-slate-800 font-semibold truncate max-w-[200px]">{blk.data}</div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-2">
                      <span>Prev: {truncateHash(blk.previousHash, 6, 6)}</span>
                      {blk.minedBy && (
                        <span className="text-amber-700 font-sans font-semibold">
                          Mined by: {nodes.find(n => n.id === blk.minedBy)?.name || blk.minedBy}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-emerald-700 font-bold truncate max-w-[180px]">
                    {truncateHash(blk.hash, 8, 8)}
                  </div>
                  <div className="text-[10px] text-slate-500 font-sans">
                    Nonce: #{blk.nonce} {blk.solveTimeMs ? `(${Math.round(blk.solveTimeMs)}ms)` : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Network Consensus Event Log */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3 flex flex-col">
          <div className="flex items-center space-x-2 border-b border-slate-200 pb-3">
            <GitBranch className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">P2P Network Consensus Log</h3>
          </div>

          <div className="flex-1 bg-slate-50 p-3 rounded-xl border border-slate-200 font-mono text-[11px] text-slate-800 space-y-2 overflow-y-auto max-h-80 shadow-2xs">
            {broadcastLog.length === 0 ? (
              <p className="text-slate-400 text-center py-6 italic font-sans font-medium">
                No network consensus events recorded yet. Click 'Execute Consensus Sync' or 'Mine Block from Node' above.
              </p>
            ) : (
              broadcastLog.map((log, i) => (
                <div key={i} className="text-slate-600 border-b border-slate-200 pb-1.5 leading-relaxed">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Crown SVG icon component helper
function CrownIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.3 8.87a.5.5 0 0 0 .416.278l6.14.536a.5.5 0 0 1 .285.88l-4.64 4.095a.5.5 0 0 0-.154.475l1.35 6.002a.5.5 0 0 1-.745.542L12.5 18.5a.5.5 0 0 0-.482 0l-5.452 3.178a.5.5 0 0 1-.745-.542l1.35-6.002a.5.5 0 0 0-.154-.475L2.378 10.564a.5.5 0 0 1 .285-.88l6.14-.536a.5.5 0 0 0 .416-.278z" />
    </svg>
  );
}
