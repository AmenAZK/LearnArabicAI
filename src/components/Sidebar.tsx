'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const navItems = [
  { href: '/dashboard', icon: 'dashboard', label: 'Tableau de bord' },
  { href: '/add-words', icon: 'add_circle', label: 'Ajouter des mots' },
  { href: '/groups', icon: 'group', label: 'Groupes' },
  { href: '/quiz', icon: 'quiz', label: 'Quiz' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="hidden md:flex flex-col p-6 space-y-4 h-screen w-64 bg-surface-container-low border-r-0 fixed left-0 top-0 z-40">
      <div className="mb-10 px-2">
        <h1 className="font-headline font-black text-on-surface text-xl tracking-tighter">
          Arab Quran
        </h1>
        <p className="text-[10px] uppercase tracking-widest text-on-surface-variant mt-1 font-semibold">
          Vocabulaire Arabe Avancé
        </p>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-lowest/50 hover:translate-x-1'
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="pt-6 border-t border-outline-variant/10">
        <Link
          href="/quiz"
          className="w-full py-3 px-4 primary-gradient text-on-primary rounded-xl font-semibold text-sm shadow-lg mb-6 block text-center"
        >
          Commencer le Quiz
        </Link>
        <div className="space-y-1">
          {user && (
            <div className="flex items-center gap-3 px-4 py-2 text-on-surface-variant text-sm">
              <span className="material-symbols-outlined">person</span>
              {user.name}
            </div>
          )}
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-2 text-on-surface-variant text-sm hover:translate-x-1 transition-transform w-full text-left"
          >
            <span className="material-symbols-outlined">logout</span>
            Déconnexion
          </button>
        </div>
      </div>
    </aside>
  );
}
