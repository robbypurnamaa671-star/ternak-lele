import { NavLink } from 'react-router-dom';
import { BookOpen, Fish, Home, User, Wheat } from 'lucide-react';

export const TABS = [
  { to: '/', label: 'Beranda', icon: Home },
  { to: '/belajar', label: 'Belajar', icon: BookOpen },
  { to: '/budidaya', label: 'Budidaya', icon: Fish },
  { to: '/panen', label: 'Panen', icon: Wheat },
  { to: '/profil', label: 'Profil', icon: User },
] as const;

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Navigasi utama">
      <div className="inner">
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} replace className={({ isActive }) => (isActive ? 'active' : undefined)}>
            {({ isActive }) => (
              <>
                <span className="nav-pill">
                  <Icon size={21} strokeWidth={isActive ? 2.4 : 2} />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
