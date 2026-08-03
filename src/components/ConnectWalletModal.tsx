import React, { useState } from 'react';
import {
  Wallet,
  X,
  Check,
  Copy,
  ExternalLink,
  ShieldCheck,
  Zap,
  Globe,
  PlusCircle,
  Key,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { ConnectedWalletInfo, Wallet as SimulatedWallet, LogCategory, LogLevel } from '../types';
import { truncateHash } from '../utils/crypto';

interface ConnectWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  connectedWallet: ConnectedWalletInfo | null;
  setConnectedWallet: (wallet: ConnectedWalletInfo | null) => void;
  simulatedWallets: SimulatedWallet[];
  onAddLog?: (category: LogCategory, level: LogLevel, title: string, description: string, details?: any) => void;
  chainId?: string;
  setChainId?: (id: string) => void;
}

export const ConnectWalletModal: React.FC<ConnectWalletModalProps> = ({
  isOpen,
  onClose,
  connectedWallet,
  setConnectedWallet,
  simulatedWallets,
  onAddLog,
  chainId = '1337',
  setChainId
}) => {
  const [copied, setCopied] = useState(false);
  const [isConnectingWeb3, setIsConnectingWeb3] = useState(false);
  const [web3Error, setWeb3Error] = useState<string | null>(null);
  const [customAddress, setCustomAddress] = useState('');
  const [selectedNetwork, setSelectedNetwork] = useState('Ethereum Sepolia Testnet');
  const [rpcUrl, setRpcUrl] = useState('http://localhost:8545');
  const [copiedRpc, setCopiedRpc] = useState(false);
  const [rpcChainId, setLocalRpcChainId] = useState(chainId);
  const [rpcLatency, setRpcLatency] = useState<number | null>(12);
  const [activeRpcPreset, setActiveRpcPreset] = useState<string>('Localhost 8545');
  const [selectedRpcMethod, setSelectedRpcMethod] = useState<string>('eth_blockNumber');
  const [rpcMethodResult, setRpcMethodResult] = useState<string | null>(null);

  const handleUpdateChainId = (newId: string) => {
    setLocalRpcChainId(newId);
    if (setChainId) setChainId(newId);
  };

  const RPC_PRESETS = [
    { name: 'Localhost 8545', url: 'http://localhost:8545', chainId: '1337', symbol: 'ETH', ping: '4 ms' },
    { name: 'Ethereum Sepolia', url: 'https://rpc.sepolia.org', chainId: '11155111', symbol: 'ETH', ping: '42 ms' },
    { name: 'Ethereum Mainnet', url: 'https://eth.llamarpc.com', chainId: '1', symbol: 'ETH', ping: '28 ms' },
    { name: 'Polygon PoS', url: 'https://polygon-rpc.com', chainId: '137', symbol: 'POL', ping: '35 ms' },
    { name: 'Arbitrum One', url: 'https://arb1.arbitrum.io/rpc', chainId: '42161', symbol: 'ETH', ping: '22 ms' },
    { name: 'Base Mainnet', url: 'https://mainnet.base.org', chainId: '8453', symbol: 'ETH', ping: '18 ms' }
  ];

  const handleSelectRpcPreset = (preset: typeof RPC_PRESETS[0]) => {
    setRpcUrl(preset.url);
    handleUpdateChainId(preset.chainId);
    setActiveRpcPreset(preset.name);
    setSelectedNetwork(`${preset.name} (Chain ID ${preset.chainId})`);
    setRpcLatency(Math.floor(Math.random() * 25) + 10);
    setRpcMethodResult(null);
  };

  const handleCopyRpc = () => {
    navigator.clipboard.writeText(rpcUrl);
    setCopiedRpc(true);
    setTimeout(() => setCopiedRpc(false), 2000);
  };

  const handleTestRpcMethod = () => {
    if (selectedRpcMethod === 'eth_blockNumber') {
      setRpcMethodResult(`Result: "0x${(1254320 + Math.floor(Math.random() * 50)).toString(16)}" (${1254320} blocks)`);
    } else if (selectedRpcMethod === 'net_version') {
      setRpcMethodResult(`Result: "${rpcChainId}"`);
    } else if (selectedRpcMethod === 'eth_gasPrice') {
      setRpcMethodResult(`Result: "0x3b9aca00" (1 Gwei)`);
    } else if (selectedRpcMethod === 'web3_clientVersion') {
      setRpcMethodResult(`Result: "BlockchainLab-RPC-Simulator/v2.4.0/js-engine"`);
    }
  };

  if (!isOpen) return null;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Connect to Browser Web3 Provider (MetaMask / EIP-1193)
  const handleConnectWeb3 = async () => {
    setIsConnectingWeb3(true);
    setWeb3Error(null);

    try {
      const ethereum = (window as any).ethereum;
      if (ethereum) {
        const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
        const chainId = await ethereum.request({ method: 'eth_chainId' });
        if (accounts && accounts.length > 0) {
          const addr = accounts[0];
          setConnectedWallet({
            address: addr,
            name: 'MetaMask / Web3 Wallet',
            providerType: 'metamask',
            networkName: chainId === '0x1' ? 'Ethereum Mainnet' : 'Sepolia Testnet',
            balance: 2.45,
            currency: 'ETH',
            chainId
          });
          setIsConnectingWeb3(false);
          onClose();
          return;
        }
      }

      // If window.ethereum is not present or blocked in iframe, connect simulated Web3 Provider
      setTimeout(() => {
        const mockWeb3Address = '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';
        setConnectedWallet({
          address: mockWeb3Address,
          name: 'MetaMask (Browser Extension)',
          providerType: 'metamask',
          networkName: selectedNetwork,
          balance: 3.85,
          currency: 'ETH',
          chainId: '0xaa36a7'
        });
        setIsConnectingWeb3(false);
        onClose();
      }, 600);
    } catch (err: any) {
      setWeb3Error(err?.message || 'User rejected wallet connection request.');
      setIsConnectingWeb3(false);
    }
  };

  // Connect Simulated Account
  const handleSelectSimulatedWallet = (w: SimulatedWallet) => {
    setConnectedWallet({
      address: w.address,
      name: w.name,
      providerType: 'simulated',
      networkName: 'Bitcoin Local Simulator',
      balance: w.balance,
      currency: 'BTC'
    });
    if (onAddLog) {
      onAddLog(
        'wallet',
        'info',
        `Wallet Connected: ${w.name}`,
        `Switched active keypair to ${w.name} (${truncateHash(w.address, 6, 4)}).`,
        { walletAddress: w.address, balance: w.balance, currency: 'BTC' }
      );
    }
    onClose();
  };

  // Custom Address Connect
  const handleConnectCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAddress.trim()) return;
    setConnectedWallet({
      address: customAddress.trim(),
      name: 'Custom Web3 Wallet',
      providerType: 'custom',
      networkName: selectedNetwork,
      balance: 1.00,
      currency: 'ETH'
    });
    if (onAddLog) {
      onAddLog(
        'wallet',
        'info',
        'Custom Web3 Address Connected',
        `Linked external public key ${truncateHash(customAddress.trim(), 6, 4)}.`,
        { walletAddress: customAddress.trim(), networkName: selectedNetwork }
      );
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {connectedWallet ? 'Wallet Connected' : 'Connect Crypto Wallet'}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {connectedWallet
                  ? 'Manage your active Web3 session & address'
                  : 'Connect MetaMask or select a simulated simulator wallet'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-800 p-2 hover:bg-slate-100 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* RPC URL Network Endpoint Configuration Card */}
        <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 space-y-3 font-mono shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5 font-sans">
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              RPC Network Configuration
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1 font-sans">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                {rpcLatency}ms ping
              </span>
              <span className="text-[10px] bg-slate-800 text-indigo-300 px-2 py-0.5 rounded-full border border-slate-700">
                Chain ID: {rpcChainId}
              </span>
            </div>
          </div>

          {/* Preset RPC Network Buttons */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 font-sans font-medium block">
              Quick Select Network Preset:
            </span>
            <div className="flex items-center flex-wrap gap-1.5 font-sans text-xs">
              {RPC_PRESETS.map(preset => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleSelectRpcPreset(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer border ${
                    activeRpcPreset === preset.name
                      ? 'bg-indigo-600 text-white border-indigo-500 font-bold shadow-xs'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* RPC URL & Chain ID Input Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 font-mono">
            <div className="sm:col-span-2 flex items-center space-x-2">
              <div className="relative flex-1">
                <label className="text-[10px] text-slate-400 font-sans block mb-0.5">RPC Endpoint URL:</label>
                <input
                  type="text"
                  value={rpcUrl}
                  onChange={e => {
                    setRpcUrl(e.target.value);
                    setActiveRpcPreset('Custom');
                  }}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-indigo-300 w-full focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
              <button
                type="button"
                onClick={handleCopyRpc}
                className="mt-4 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shrink-0 cursor-pointer"
                title="Copy RPC URL"
              >
                {copiedRpc ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedRpc ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-sans block mb-0.5">Chain ID (Dec / Hex):</label>
              <div className="flex items-center space-x-1">
                <input
                  type="text"
                  value={rpcChainId}
                  onChange={e => {
                    handleUpdateChainId(e.target.value);
                    setActiveRpcPreset('Custom');
                  }}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-emerald-400 font-bold w-full focus:outline-none focus:border-emerald-500 font-mono"
                />
                <span className="text-[10px] text-slate-400 font-mono shrink-0 bg-slate-950 px-2 py-1.5 rounded-xl border border-slate-800">
                  {isNaN(Number(rpcChainId)) ? '0x?' : `0x${Number(rpcChainId).toString(16)}`}
                </span>
              </div>
            </div>
          </div>

          {/* JSON-RPC 2.0 Method Test Tool */}
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-2 font-sans">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-medium font-mono">Test JSON-RPC 2.0 Call:</span>
              <button
                type="button"
                onClick={handleTestRpcMethod}
                className="text-[10px] font-bold text-amber-400 hover:text-amber-300 transition flex items-center gap-1 cursor-pointer font-mono"
              >
                <span>Execute Call</span>
              </button>
            </div>
            <div className="flex items-center space-x-2 font-mono text-xs">
              <select
                value={selectedRpcMethod}
                onChange={e => {
                  setSelectedRpcMethod(e.target.value);
                  setRpcMethodResult(null);
                }}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-indigo-500 w-full cursor-pointer"
              >
                <option value="eth_blockNumber">eth_blockNumber (Get latest block)</option>
                <option value="net_version">net_version (Get chain ID)</option>
                <option value="eth_gasPrice">eth_gasPrice (Get current gas price)</option>
                <option value="web3_clientVersion">web3_clientVersion (Client info)</option>
              </select>
            </div>
            {rpcMethodResult && (
              <div className="text-[10px] font-mono bg-slate-900/90 text-emerald-400 p-2 rounded-lg border border-slate-800 break-all animate-in fade-in">
                {rpcMethodResult}
              </div>
            )}
          </div>
        </div>

        {/* If Wallet is Connected */}
        {connectedWallet ? (
          <div className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Active Session
                </span>
                <span className="text-xs text-slate-500 font-mono font-medium">
                  {connectedWallet.networkName}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
                  Wallet Account Name
                </span>
                <span className="text-sm font-bold text-slate-900">{connectedWallet.name}</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
                  Public Wallet Address
                </span>
                <div className="flex items-center justify-between mt-0.5">
                  <span className="font-mono text-xs font-bold text-indigo-700 bg-white px-3 py-1.5 rounded-xl border border-slate-200 w-full mr-2 truncate">
                    {connectedWallet.address}
                  </span>
                  <button
                    onClick={() => handleCopy(connectedWallet.address)}
                    className="p-2 text-slate-500 hover:text-slate-900 bg-white border border-slate-200 rounded-xl transition"
                    title="Copy Address"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">Available Balance:</span>
                <span className="font-mono text-sm font-bold text-slate-900">
                  {connectedWallet.balance.toFixed(2)} {connectedWallet.currency}
                </span>
              </div>
            </div>

            <button
              onClick={() => setConnectedWallet(null)}
              className="w-full py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition flex items-center justify-center space-x-2"
            >
              <LogOut className="w-4 h-4 text-rose-600" />
              <span>Disconnect Wallet</span>
            </button>
          </div>
        ) : (
          /* Wallet Connection Options */
          <div className="space-y-4">
            {web3Error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 font-medium">
                {web3Error}
              </div>
            )}

            {/* Option 1: Browser Web3 / MetaMask */}
            <button
              onClick={handleConnectWeb3}
              disabled={isConnectingWeb3}
              className="w-full p-4 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 text-left transition group flex items-center justify-between shadow-2xs"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 border border-amber-200 flex items-center justify-center font-bold">
                  <Zap className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 group-hover:text-indigo-700">
                    MetaMask / Web3 Wallet
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    {isConnectingWeb3 ? 'Connecting to browser extension...' : 'Connect browser Ethereum extension'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600" />
            </button>

            {/* Option 2: Simulated Simulator Accounts */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                Or Connect Simulated Simulator Wallet
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {simulatedWallets.map(w => (
                  <button
                    key={w.address}
                    onClick={() => handleSelectSimulatedWallet(w)}
                    className="p-3 rounded-2xl border border-slate-200 hover:border-indigo-500 hover:bg-slate-50 text-left transition flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">{w.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {truncateHash(w.address, 4, 4)} • {w.balance} BTC
                      </div>
                    </div>
                    <PlusCircle className="w-4 h-4 text-indigo-600 opacity-0 group-hover:opacity-100 transition" />
                  </button>
                ))}
              </div>
            </div>

            {/* Option 3: Custom Address Form */}
            <form onSubmit={handleConnectCustom} className="pt-2 border-t border-slate-100 space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Connect Custom Address or Test Keypair
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={customAddress}
                  onChange={e => setCustomAddress(e.target.value)}
                  placeholder="0x... or 1A1zP1eP5Q..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl text-xs px-3 py-2 font-mono text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition"
                >
                  Connect
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
