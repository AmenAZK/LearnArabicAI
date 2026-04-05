'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/dashboard', icon: 'home', label: 'Accueil' },
  { href: '/add-words', icon: 'add_box', label: 'Ajouter' },
  { href: '/groups', icon: 'hub', label: 'Groupes' },
  { href: '/quiz', icon: 'menu_book', label: 'Quiz' },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-6 pb-8 pt-4 bg-surface/80 backdrop-blur-xl rounded-t-3xl shadow-[0_-12px_40px_rgba(47,51,50,0.06)]">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center px-5 py-2 transition-all scale-90 active:scale-100 ${
              isActive
                ? 'bg-primary text-white rounded-xl'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            <span
              className="material-symbols-outlined"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
            >
              {item.icon}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest mt-1">
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
