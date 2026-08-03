import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Lock,
  Pickaxe,
  Key,
  GitMerge,
  FileCode,
  ShieldCheck,
  Zap,
  Globe
} from 'lucide-react';

interface Concept {
  id: string;
  title: string;
  category: string;
  icon: React.ReactNode;
  summary: string;
  details: string;
  example: string;
}

export const CryptoGlossary: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const concepts: Concept[] = [
    {
      id: 'immutability',
      title: 'Ledger Immutability',
      category: 'Core Concept',
      icon: <Lock className="w-5 h-5 text-emerald-400" />,
      summary: 'Data recorded inside a block cannot be modified retroactively without altering all subsequent blocks.',
      details: 'Every block stores the SHA-256 hash of the previous block header. Modifying even 1 byte in Block #1 changes its hash, which breaks the Previous Hash pointer in Block #2, invalidating the entire subsequent chain.',
      example: 'In our simulator, editing the text of Block #1 immediately turns subsequent blocks red until they are re-mined.'
    },
    {
      id: 'pow',
      title: 'Proof of Work (PoW)',
      category: 'Consensus Mechanism',
      icon: <Pickaxe className="w-5 h-5 text-amber-400" />,
      summary: 'A cryptographic puzzle requiring computational energy to solve before proposing a new block.',
      details: 'Miners iterate through trillions of numbers (nonces) trying to produce a SHA-256 hash that begins with a required number of leading zeroes (difficulty target). This prevents spam and Sybil attacks.',
      example: 'Clicking "Mine Block" runs a loop incrementing the nonce until the hash starts with "0000".'
    },
    {
      id: 'sha256',
      title: 'SHA-256 Cryptographic Hashing',
      category: 'Cryptography',
      icon: <Zap className="w-5 h-5 text-cyan-400" />,
      summary: 'A one-way mathematical function converting input data of any size into a fixed 256-bit string.',
      details: 'SHA-256 is deterministic and collision-resistant. It exhibits the Avalanche Effect: changing a single bit in the input produces a completely unrecognizable hash output.',
      example: 'Test input "Hello World" vs "hello World" in our SHA-256 Playground to see 120+ bits flip!'
    },
    {
      id: 'asymmetric',
      title: 'Public & Private Key Encryption',
      category: 'Cryptography',
      icon: <Key className="w-5 h-5 text-indigo-400" />,
      summary: 'A pair of cryptographic keys used for generating digital signatures and verifying wallet ownership.',
      details: 'The Private Key signs transactions privately; the Public Key (and wallet address) allows anyone on the network to verify the signature without exposing the private key.',
      example: 'When sending 2.5 BTC from Alice to Bob, Alice signs the payload with her private key.'
    },
    {
      id: 'merkle',
      title: 'Merkle Tree & Merkle Root',
      category: 'Data Structure',
      icon: <GitMerge className="w-5 h-5 text-blue-400" />,
      summary: 'A binary tree of hashes used to efficiently summarize all transactions in a block.',
      details: 'Leaf nodes contain transaction hashes. Pairs of leaf hashes are recursively hashed together until a single Merkle Root remains, which is stored in the block header.',
      example: 'Our Merkle Tree Visualizer displays leaf transactions pairing up into the single Merkle Root.'
    },
    {
      id: 'smart_contracts',
      title: 'Smart Contracts',
      category: 'Execution Layer',
      icon: <FileCode className="w-5 h-5 text-purple-400" />,
      summary: 'Self-executing code stored on the blockchain that automatically enforces contract logic.',
      details: 'Smart contracts remove intermediaries (like banks or escrow agents) by automatically transferring assets when predefined state conditions are satisfied.',
      example: 'Try our Escrow contract runner in the Smart Contracts tab to approve and release funds.'
    }
  ];

  const categories = ['All', 'Core Concept', 'Consensus Mechanism', 'Cryptography', 'Data Structure', 'Execution Layer'];

  const filteredConcepts = concepts.filter(c => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.summary.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'All' || c.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-900 border border-slate-200">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Blockchain Technical Glossary & Concepts</h2>
            <p className="text-xs text-slate-500 font-medium">
              Interactive explanations of cryptographic primitives, consensus mechanisms, and distributed ledger fundamentals.
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search concepts..."
            className="w-full bg-slate-50 text-slate-900 text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:bg-white focus:border-indigo-500 font-medium"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex space-x-2 overflow-x-auto no-scrollbar py-1">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition shadow-2xs ${
              selectedCategory === cat
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Concept Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredConcepts.map(c => (
          <div
            key={c.id}
            className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">{c.icon}</div>
                <h3 className="text-base font-bold text-slate-900">{c.title}</h3>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                {c.category}
              </span>
            </div>

            <p className="text-xs font-bold text-slate-800">{c.summary}</p>
            <p className="text-xs text-slate-600 leading-relaxed font-normal">{c.details}</p>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-indigo-700 font-mono shadow-2xs">
              <span className="text-slate-500 font-sans block text-[10px] font-bold mb-0.5 uppercase tracking-wide">
                SIMULATOR INTERACTION:
              </span>
              {c.example}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
