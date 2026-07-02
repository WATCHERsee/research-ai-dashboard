'use client';
import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { LIBRARY, type Book, type AgentLibrary } from '../lib/books';

const ICONS: Record<string, React.JSX.Element> = {
  pen: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
    </svg>
  ),
  layers: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
    </svg>
  ),
  globe: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
    </svg>
  ),
  home: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  percent: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <line x1="19" y1="5" x2="5" y2="19"/>
      <circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>
    </svg>
  ),
  building: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/>
      <path d="M9 9h.01"/><path d="M9 12h.01"/><path d="M9 15h.01"/><path d="M9 18h.01"/>
    </svg>
  ),
};

const AGENT_TAG_COLORS: Record<string, string> = {
  claude:  'bg-violet-100 text-violet-700 border-violet-200',
  crypto:  'bg-amber-100  text-amber-700  border-amber-200',
  war:     'bg-red-100    text-red-700    border-red-200',
  history: 'bg-stone-100  text-stone-600  border-stone-200',
  math:    'bg-emerald-100 text-emerald-700 border-emerald-200',
  law:     'bg-blue-100   text-blue-700   border-blue-200',
};

function BookCard({ book, agentId }: { book: Book; agentId: string }) {
  const tagColor = AGENT_TAG_COLORS[agentId] ?? 'bg-stone-100 text-stone-600 border-stone-200';
  return (
    <div className="group relative bg-white/50 hover:bg-white/80 border border-stone-200/70 hover:border-stone-300 rounded-2xl p-5 transition-all duration-200 hover:shadow-md flex flex-col">

      {/* Free badge */}
      {book.free && (
        <span className="absolute top-4 right-4 text-[10px] font-semibold uppercase tracking-widest text-emerald-700 bg-emerald-100 border border-emerald-200 rounded-full px-2 py-0.5">
          Free
        </span>
      )}

      {/* Book icon */}
      <div className="w-10 h-10 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-500 mb-3 shrink-0">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
        </svg>
      </div>

      {/* Title + author */}
      <p className="text-[13px] font-semibold text-stone-800 leading-snug mb-0.5 pr-10">{book.title}</p>
      <p className="text-[11px] text-stone-400 mb-1">{book.author} · {book.year}</p>

      {/* Description */}
      <p className="text-[12px] text-stone-500 leading-relaxed mb-4 flex-1">{book.description}</p>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {book.tags.map(tag => (
          <span key={tag} className={`text-[10px] font-medium border rounded-md px-2 py-0.5 tracking-wide ${tagColor}`}>
            {tag}
          </span>
        ))}
      </div>

      {/* Read button */}
      <a
        href={book.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 w-full bg-[#1a1a1a] hover:bg-stone-800 active:scale-[0.98] text-white text-[12px] font-medium rounded-xl py-2.5 transition-all">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
        </svg>
        Read Book
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>
        </svg>
      </a>

    </div>
  );
}

function AgentSection({ lib }: { lib: AgentLibrary }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <section className="mb-10">
      {/* Section header */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center gap-3 mb-4 group">
        <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${lib.color} border border-stone-200/50 flex items-center justify-center text-stone-600`}>
          {ICONS[lib.icon]}
        </div>
        <div className="flex-1 text-left">
          <p className="text-[13px] font-semibold text-stone-800">{lib.agentLabel}</p>
          <p className="text-[10px] text-stone-400 uppercase tracking-widest">{lib.books.length} resources</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${lib.dot}`} />
          <svg
            width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="2"
            className={`transition-transform duration-200 ${expanded ? '' : '-rotate-90'}`}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </div>
      </button>

      {expanded && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {lib.books.map(book => (
            <BookCard key={book.id} book={book} agentId={lib.agentId} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function LibraryPage() {
  const [search, setSearch] = useState('');
  const [activeAgent, setActiveAgent] = useState<string>('all');

  const filtered = LIBRARY
    .map(lib => ({
      ...lib,
      books: lib.books.filter(b => {
        const matchAgent = activeAgent === 'all' || lib.agentId === activeAgent;
        const matchSearch = !search.trim() ||
          b.title.toLowerCase().includes(search.toLowerCase()) ||
          b.author.toLowerCase().includes(search.toLowerCase()) ||
          b.description.toLowerCase().includes(search.toLowerCase()) ||
          b.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
        return matchAgent && matchSearch;
      }),
    }))
    .filter(lib => lib.books.length > 0);

  const totalBooks = LIBRARY.reduce((sum, l) => sum + l.books.length, 0);
  const freeBooks = LIBRARY.flatMap(l => l.books).filter(b => b.free).length;

  return (
    <div className="flex h-screen bg-[#f0ede8] overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="shrink-0 flex items-center justify-between px-8 py-4 border-b border-stone-200/60 bg-[#f0ede8]/80 backdrop-blur">
          <div />
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold text-stone-800 tracking-tight">Library</span>
            <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-100 border border-emerald-200 rounded-full px-2 py-0.5 tracking-wide uppercase">
              <span className="w-1 h-1 rounded-full bg-emerald-500 inline-block" />
              {totalBooks} resources
            </span>
          </div>
          <div className="w-24" />
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-10 py-8">
          <div className="max-w-3xl mx-auto">

            {/* Intro */}
            <div className="pt-2 mb-6">
              <p className="text-[10px] tracking-widest uppercase text-stone-400 font-medium mb-3">Knowledge Base</p>
              <h1 className="text-xl font-semibold text-stone-800 mb-2 tracking-tight leading-snug">Expert Library</h1>
              <p className="text-[13px] text-stone-500 leading-relaxed max-w-lg mb-1">
                Curated books and resources for each expert agent. When you chat with an agent, it references these resources to give you grounded, citable answers.
              </p>
              <p className="text-[11px] text-stone-400">{freeBooks} of {totalBooks} resources are free to read online.</p>
            </div>

            {/* Search + filter */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <div className="relative flex-1">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search books, authors, topics..."
                  className="w-full pl-9 pr-4 py-2.5 text-[13px] bg-white/70 border border-stone-200 rounded-xl text-stone-700 placeholder-stone-400 focus:outline-none focus:border-stone-300 transition-colors"
                />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                )}
              </div>

              {/* Agent filter pills */}
              <div className="flex gap-1.5 flex-wrap">
                <button
                  onClick={() => setActiveAgent('all')}
                  className={`text-[11px] font-medium px-3 py-2 rounded-lg border transition-colors ${
                    activeAgent === 'all'
                      ? 'bg-[#1a1a1a] text-white border-[#1a1a1a]'
                      : 'bg-white/60 text-stone-500 border-stone-200 hover:border-stone-300 hover:text-stone-700'
                  }`}>
                  All
                </button>
                {LIBRARY.map(lib => (
                  <button
                    key={lib.agentId}
                    onClick={() => setActiveAgent(lib.agentId)}
                    className={`text-[11px] font-medium px-3 py-2 rounded-lg border transition-colors ${
                      activeAgent === lib.agentId
                        ? 'bg-[#1a1a1a] text-white border-[#1a1a1a]'
                        : 'bg-white/60 text-stone-500 border-stone-200 hover:border-stone-300 hover:text-stone-700'
                    }`}>
                    {lib.agentLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* No results */}
            {filtered.length === 0 && (
              <div className="text-center py-20">
                <div className="w-12 h-12 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto mb-4">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="1.6">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                  </svg>
                </div>
                <p className="text-sm font-medium text-stone-500 mb-1">No books found</p>
                <button onClick={() => { setSearch(''); setActiveAgent('all'); }} className="text-[12px] text-stone-400 underline underline-offset-2">Clear filters</button>
              </div>
            )}

            {/* Sections */}
            {filtered.map(lib => (
              <AgentSection key={lib.agentId} lib={lib} />
            ))}

            <div className="h-8" />
          </div>
        </div>
      </div>
    </div>
  );
}
