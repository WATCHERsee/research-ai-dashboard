'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

interface SidebarProps {
  onNewSession?: () => void;
}

export default function Sidebar({ onNewSession }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  function handleNewSession() {
    onNewSession?.();
    router.push(`/?t=${Date.now()}`);
  }

  const navItems = [
    {
      label: 'Workspace',
      href: '/workspace',
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>
        </svg>
      ),
    },
    {
      label: 'History',
      href: '/history',
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>
        </svg>
      ),
    },
    {
      label: 'Library',
      href: '/library',
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
        </svg>
      ),
    },
    {
      label: 'Settings',
      href: '/settings',
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="3"/>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
        </svg>
      ),
    },
  ];

  return (
    <aside className="w-[220px] shrink-0 bg-[#111110] flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 pt-6 pb-4">
        <Link href="/" className="flex items-center gap-2.5 mb-1 hover:opacity-80 transition-opacity">
          <div className="w-6 h-6 rounded-md bg-stone-700 flex items-center justify-center shrink-0">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#d6d3d1" strokeWidth="2.5">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-stone-100 tracking-tight">Research AI</span>
        </Link>
        <p className="text-[10px] text-stone-600 tracking-widest uppercase pl-0.5">AI Assistant</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5">
        {navItems.map(({ label, href, icon }) => {
            const isActive =
            (label === 'Workspace' && pathname === '/workspace') ||
            (label === 'History'   && pathname === '/history')   ||
            (label === 'Library'   && pathname === '/library')   ||
            (label === 'Settings'  && pathname === '/settings');
          return (
            <Link
              key={label}
              href={href}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-[13px] ${
                isActive
                  ? 'bg-stone-800/70 text-stone-200'
                  : 'text-stone-500 hover:text-stone-300 hover:bg-stone-800/40'
              }`}>
              <span className={isActive ? 'text-stone-400' : 'text-stone-600'}>{icon}</span>
              {label}
            </Link>
          );
        })}
      </nav>

      {/* New Session */}
      <div className="px-4 py-3 border-t border-stone-800/60">
        <button
          onClick={handleNewSession}
          className="w-full flex items-center gap-2 text-[12px] font-medium text-stone-400 hover:text-stone-200 hover:bg-stone-800/60 rounded-lg py-2 px-3 transition-colors">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Session
        </button>
      </div>

      {/* User */}
      <div className="px-4 py-4 border-t border-stone-800/60 flex items-center gap-3">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-stone-500 to-stone-700 flex items-center justify-center shrink-0">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#d6d3d1" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-stone-300 truncate">Alex Hunter</p>
          <p className="text-[10px] text-stone-600 truncate">Free Plan</p>
        </div>
      </div>
    </aside>
  );
}
