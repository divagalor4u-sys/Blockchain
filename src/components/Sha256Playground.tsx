import React, { useState } from 'react';
import {
  Hash,
  Binary,
  GitCompare,
  Copy,
  Check,
  Zap,
  Sparkles,
  Info,
  RefreshCw
} from 'lucide-react';
import { sha256Sync, hexToBinary } from '../utils/crypto';

export const Sha256Playground: React.FC = () => {
  const [inputText, setInputText] = useState<string>('The quick brown fox jumps over the lazy dog');
  const [copiedHex, setCopiedHex] = useState(false);

  // Avalanche Effect Comparator Inputs
  const [compTextA, setCompTextA] = useState<string>('Blockchain Technology 101');
  const [compTextB, setCompTextB] = useState<string>('blockchain Technology 101');

  const hashResult = sha256Sync(inputText);
  const binaryResult = hexToBinary(hashResult);

  const hashA = sha256Sync(compTextA);
  const hashB = sha256Sync(compTextB);
  const binA = hexToBinary(hashA);
  const binB = hexToBinary(hashB);

  // Calculate bit differences for avalanche effect
  let bitDiffs = 0;
  for (let i = 0; i < binA.length; i++) {
    if (binA[i] !== binB[i]) bitDiffs++;
  }
  const bitDiffPercentage = ((bitDiffs / 256) * 100).toFixed(1);

  const handleCopyHash = () => {
    navigator.clipboard.writeText(hashResult);
    setCopiedHex(true);
    setTimeout(() => setCopiedHex(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Intro Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-900 border border-slate-200">
            <Hash className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">SHA-256 Cryptographic Playground</h2>
            <p className="text-xs text-slate-500 font-medium">
              SHA-256 (Secure Hash Algorithm 256-bit) is a deterministic one-way function that produces a unique 64-character hexadecimal digest.
            </p>
          </div>
        </div>
      </div>

      {/* Main Hasher Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input & Output Box */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              Input String Data
            </label>
            <span className="text-[10px] text-slate-400 font-mono">
              {inputText.length} chars / {inputText.length * 8} bits
            </span>
          </div>

          <textarea
            rows={4}
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            className="w-full bg-slate-50 text-slate-900 p-3 rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:border-indigo-500 font-mono text-xs transition resize-none shadow-xs"
            placeholder="Type anything here to calculate instant SHA-256 hash..."
          />

          {/* Computed Hexadecimal Digest */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider font-mono">
                Hexadecimal Output (64 chars)
              </label>
              <button
                onClick={handleCopyHash}
                className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-semibold"
              >
                {copiedHex ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedHex ? 'Copied' : 'Copy Hash'}
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 font-mono text-xs text-slate-900 font-bold break-all select-all shadow-2xs">
              {hashResult}
            </div>
          </div>

          {/* Binary Bitstream Preview */}
          <div>
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider font-mono mb-1 flex items-center gap-1">
              <Binary className="w-3.5 h-3.5 text-indigo-600" />
              Binary Bitstream (256 Bits)
            </label>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 font-mono text-[10px] text-slate-600 break-all leading-tight max-h-24 overflow-y-auto">
              {binaryResult.match(/.{1,8}/g)?.join(' ')}
            </div>
          </div>
        </div>

        {/* Visual Hash Grid & Properties */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-200 pb-3">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">Cryptographic Properties</h3>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[10px] font-bold">DETERMINISTIC:</span>
              <span className="text-slate-800 font-medium">Same input always produces identical hash.</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[10px] font-bold">ONE-WAY (PRE-IMAGE):</span>
              <span className="text-slate-800 font-medium">Mathematically infeasible to reverse hash back to text.</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[10px] font-bold">COLLISION RESISTANT:</span>
              <span className="text-slate-800 font-medium">No two distinct inputs yield same 256-bit hash.</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[10px] font-bold">FIXED LENGTH:</span>
              <span className="text-slate-800 font-medium">Output is always exactly 256 bits (64 hex characters).</span>
            </div>
          </div>

          {/* Visual Hex Map Representation */}
          <div>
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider font-mono mb-2 block">
              64-Byte Visual Heatmap Grid
            </label>
            <div className="grid grid-cols-16 gap-1 p-2 bg-slate-100 rounded-xl border border-slate-200">
              {hashResult.split('').map((char, idx) => {
                const charCode = parseInt(char, 16);
                const lightness = Math.round(90 - (charCode / 15) * 50);
                return (
                  <div
                    key={idx}
                    style={{ backgroundColor: `hsl(220, 70%, ${lightness}%)`, color: lightness < 65 ? '#ffffff' : '#0f172a' }}
                    className="w-full aspect-square rounded-sm flex items-center justify-center text-[9px] font-mono font-bold shadow-2xs"
                    title={`Byte #${idx}: ${char} (val: ${charCode})`}
                  >
                    {char}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Avalanche Effect Interactive Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-200 pb-3 gap-2">
          <div className="flex items-center space-x-2">
            <GitCompare className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">The Avalanche Effect Demonstrator</h3>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-200 font-semibold">
            A 1-bit change in input alters ~50% of output bits
          </span>
        </div>

        <p className="text-xs text-slate-500 font-medium">
          The Avalanche Effect is a key cryptographic property: changing a single letter (or capitalization) completely scrambles the output hash randomly!
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          {/* Compare A */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <label className="block text-slate-700 font-semibold font-sans">Input String A</label>
            <input
              type="text"
              value={compTextA}
              onChange={e => setCompTextA(e.target.value)}
              className="w-full bg-white text-slate-900 p-2 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 shadow-2xs"
            />
            <div>
              <span className="text-[10px] text-slate-500 block font-bold">SHA-256 HASH A:</span>
              <div className="text-indigo-600 break-all text-[11px] font-bold">{hashA}</div>
            </div>
          </div>

          {/* Compare B */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
            <label className="block text-slate-700 font-semibold font-sans">Input String B (Slight variation)</label>
            <input
              type="text"
              value={compTextB}
              onChange={e => setCompTextB(e.target.value)}
              className="w-full bg-white text-slate-900 p-2 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500 shadow-2xs"
            />
            <div>
              <span className="text-[10px] text-slate-500 block font-bold">SHA-256 HASH B:</span>
              <div className="text-amber-600 break-all text-[11px] font-bold">{hashB}</div>
            </div>
          </div>
        </div>

        {/* Comparison Stats Bar */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm shadow-2xs">
              {bitDiffPercentage}%
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Avalanche Shift Measured</div>
              <p className="text-xs text-slate-500 font-medium">
                <span className="text-amber-600 font-bold">{bitDiffs}</span> out of 256 bits changed completely!
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setCompTextA('Hello World!');
              setCompTextB('hello World!');
            }}
            className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition shadow-2xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Preset Test Case
          </button>
        </div>
      </div>
    </div>
  );
};
