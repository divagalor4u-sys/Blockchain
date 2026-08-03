import React, { useState } from 'react';
import {
  FileCode,
  Play,
  Terminal,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Layers,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { SmartContract } from '../types';
import { truncateHash, formatTimestamp } from '../utils/crypto';

interface SmartContractSandboxProps {
  contracts: SmartContract[];
  setContracts: React.Dispatch<React.SetStateAction<SmartContract[]>>;
  onContractTxCreated: (actionName: string, details: string) => void;
}

export const SmartContractSandbox: React.FC<SmartContractSandboxProps> = ({
  contracts,
  setContracts,
  onContractTxCreated
}) => {
  const [activeContractId, setActiveContractId] = useState<string>(contracts[0]?.id || '');
  const activeContract = contracts.find(c => c.id === activeContractId) || contracts[0];

  const [stakeInput, setStakeInput] = useState<number>(10);

  // Trigger Escrow Release
  const handleReleaseEscrow = () => {
    setContracts(prev =>
      prev.map(c => {
        if (c.id !== activeContract.id) return c;
        const newHistoryItem = {
          timestamp: Date.now(),
          action: 'Release Funds Called',
          params: { releasedTo: c.state.seller, amount: c.state.amount },
          txHash: `0x${Math.random().toString(16).substring(2, 14)}`
        };

        return {
          ...c,
          state: {
            ...c.state,
            isApprovedByBuyer: true,
            isApprovedBySeller: true,
            status: 'Completed (Funds Released)'
          },
          history: [newHistoryItem, ...c.history]
        };
      })
    );

    onContractTxCreated('SmartContract: Escrow Release', `Released ${activeContract.state.amount} to Seller`);
  };

  // Trigger Token Stake
  const handleStakeTokens = () => {
    setContracts(prev =>
      prev.map(c => {
        if (c.id !== activeContract.id) return c;
        const currentTotal = parseFloat(c.state.totalStaked) || 120;
        const updatedTotal = (currentTotal + stakeInput).toFixed(1);

        const newHistoryItem = {
          timestamp: Date.now(),
          action: 'Stake Deposit',
          params: { deposited: `${stakeInput} STK` },
          txHash: `0x${Math.random().toString(16).substring(2, 14)}`
        };

        return {
          ...c,
          state: {
            ...c.state,
            totalStaked: `${updatedTotal} STK`,
            stakersCount: c.state.stakersCount + 1
          },
          history: [newHistoryItem, ...c.history]
        };
      })
    );

    onContractTxCreated('SmartContract: Token Stake', `Staked ${stakeInput} STK into vault`);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-900 border border-slate-200">
            <FileCode className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Smart Contract Execution Sandbox</h2>
            <p className="text-xs text-slate-500 font-medium">
              Smart contracts are self-executing programs stored on the blockchain that execute automatically when conditions are met.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {contracts.map(c => (
            <button
              key={c.id}
              onClick={() => setActiveContractId(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-2xs ${
                c.id === activeContract.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Sandbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Code & State Column */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileCode className="w-4 h-4 text-indigo-600" />
              {activeContract.name}
            </h3>
            <span className="font-mono text-[10px] text-slate-500">
              {truncateHash(activeContract.address, 6, 6)}
            </span>
          </div>

          {/* Solidity Source Code Editor Simulation */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1 font-mono">
              Solidity Code Structure
            </label>
            <pre className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-slate-800 font-mono text-[11px] overflow-x-auto leading-relaxed shadow-2xs">
              {activeContract.code}
            </pre>
          </div>

          {/* Current State Machine Variables */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <span className="block text-xs font-bold text-slate-900">Live On-Chain Contract State</span>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
              {Object.entries(activeContract.state).map(([key, val]) => (
                <div key={key} className="bg-white p-2 rounded-lg border border-slate-200 shadow-2xs">
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">{key}:</span>
                  <span className="text-slate-900 font-bold">{String(val)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contract Interactive Execution Triggers & Logs */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col">
          <div className="flex items-center space-x-2 border-b border-slate-200 pb-3">
            <Play className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">Execute Contract Methods</h3>
          </div>

          {/* Escrow Contract Actions */}
          {activeContract.id.includes('escrow') && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs shadow-2xs">
              <div className="font-bold text-slate-900">Escrow Method: releaseFunds()</div>
              <p className="text-slate-500 text-[11px] font-medium">
                Validates that buyer approves completion and transfers {activeContract.state.amount} to {activeContract.state.seller}.
              </p>
              <button
                onClick={handleReleaseEscrow}
                disabled={activeContract.state.status.includes('Completed')}
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition ${
                  activeContract.state.status.includes('Completed')
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs active:scale-95'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {activeContract.state.status.includes('Completed')
                    ? 'Funds Already Released'
                    : 'Execute releaseFunds()'}
                </span>
              </button>
            </div>
          )}

          {/* Staking Vault Contract Actions */}
          {activeContract.id.includes('token') && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs shadow-2xs">
              <div className="font-bold text-slate-900">Staking Method: stake(amount)</div>
              <p className="text-slate-500 text-[11px] font-medium">
                Deposits tokens into the yield staking contract to earn 8.5% APY rewards.
              </p>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={stakeInput}
                  onChange={e => setStakeInput(Number(e.target.value))}
                  className="w-24 bg-white text-slate-900 p-2 rounded-xl border border-slate-200 font-mono focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={handleStakeTokens}
                  className="flex-1 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition shadow-xs"
                >
                  Execute stake({stakeInput} STK)
                </button>
              </div>
            </div>
          )}

          {/* Execution History Event Log */}
          <div className="flex-1 space-y-2 pt-2">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-slate-500" />
              Contract Execution Event Log
            </span>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 font-mono text-[11px] text-slate-600 space-y-2 max-h-48 overflow-y-auto shadow-2xs">
              {activeContract.history.map((h, i) => (
                <div key={i} className="border-b border-slate-200 pb-2">
                  <div className="flex items-center justify-between text-slate-900 font-bold">
                    <span>{h.action}</span>
                    <span className="text-indigo-600 font-mono">{truncateHash(h.txHash, 4, 4)}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {formatTimestamp(h.timestamp)} • Params: {JSON.stringify(h.params)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
