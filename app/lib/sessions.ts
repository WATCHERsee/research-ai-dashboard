export interface StoredMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface Session {
  id: string;
  agentId: string;
  agentLabel: string;
  title: string;
  preview: string;
  messages: StoredMessage[];
  createdAt: number;
  updatedAt: number;
}

const KEY = 'research_ai_sessions';

export function getSessions(): Session[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Session[];
  } catch {
    return [];
  }
}

export function getSession(id: string): Session | null {
  return getSessions().find(s => s.id === id) ?? null;
}

export function saveSession(session: Session): void {
  const all = getSessions().filter(s => s.id !== session.id);
  all.unshift(session); // newest first
  localStorage.setItem(KEY, JSON.stringify(all.slice(0, 100))); // cap at 100
}

export function deleteSession(id: string): void {
  const all = getSessions().filter(s => s.id !== id);
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function clearSessions(): void {
  localStorage.removeItem(KEY);
}

export function makeTitle(messages: StoredMessage[]): string {
  const first = messages.find(m => m.role === 'user')?.content ?? 'New session';
  return first.length > 60 ? first.slice(0, 60).trimEnd() + '…' : first;
}

export function makePreview(messages: StoredMessage[]): string {
  const last = [...messages].reverse().find(m => m.role === 'assistant')?.content ?? '';
  const plain = last.replace(/#{1,3} /g, '').replace(/\*\*/g, '').replace(/\n/g, ' ');
  return plain.length > 100 ? plain.slice(0, 100).trimEnd() + '…' : plain;
}

export function formatRelative(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  if (d < 7) return `${d}d ago`;
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
