'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useFavorites } from '@/context/FavoritesContext';
import {
  Tv,
  Home,
  Globe,
  Search,
  Star,
  Calendar,
  Menu,
  X,
} from 'lucide-react';
import styles from './Navbar.module.css';

const NAV_ITEMS = [
  { href: '/', label: 'Home', Icon: Home },
  { href: '/browse', label: 'Browse', Icon: Globe },
  { href: '/search', label: 'Search', Icon: Search },
  { href: '/favorites', label: 'Favorites', Icon: Star },
  { href: '/schedule', label: 'Schedule', Icon: Calendar },
];

export default function Navbar() {
  const pathname = usePathname();
  const { count } = useFavorites();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <nav className={styles.navbar} id="main-navbar">
        <div className={styles.inner}>
          {/* Logo */}
          <Link href="/" className={styles.logo}>
            <div className={styles.logoIcon}>
              <Tv size={22} />
            </div>
            <span className={styles.logoText}>Global<span className={styles.logoAccent}>TV</span></span>
          </Link>

          {/* Desktop Nav */}
          <ul className={styles.navLinks}>
            {NAV_ITEMS.map(({ href, label, Icon }) => {
              const isActive = pathname === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className={`${styles.navLink} ${isActive ? styles.active : ''}`}
                    id={`nav-${label.toLowerCase()}`}
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                    {label === 'Favorites' && count > 0 && (
                      <span className={styles.badge}>{count}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right side */}
          <div className={styles.rightSection}>
            <Link href="/search" className={`${styles.searchBtn} hide-mobile`} id="nav-search-btn">
              <Search size={18} />
            </Link>

            {/* Mobile hamburger */}
            <button
              className={`${styles.menuBtn} hide-desktop hide-tablet`}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              id="mobile-menu-toggle"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className={styles.mobileOverlay} onClick={() => setMobileOpen(false)}>
          <div className={styles.mobileMenu} onClick={(e) => e.stopPropagation()}>
            {NAV_ITEMS.map(({ href, label, Icon }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`${styles.mobileLink} ${isActive ? styles.active : ''}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={20} />
                  <span>{label}</span>
                  {label === 'Favorites' && count > 0 && (
                    <span className={styles.badge}>{count}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Bottom Tabs */}
      <div className={`${styles.bottomTabs} hide-desktop hide-tablet`}>
        {NAV_ITEMS.slice(0, 5).map(({ href, label, Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`${styles.bottomTab} ${isActive ? styles.bottomTabActive : ''}`}
            >
              <Icon size={20} />
              <span>{label}</span>
              {label === 'Favorites' && count > 0 && (
                <span className={styles.bottomBadge}>{count}</span>
              )}
            </Link>
          );
        })}
      </div>
    </>
  );
}
