'use client';
import Link from 'next/link';
import Sidebar from '../components/Sidebar';

const AGENTS = [
  {
    id: 'crypto',
    label: 'Crypto Expert',
    tagline: 'Markets · DeFi · On-Chain Analysis',
    description: 'Real-time price data, spot & futures analysis, tokenomics, DeFi protocols, and alpha calls backed by Binance live feeds.',
    tags: ['Bitcoin', 'Altcoins', 'DeFi', 'On-chain', 'Futures'],
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
      </svg>
    ),
    color: 'from-amber-900/30 to-orange-900/20',
    dot: 'bg-amber-500',
  },
  {
    id: 'war',
    label: 'Military & War Analyst',
    tagline: 'Strategy · Doctrine · Geopolitics',
    description: 'Military doctrine, historical battles, modern warfare tactics, geopolitical conflicts, weapons systems, and strategic theory.',
    tags: ['NATO', 'Doctrine', 'Strategy', 'Geopolitics', 'History'],
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
      </svg>
    ),
    color: 'from-red-900/30 to-rose-900/20',
    dot: 'bg-red-500',
  },
  {
    id: 'history',
    label: 'Historian',
    tagline: 'Civilizations · Events · Analysis',
    description: 'Deep dives into world history — empires, revolutions, wars, cultural shifts, and cause-and-effect analysis across millennia.',
    tags: ['Empires', 'Wars', 'Revolutions', 'Culture', 'Politics'],
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
    color: 'from-stone-800/40 to-stone-700/20',
    dot: 'bg-stone-500',
  },
  {
    id: 'claude',
    label: 'Claude Learning Coach',
    tagline: 'Prompts · Workflows · Best Practices',
    description: 'Master Claude AI — prompt engineering, chaining techniques, structured outputs, agent design, and advanced workflows.',
    tags: ['Prompts', 'Agents', 'RAG', 'Workflows', 'API'],
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
      </svg>
    ),
    color: 'from-violet-900/30 to-purple-900/20',
    dot: 'bg-violet-500',
  },
  {
    id: 'math',
    label: 'Math & Finance Analyst',
    tagline: 'Calculus · Models · Derivatives · Options',
    description: 'Advanced mathematics, financial modeling, options pricing (Black-Scholes), derivatives, portfolio theory, and quantitative analysis.',
    tags: ['Calculus', 'Options', 'Stochastic', 'Portfolio', 'Risk'],
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>
      </svg>
    ),
    color: 'from-emerald-900/30 to-teal-900/20',
    dot: 'bg-emerald-500',
  },
  {
    id: 'law',
    label: 'Legal Expert',
    tagline: 'Case Law · Contracts · International Law',
    description: 'Legal analysis across jurisdictions — contract drafting, case law, constitutional law, international treaties, and regulatory compliance.',
    tags: ['Contracts', 'Case Law', 'IP', 'International', 'Compliance'],
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M3 21h18"/><path d="M12 3v18"/><path d="M3 9l9-6 9 6"/><path d="M5 21V9"/><path d="M19 21V9"/>
      </svg>
    ),
    color: 'from-blue-900/30 to-indigo-900/20',
    dot: 'bg-blue-500',
  },
];

export default function WorkspacePage() {
  return (
    <div className="flex h-screen bg-[#f0ede8] overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="shrink-0 flex items-center justify-between px-8 py-4 border-b border-stone-200/60 bg-[#f0ede8]/80 backdrop-blur">
          <div />
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold text-stone-800 tracking-tight">Workspace</span>
            <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-100 border border-emerald-200 rounded-full px-2 py-0.5 tracking-wide uppercase">
              <span className="w-1 h-1 rounded-full bg-emerald-500 inline-block" />
              Online
            </span>
          </div>
          <div className="w-24" />
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-10 py-8">
          <div className="max-w-3xl mx-auto">

            {/* Page intro */}
            <div className="mb-8 pt-4">
              <p className="text-[10px] tracking-[0.2em] uppercase text-stone-400 font-medium mb-3">Agent Workspace</p>
              <h1 className="text-xl font-semibold text-stone-800 mb-2 tracking-tight">Choose Your Expert</h1>
              <p className="text-sm text-stone-500 leading-relaxed max-w-lg">
                Each agent is a field-specialized AI. Click one to open a dedicated session — it stays in character as a master of that domain.
              </p>
            </div>

            {/* Agent grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {AGENTS.map(agent => (
                <Link
                  key={agent.id}
                  href={`/?agent=${agent.id}`}
                  className="group relative bg-white/50 hover:bg-white/80 border border-stone-200/70 hover:border-stone-300 rounded-2xl p-5 transition-all duration-200 hover:shadow-md block">

                  {/* Top row */}
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${agent.color} border border-stone-200/50 flex items-center justify-center text-stone-600 group-hover:text-stone-800 transition-colors`}>
                      {agent.icon}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${agent.dot}`} />
                      <span className="text-[10px] text-stone-400 uppercase tracking-wider">Ready</span>
                    </div>
                  </div>

                  {/* Name + tagline */}
                  <p className="text-[13px] font-semibold text-stone-800 mb-0.5 group-hover:text-stone-900">{agent.label}</p>
                  <p className="text-[10px] text-stone-400 uppercase tracking-widest mb-2.5">{agent.tagline}</p>

                  {/* Description */}
                  <p className="text-[12px] text-stone-500 leading-relaxed mb-4">{agent.description}</p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {agent.tags.map(tag => (
                      <span key={tag} className="text-[10px] text-stone-500 bg-stone-100 border border-stone-200/80 rounded-md px-2 py-0.5 tracking-wide">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Hover arrow */}
                  <div className="absolute top-5 right-5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-6 h-6 rounded-lg bg-[#1a1a1a] flex items-center justify-center">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>
                      </svg>
                    </div>
                  </div>

                </Link>
              ))}
            </div>

            {/* Footer note */}
            <div className="mt-8 mb-4 flex items-center gap-3">
              <div className="flex-1 h-px bg-stone-200/60" />
              <p className="text-[10px] uppercase tracking-widest text-stone-400">All agents use live web research</p>
              <div className="flex-1 h-px bg-stone-200/60" />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
