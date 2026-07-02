'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Sidebar from '../components/Sidebar';
import { getSessions, deleteSession, clearSessions, formatRelative, type Session } from '../lib/sessions';

const AGENT_COLORS: Record<string, string> = {
  crypto:  'bg-amber-100  text-amber-700  border-amber-200',
  war:     'bg-red-100    text-red-700    border-red-200',
  history: 'bg-stone-100  text-stone-600  border-stone-200',
  claude:  'bg-violet-100 text-violet-700 border-violet-200',
  math:    'bg-emerald-100 text-emerald-700 border-emerald-200',
  law:     'bg-blue-100   text-blue-700   border-blue-200',
  general: 'bg-stone-100  text-stone-600  border-stone-200',
};

const AGENT_DOTS: Record<string, string> = {
  crypto:  'bg-amber-500',
  war:     'bg-red-500',
  history: 'bg-stone-500',
  claude:  'bg-violet-500',
  math:    'bg-emerald-500',
  law:     'bg-blue-500',
  general: 'bg-stone-400',
};

export default function HistoryPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [search, setSearch] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setSessions(getSessions());
  }, []);

  function handleDelete(id: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    deleteSession(id);
    setSessions(getSessions());
  }

  function handleClearAll() {
    if (!confirmClear) { setConfirmClear(true); return; }
    clearSessions();
    setSessions([]);
    setConfirmClear(false);
  }

  const filtered = sessions.filter(s =>
    !search.trim() ||
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.agentLabel.toLowerCase().includes(search.toLowerCase()) ||
    s.preview.toLowerCase().includes(search.toLowerCase())
  );

  // Group by date
  const now = Date.now();
  const today: Session[] = [];
  const yesterday: Session[] = [];
  const thisWeek: Session[] = [];
  const older: Session[] = [];

  filtered.forEach(s => {
    const diff = now - s.updatedAt;
    if (diff < 86400000) today.push(s);
    else if (diff < 172800000) yesterday.push(s);
    else if (diff < 604800000) thisWeek.push(s);
    else older.push(s);
  });

  const groups = [
    { label: 'Today', items: today },
    { label: 'Yesterday', items: yesterday },
    { label: 'This Week', items: thisWeek },
    { label: 'Older', items: older },
  ].filter(g => g.items.length > 0);

  return (
    <div className="flex h-screen bg-[#f0ede8] overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="shrink-0 flex items-center justify-between px-8 py-4 border-b border-stone-200/60 bg-[#f0ede8]/80 backdrop-blur">
          <div />
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold text-stone-800 tracking-tight">Session History</span>
            <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-100 border border-emerald-200 rounded-full px-2 py-0.5 tracking-wide uppercase">
              <span className="w-1 h-1 rounded-full bg-emerald-500 inline-block" />
              {sessions.length} saved
            </span>
          </div>
          <div className="flex items-center gap-2">
            {sessions.length > 0 && (
              <button
                onClick={handleClearAll}
                onBlur={() => setConfirmClear(false)}
                className={`text-[11px] border rounded-lg px-3 py-1.5 transition-colors ${
                  confirmClear
                    ? 'border-red-300 text-red-600 bg-red-50 hover:bg-red-100'
                    : 'border-stone-300 text-stone-500 hover:text-stone-700 hover:border-stone-400'
                }`}>
                {confirmClear ? 'Confirm clear all' : 'Clear all'}
              </button>
            )}
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-10 py-8">
          <div className="max-w-2xl mx-auto">

            <div className="pt-2 mb-6">
              <p className="text-[10px] tracking-widest uppercase text-stone-400 font-medium mb-3">History</p>
              <p className="text-xl font-semibold text-stone-800 mb-4 tracking-tight leading-snug">Your Sessions</p>

              {/* Search */}
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search sessions..."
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
            </div>

            {/* Empty state */}
            {sessions.length === 0 && (
              <div className="text-center py-24">
                <div className="w-12 h-12 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto mb-4">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a8a29e" strokeWidth="1.6">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                </div>
                <p className="text-sm font-medium text-stone-500 mb-1">No sessions yet</p>
                <p className="text-[12px] text-stone-400 mb-5">Start a conversation and it will appear here</p>
                <Link href="/" className="inline-flex items-center gap-2 text-[12px] font-medium bg-[#1a1a1a] text-white rounded-xl px-4 py-2 hover:bg-stone-800 transition-colors">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  New Session
                </Link>
              </div>
            )}

            {/* No results */}
            {sessions.length > 0 && filtered.length === 0 && (
              <div className="text-center py-16">
                <p className="text-sm text-stone-500 mb-1">No results for &ldquo;{search}&rdquo;</p>
                <button onClick={() => setSearch('')} className="text-[12px] text-stone-400 underline underline-offset-2">Clear search</button>
              </div>
            )}

            {/* Grouped session list */}
            <div className="space-y-8">
              {groups.map(group => (
                <div key={group.label}>
                  <p className="text-[10px] uppercase tracking-widest text-stone-400 font-medium mb-3">{group.label}</p>
                  <div className="space-y-2">
                    {group.items.map(session => (
                      <Link
                        key={session.id}
                        href={`/?session=${session.id}&agent=${session.agentId}`}
                        className="group flex items-start gap-4 bg-white/50 hover:bg-white/80 border border-stone-200/70 hover:border-stone-300 rounded-2xl px-4 py-4 transition-all hover:shadow-sm block">

                        {/* Agent dot */}
                        <div className="shrink-0 mt-1 flex flex-col items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${AGENT_DOTS[session.agentId] ?? 'bg-stone-400'}`} />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[10px] font-medium border rounded-md px-2 py-0.5 tracking-wide ${AGENT_COLORS[session.agentId] ?? AGENT_COLORS['general']}`}>
                              {session.agentLabel}
                            </span>
                            <span className="text-[10px] text-stone-400">{formatRelative(session.updatedAt)}</span>
                          </div>
                          <p className="text-[13px] font-medium text-stone-800 truncate mb-1 group-hover:text-stone-900">
                            {session.title}
                          </p>
                          {session.preview && (
                            <p className="text-[12px] text-stone-400 truncate leading-relaxed">{session.preview}</p>
                          )}
                          <p className="text-[10px] text-stone-400 mt-1.5 uppercase tracking-wide">
                            {Math.ceil(session.messages.length / 2)} exchange{session.messages.length > 2 ? 's' : ''}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="shrink-0 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={e => handleDelete(session.id, e)}
                            title="Delete session"
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-stone-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>
                            </svg>
                          </button>
                          <div className="w-6 h-6 rounded-lg bg-[#1a1a1a] flex items-center justify-center">
                            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                              <line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>
                            </svg>
                          </div>
                        </div>

                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="h-8" />
          </div>
        </div>
      </div>
    </div>
  );
}
