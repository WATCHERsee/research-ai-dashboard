'use client';
import React, { useState, useRef, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Sidebar from './components/Sidebar';
import { saveSession, getSession, makeTitle, makePreview, type StoredMessage } from './lib/sessions';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export const AGENTS: Record<string, { label: string; description: string; placeholder: string }> = {
  crypto: {
    label: 'Crypto Expert',
    description: 'Cryptocurrency markets, DeFi, on-chain analysis & trading',
    placeholder: 'Ask about crypto markets, coins, DeFi...',
  },
  war: {
    label: 'Military & War Analyst',
    description: 'Military strategy, geopolitics, warfare history & doctrine',
    placeholder: 'Ask about military strategy, conflicts, geopolitics...',
  },
  history: {
    label: 'Historian',
    description: 'World history, civilizations, events & historical analysis',
    placeholder: 'Ask about any historical event or civilization...',
  },
  claude: {
    label: 'Claude Learning Coach',
    description: 'Mastering Claude AI, prompt engineering & best practices',
    placeholder: 'Ask how to use Claude more effectively...',
  },
  math: {
    label: 'Math & Finance Analyst',
    description: 'Advanced mathematics, financial modeling & quantitative analysis',
    placeholder: 'Ask a math problem or financial calculation...',
  },
  law: {
    label: 'Legal Expert',
    description: 'Law, contracts, case studies & international legal systems',
    placeholder: 'Ask about legal questions, contracts or case law...',
  },
};

/* ─── Proper Markdown Renderer ─────────────────────────────────────────── */

function parseInline(text: string): string {
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="md-code">$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="md-link" target="_blank" rel="noopener">$1</a>');
}

type Token =
  | { type: 'h1' | 'h2' | 'h3'; text: string }
  | { type: 'hr' }
  | { type: 'blockquote'; text: string }
  | { type: 'code_block'; lang: string; code: string }
  | { type: 'ul_item'; text: string; depth: number }
  | { type: 'ol_item'; text: string; depth: number; num: number }
  | { type: 'table'; header: string[]; rows: string[][] }
  | { type: 'paragraph'; text: string }
  | { type: 'blank' };

function tokenize(raw: string): Token[] {
  const lines = raw.split('\n');
  const tokens: Token[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i]!;

    // Fenced code block
    if (/^```/.test(line)) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i]!)) {
        codeLines.push(lines[i]!);
        i++;
      }
      tokens.push({ type: 'code_block', lang, code: codeLines.join('\n') });
      i++;
      continue;
    }

    // Headings
    const h3 = line.match(/^### (.+)/);
    if (h3) { tokens.push({ type: 'h3', text: h3[1]! }); i++; continue; }
    const h2 = line.match(/^## (.+)/);
    if (h2) { tokens.push({ type: 'h2', text: h2[1]! }); i++; continue; }
    const h1 = line.match(/^# (.+)/);
    if (h1) { tokens.push({ type: 'h1', text: h1[1]! }); i++; continue; }

    // HR
    if (/^---+$/.test(line.trim())) { tokens.push({ type: 'hr' }); i++; continue; }

    // Blockquote
    if (line.startsWith('> ')) { tokens.push({ type: 'blockquote', text: line.slice(2) }); i++; continue; }

    // Table (detect by | in first and second line)
    if (line.includes('|') && lines[i + 1]?.includes('---')) {
      const header = line.split('|').map(c => c.trim()).filter(Boolean);
      i += 2; // skip separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i]!.includes('|')) {
        rows.push(lines[i]!.split('|').map(c => c.trim()).filter(Boolean));
        i++;
      }
      tokens.push({ type: 'table', header, rows });
      continue;
    }

    // Unordered list
    const ulMatch = line.match(/^(\s*)[-*+] (.+)/);
    if (ulMatch) {
      tokens.push({ type: 'ul_item', text: ulMatch[2]!, depth: Math.floor((ulMatch[1]!.length) / 2) });
      i++; continue;
    }

    // Ordered list
    const olMatch = line.match(/^(\s*)(\d+)\. (.+)/);
    if (olMatch) {
      tokens.push({ type: 'ol_item', text: olMatch[3]!, depth: Math.floor((olMatch[1]!.length) / 2), num: parseInt(olMatch[2]!) });
      i++; continue;
    }

    // Blank line
    if (line.trim() === '') { tokens.push({ type: 'blank' }); i++; continue; }

    // Paragraph
    tokens.push({ type: 'paragraph', text: line }); i++;
  }

  return tokens;
}

function renderTokens(tokens: Token[]): React.JSX.Element[] {
  const elements: React.JSX.Element[] = [];
  let key = 0;
  let i = 0;

  while (i < tokens.length) {
    const tok = tokens[i]!;

    if (tok.type === 'h1') {
      elements.push(<h2 key={key++} className="text-base font-semibold text-stone-900 leading-snug tracking-tight mt-5 mb-2" dangerouslySetInnerHTML={{ __html: parseInline(tok.text) }} />);
    } else if (tok.type === 'h2') {
      elements.push(<h3 key={key++} className="text-sm font-semibold text-stone-800 leading-snug tracking-tight mt-4 mb-1.5" dangerouslySetInnerHTML={{ __html: parseInline(tok.text) }} />);
    } else if (tok.type === 'h3') {
      elements.push(<h4 key={key++} className="text-[13px] font-semibold text-stone-700 leading-snug mt-3 mb-1" dangerouslySetInnerHTML={{ __html: parseInline(tok.text) }} />);
    } else if (tok.type === 'hr') {
      elements.push(<hr key={key++} className="border-stone-200 my-4" />);
    } else if (tok.type === 'blockquote') {
      elements.push(
        <blockquote key={key++} className="border-l-2 border-stone-300 pl-4 my-2 text-sm text-stone-500 italic" dangerouslySetInnerHTML={{ __html: parseInline(tok.text) }} />
      );
    } else if (tok.type === 'code_block') {
      elements.push(
        <div key={key++} className="my-3 rounded-xl overflow-hidden border border-stone-200">
          {tok.lang && (
            <div className="bg-stone-100 px-3 py-1.5 text-[10px] text-stone-500 uppercase tracking-widest font-medium border-b border-stone-200">
              {tok.lang}
            </div>
          )}
          <pre className="bg-[#1a1a1a] text-stone-200 text-[12px] leading-relaxed px-4 py-3 overflow-x-auto font-mono whitespace-pre">{tok.code}</pre>
        </div>
      );
    } else if (tok.type === 'table') {
      elements.push(
        <div key={key++} className="my-3 overflow-x-auto rounded-xl border border-stone-200">
          <table className="w-full text-[12px]">
            <thead className="bg-stone-100/80">
              <tr>{tok.header.map((h, hi) => <th key={hi} className="text-left px-3 py-2 text-stone-600 font-semibold border-b border-stone-200" dangerouslySetInnerHTML={{ __html: parseInline(h) }} />)}</tr>
            </thead>
            <tbody>
              {tok.rows.map((row, ri) => (
                <tr key={ri} className={ri % 2 === 0 ? 'bg-white/60' : 'bg-stone-50/60'}>
                  {row.map((cell, ci) => <td key={ci} className="px-3 py-2 text-stone-700 border-b border-stone-100" dangerouslySetInnerHTML={{ __html: parseInline(cell) }} />)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    } else if (tok.type === 'ul_item') {
      // Collect consecutive ul items
      const items: Array<{ text: string; depth: number }> = [];
      while (i < tokens.length && tokens[i]!.type === 'ul_item') {
        const t = tokens[i]! as { type: 'ul_item'; text: string; depth: number };
        items.push({ text: t.text, depth: t.depth });
        i++;
      }
      elements.push(
        <ul key={key++} className="my-2 space-y-1">
          {items.map((item, ii) => (
            <li key={ii} className="flex gap-2 text-[13px] text-stone-700 leading-relaxed" style={{ marginLeft: item.depth * 16 }}>
              <span className="text-stone-400 shrink-0 mt-1 text-[8px]">&#9679;</span>
              <span dangerouslySetInnerHTML={{ __html: parseInline(item.text) }} />
            </li>
          ))}
        </ul>
      );
      continue;
    } else if (tok.type === 'ol_item') {
      const items: Array<{ text: string; depth: number; num: number }> = [];
      while (i < tokens.length && tokens[i]!.type === 'ol_item') {
        const t = tokens[i]! as { type: 'ol_item'; text: string; depth: number; num: number };
        items.push({ text: t.text, depth: t.depth, num: t.num });
        i++;
      }
      elements.push(
        <ol key={key++} className="my-2 space-y-1">
          {items.map((item, ii) => (
            <li key={ii} className="flex gap-2.5 text-[13px] text-stone-700 leading-relaxed" style={{ marginLeft: item.depth * 16 }}>
              <span className="text-stone-400 shrink-0 font-mono text-[11px] mt-0.5 min-w-[18px] text-right">{item.num}.</span>
              <span dangerouslySetInnerHTML={{ __html: parseInline(item.text) }} />
            </li>
          ))}
        </ol>
      );
      continue;
    } else if (tok.type === 'blank') {
      elements.push(<div key={key++} className="h-1" />);
    } else if (tok.type === 'paragraph') {
      elements.push(
        <p key={key++} className="text-[13px] text-stone-700 leading-relaxed my-1" dangerouslySetInnerHTML={{ __html: parseInline(tok.text) }} />
      );
    }

    i++;
  }

  return elements;
}

function MarkdownText({ text }: { text: string }) {
  const tokens = tokenize(text);
  const rendered = renderTokens(tokens);
  return <div className="md-root">{rendered}</div>;
}

/* ─── UI Components ─────────────────────────────────────────────────────── */

function ProcessingCard({ text }: { text: string }) {
  return (
    <div className="mt-4 mb-2 rounded-2xl bg-[#1a1a1a] px-6 py-5 w-full">
      <p className="text-[10px] tracking-widest uppercase text-stone-400 mb-3 processing-pulse">{text || 'Synthesizing response'}</p>
      <div className="flex gap-1.5">
        <span className="typing-dot w-1 h-1 rounded-full bg-stone-500 inline-block" />
        <span className="typing-dot w-1 h-1 rounded-full bg-stone-500 inline-block" />
        <span className="typing-dot w-1 h-1 rounded-full bg-stone-500 inline-block" />
      </div>
    </div>
  );
}

/* ─── Chat View ─────────────────────────────────────────────────────────── */

function ChatView() {
  const searchParams = useSearchParams();
  const agentId = searchParams.get('agent') ?? 'general';
  const sessionId = searchParams.get('session');
  const resetToken = searchParams.get('t');
  const agent = AGENTS[agentId];
  const agentLabel = agent?.label ?? 'Research Agent';

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [processingLabel, setProcessingLabel] = useState('');
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [exportOpen, setExportOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function exportChat(format: 'json' | 'csv' | 'pdf') {
    const filename = `chat-${agentLabel.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().slice(0, 10)}`;
    const completed = messages.filter(m => m.content !== '');
    setExportOpen(false);

    if (format === 'json') {
      const blob = new Blob([JSON.stringify({ agent: agentLabel, exportedAt: new Date().toISOString(), messages: completed }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `${filename}.json`; a.click();
      URL.revokeObjectURL(url);
    }

    if (format === 'csv') {
      const escape = (s: string) => `"${s.replace(/"/g, '""').replace(/\n/g, ' ')}"`;
      const rows = [['role', 'content'], ...completed.map(m => [m.role, m.content])];
      const csv = rows.map(r => r.map(escape).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `${filename}.csv`; a.click();
      URL.revokeObjectURL(url);
    }

    if (format === 'pdf') {
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${agentLabel} Chat</title><style>
        body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 24px;color:#1c1917;background:#fff}
        h1{font-size:18px;font-weight:700;margin-bottom:4px}
        .meta{font-size:11px;color:#78716c;margin-bottom:32px}
        .msg{margin-bottom:20px}
        .role{font-size:10px;text-transform:uppercase;letter-spacing:.1em;font-weight:600;margin-bottom:6px;color:#78716c}
        .role.user{color:#1c1917}
        .bubble{font-size:13px;line-height:1.65;white-space:pre-wrap}
        .bubble.user{background:#1a1a1a;color:#f5f5f4;padding:12px 16px;border-radius:12px}
        .bubble.assistant{color:#1c1917}
        @media print{body{margin:0}}
      </style></head><body>
        <h1>${agentLabel} — Chat Export</h1>
        <div class="meta">Exported ${new Date().toLocaleString()} · ${Math.ceil(completed.length / 2)} exchange(s)</div>
        ${completed.map(m => `<div class="msg"><div class="role ${m.role}">${m.role === 'user' ? 'You' : agentLabel}</div><div class="bubble ${m.role}">${m.content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div></div>`).join('')}
      </body></html>`;
      const win = window.open('', '_blank');
      if (win) { win.document.write(html); win.document.close(); win.focus(); win.print(); }
    }
  }

  // Load session from URL, or reset on new session / agent change
  useEffect(() => {
    if (sessionId && !resetToken) {
      const s = getSession(sessionId);
      if (s) { setMessages(s.messages); setCurrentSessionId(s.id); return; }
    }
    setMessages([]);
    setInput('');
    setCurrentSessionId(crypto.randomUUID());
  }, [agentId, sessionId, resetToken]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  async function sendMessage(text = input) {
    const content = text.trim();
    if (!content || loading) return;
    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto';

    const newMessages: Message[] = [...messages, { role: 'user', content }];
    setMessages(newMessages);

    const labels = ['Searching web sources', 'Analyzing context', 'Synthesizing response'];
    let li = 0;
    setProcessingLabel(labels[0]!);
    setLoading(true);
    const interval = setInterval(() => {
      li = Math.min(li + 1, labels.length - 1);
      setProcessingLabel(labels[li]!);
    }, 2500);
    setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, agentId }),
      });
      if (!res.body) throw new Error('No response');
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setMessages(prev => {
          const u = [...prev];
          u[u.length - 1] = { role: 'assistant', content: full };
          return u;
        });
      }
    } catch (err: any) {
      setMessages(prev => {
        const u = [...prev];
        u[u.length - 1] = { role: 'assistant', content: `Error: ${err.message}` };
        return u;
      });
    } finally {
      clearInterval(interval);
      setLoading(false);
      setProcessingLabel('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }

  // Auto-save session whenever messages change
  useEffect(() => {
    if (messages.length < 2 || loading) return;
    const completed = messages.filter(m => m.content !== '') as StoredMessage[];
    if (completed.length < 2) return;
    saveSession({
      id: currentSessionId,
      agentId,
      agentLabel: agent?.label ?? 'Research Agent',
      title: makeTitle(completed),
      preview: makePreview(completed),
      messages: completed,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  }, [messages, loading]); // eslint-disable-line

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  const placeholder = agent?.placeholder ?? 'Probe this research deeper...';

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between px-8 py-4 border-b border-stone-200/60 bg-[#f0ede8]/80 backdrop-blur">
        <div />
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold text-stone-800 tracking-tight">
            {agentLabel !== 'Research Agent' ? agentLabel : 'Research AI'}
          </span>
          <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-100 border border-emerald-200 rounded-full px-2 py-0.5 tracking-wide uppercase">
            <span className="w-1 h-1 rounded-full bg-emerald-500 inline-block" />
            Online
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative" ref={exportRef}>
            <button
              onClick={() => setExportOpen(o => !o)}
              disabled={messages.filter(m => m.content).length === 0}
              className="flex items-center gap-1.5 text-[11px] text-stone-500 hover:text-stone-700 border border-stone-300 hover:border-stone-400 rounded-lg px-3 py-1.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Export
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </button>
            {exportOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-36 bg-white border border-stone-200 rounded-xl shadow-lg py-1 z-50">
                {([
                  { label: 'PDF', fmt: 'pdf' as const, icon: '📄' },
                  { label: 'CSV', fmt: 'csv' as const, icon: '📊' },
                  { label: 'JSON', fmt: 'json' as const, icon: '{ }' },
                ] as { label: string; fmt: 'pdf' | 'csv' | 'json'; icon: string }[]).map(({ label, fmt, icon }) => (
                  <button
                    key={fmt}
                    onClick={() => exportChat(fmt)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-[12px] text-stone-600 hover:bg-stone-50 hover:text-stone-900 transition-colors text-left">
                    <span className="text-[11px] font-mono text-stone-400 w-6 text-center">{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="w-7 h-7 flex items-center justify-center text-stone-400 hover:text-stone-600 rounded-lg hover:bg-stone-200/60 transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>
            </svg>
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-6 py-8">

          {/* Empty state */}
          {messages.length === 0 && (
            <div className="pt-12">
              <p className="text-[10px] tracking-widest uppercase text-stone-400 font-medium mb-4">{agentLabel}</p>
              <p className="text-2xl font-semibold text-stone-800 mb-3 leading-snug tracking-tight">
                {agent ? `${agent.label}` : 'Research Agent'}
              </p>
              <p className="text-[13px] text-stone-500 leading-relaxed max-w-md mb-8">
                {agent?.description}. Ask anything — I give expert-level, research-backed answers.
              </p>
            </div>
          )}

          {/* Message thread */}
          <div className="space-y-8">
            {messages.map((msg, i) => (
              <div key={i} className="message-in">

                {/* User message */}
                {msg.role === 'user' && (
                  <div className="flex justify-end">
                    <div className="max-w-[85%]">
                      <div className="bg-[#1a1a1a] text-stone-100 rounded-2xl rounded-tr-sm px-4 py-3 text-[13px] leading-relaxed">
                        {msg.content}
                      </div>
                    </div>
                  </div>
                )}

                {/* Assistant message */}
                {msg.role === 'assistant' && msg.content !== '' && (
                  <div className="flex gap-3 items-start">
                    <div className="w-7 h-7 rounded-full bg-stone-200 border border-stone-300 flex items-center justify-center shrink-0 mt-0.5">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#57534e" strokeWidth="2">
                        <rect x="3" y="3" width="7" height="7" rx="1"/>
                        <rect x="14" y="3" width="7" height="7" rx="1"/>
                        <rect x="14" y="14" width="7" height="7" rx="1"/>
                        <rect x="3" y="14" width="7" height="7" rx="1"/>
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <p className="text-[10px] tracking-widest uppercase text-stone-400 font-medium mb-2">{agentLabel}</p>
                      <MarkdownText text={msg.content} />
                    </div>
                  </div>
                )}

              </div>
            ))}
          </div>

          {/* Processing card */}
          {loading && (
            <div className="mt-8">
              <ProcessingCard text={processingLabel} />
            </div>
          )}

          <div ref={bottomRef} className="h-6" />
        </div>
      </div>

      {/* Input bar */}
      <div className="shrink-0 px-6 pb-5 pt-2 border-t border-stone-200/50">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-end gap-3 bg-white/80 border border-stone-200 rounded-2xl px-4 py-3 shadow-sm focus-within:border-stone-300 focus-within:shadow-md transition-all">
            <button className="shrink-0 w-7 h-7 rounded-full border border-stone-200 flex items-center justify-center text-stone-400 hover:text-stone-600 transition-colors mb-0.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
              </svg>
            </button>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              rows={1}
              className="flex-1 bg-transparent text-[13px] text-stone-700 placeholder-stone-400 focus:outline-none resize-none leading-relaxed"
              style={{ minHeight: '24px', maxHeight: '140px' }}
              onInput={e => {
                const t = e.target as HTMLTextAreaElement;
                t.style.height = 'auto';
                t.style.height = Math.min(t.scrollHeight, 140) + 'px';
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all mb-0.5 ${
                loading || !input.trim()
                  ? 'bg-stone-100 text-stone-300 cursor-not-allowed'
                  : 'bg-[#1a1a1a] text-white hover:bg-stone-800 active:scale-95'
              }`}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
              </svg>
            </button>
          </div>
          <div className="flex justify-between mt-2 px-1">
            <p className="text-[10px] text-stone-400 tracking-widest uppercase">Enter to send · Shift+Enter for newline</p>
            <p className="text-[10px] text-stone-400 tracking-widest uppercase">{loading ? 'Processing...' : messages.length > 0 ? `${Math.ceil(messages.length / 2)} exchange${messages.length > 2 ? 's' : ''}` : 'New session'}</p>
          </div>
        </div>
      </div>

    </div>
  );
}

/* ─── Page ──────────────────────────────────────────────────────────────── */

export default function Home() {
  return (
    <div className="flex h-screen bg-[#f0ede8] overflow-hidden">
      <Sidebar />
      <Suspense fallback={<div className="flex-1 bg-[#f0ede8]" />}>
        <ChatView />
      </Suspense>
    </div>
  );
}
