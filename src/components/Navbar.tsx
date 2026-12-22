import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Calendar,
  ChevronDown,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { CustomerAccount, PageRoute } from '../types/marketplace';
import { KaamifyLogo } from './KaamifyLogo';
import { EASE_OUT_SNAPPY, SPRING_MODAL, SPRING_SNAPPY } from './MotionPrimitives';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenAi: () => void;
  onSignOut: () => Promise<void>;
  account: CustomerAccount;
  bookingCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

function getInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return 'K';
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  onOpenAi,
  onSignOut,
  account,
  bookingCount,
  theme,
  onToggleTheme,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [profileMenuOpen]);

  const navItems: {
    label: string;
    shortLabel: string;
    route: PageRoute;
    matchNames: PageRoute['name'][];
  }[] = [
    { label: 'Home', shortLabel: 'Home', route: { name: 'home' }, matchNames: ['home'] },
    {
      label: 'Explore Services',
      shortLabel: 'Services',
      route: { name: 'services', initialGroup: 'all' },
      matchNames: ['services', 'service-detail'],
    },
    {
      label: 'Find Professionals',
      shortLabel: 'Pros',
      route: { name: 'professionals' },
      matchNames: ['professionals', 'professional-profile'],
    },
    {
      label: 'Self Help',
      shortLabel: 'Self Help',
      route: { name: 'rentals' },
      matchNames: ['rentals', 'rental-detail'],
    },
    {
      label: 'How It Works',
      shortLabel: 'Guide',
      route: { name: 'how-it-works' },
      matchNames: ['how-it-works'],
    },
    { label: 'About Us', shortLabel: 'About', route: { name: 'about' }, matchNames: ['about'] },
    { label: 'Contact', shortLabel: 'Contact', route: { name: 'contact' }, matchNames: ['contact'] },
    { label: 'Survey', shortLabel: 'Survey', route: { name: 'survey' }, matchNames: ['survey'] },
  ];

  const handleGo = (route: PageRoute) => {
    setMobileOpen(false);
    setProfileMenuOpen(false);
    onNavigate(route);
  };

  const handleLogoutClick = async () => {
    setProfileMenuOpen(false);
    setMobileOpen(false);
    await onSignOut();
    onNavigate({ name: 'home' });
  };

  const isDark = theme === 'dark';
  const initials = getInitials(account.name || account.email);
  const firstName = (account.name || 'Account').trim().split(/\s+/)[0];

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-1 pointer-events-none">
      <div className="pointer-events-auto max-w-7xl mx-auto bg-white/95 dark:bg-[#0B1728]/95 backdrop-blur-md border border-[#0E2440]/12 dark:border-slate-700/70 rounded-2xl shadow-[0_4px_0_rgba(199,213,232,0.55),0_12px_28px_-10px_rgba(16,47,82,0.18)] dark:shadow-[0_4px_0_#050C17,0_14px_28px_-10px_rgba(0,0,0,0.65)] transition-colors">
        <div className="px-3.5 sm:px-5 xl:px-6 h-16 flex items-center justify-between gap-2 xl:gap-4">
          {/* Brand Zone */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleGo({ name: 'home' });
            }}
            className="focus-visible:outline-[#0E76BD] rounded-md shrink-0"
            aria-label="Kaamify Home"
          >
            <KaamifyLogo variant={isDark ? 'light' : 'dark'} />
          </a>

          {/* Primary Navigation Links */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-2.5 lg:gap-3 xl:gap-4 text-xs xl:text-sm font-medium text-[#202B38]/80 dark:text-slate-300"
          >
            {navItems.map((item) => {
              const isActive = item.matchNames.includes(currentRoute.name);
              const hideOnNarrowTablet =
                item.route.name === 'survey' || item.route.name === 'how-it-works';
              return (
                <a
                  key={item.label}
                  href={`#${item.route.name}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleGo(item.route);
                  }}
                  className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                    hideOnNarrowTablet ? 'hidden lg:inline-block' : ''
                  } ${
                    isActive
                      ? 'text-[#0E2440] dark:text-white font-semibold'
                      : 'hover:text-[#0E2440] dark:hover:text-white'
                  }`}
                >
                  <span className="xl:hidden">{item.shortLabel}</span>
                  <span className="hidden xl:inline">{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      transition={SPRING_SNAPPY}
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#0E76BD] to-[#0D8A7E] dark:from-[#5BA8DF] dark:to-[#4CC3B7]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Auth, Theme Switch & Primary CTA Zone */}
          <div className="hidden md:flex items-center gap-1.5 xl:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={isDark}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="btn-3d-surface px-2.5 xl:px-3 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#F2985A]" aria-hidden="true" />
                  <span className="hidden xl:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#0E76BD]" aria-hidden="true" />
                  <span className="hidden xl:inline">Dark</span>
                </>
              )}
            </button>

            <motion.button
              type="button"
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_SNAPPY}
              onClick={onOpenAi}
              className="btn-3d-amber cta-shimmer no-css-lift px-2.5 xl:px-3.5 py-2 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-white" aria-hidden="true" />
              <span>Ask AI</span>
            </motion.button>

            {account.isSignedIn ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  className="btn-3d-surface pl-1.5 pr-2.5 py-1.5 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-100 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {account.photoURL ? (
                    <img
                      src={account.photoURL}
                      alt={account.name}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-lg object-cover border border-[#092B50]/15"
                    />
                  ) : (
                    <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#0879D9] to-[#0B9B9A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                      {initials}
                    </span>
                  )}
                  <span className="max-w-[90px] truncate">{firstName}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#202B38]/60 dark:text-slate-400" aria-hidden="true" />
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, scale: 0.94, y: -6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -4 }}
                      transition={SPRING_MODAL}
                      style={{ transformOrigin: 'top right' }}
                      className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-[#0F1D32] border border-[#092B50]/12 dark:border-slate-700 shadow-xl py-2 z-50 overflow-hidden"
                    >
                    <div className="px-4 py-2.5 border-b border-[#092B50]/8 dark:border-slate-700/70">
                      <p className="text-sm font-bold text-[#092B50] dark:text-white truncate">
                        {account.name || 'Kaamify Member'}
                      </p>
                      <p className="text-[11px] text-[#202B38]/65 dark:text-slate-400 truncate">
                        {account.email}
                      </p>
                      {account.authMode === 'firebase-email' && account.emailVerified === false && (
                        <p className="text-[10px] font-semibold text-[#E06D22] dark:text-[#F2985A] mt-1">
                          Email verification pending
                        </p>
                      )}
                    </div>

                    <div className="py-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleGo({ name: 'account', tab: 'profile' })}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-[#092B50] dark:text-slate-100 hover:bg-[#F6FAFD] dark:hover:bg-[#162944] inline-flex items-center gap-2.5 cursor-pointer"
                      >
                        <User className="w-4 h-4 text-[#0879D9] dark:text-[#5BA8DF]" aria-hidden="true" />
                        <span>My Account</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleGo({ name: 'account', tab: 'bookings' })}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-[#092B50] dark:text-slate-100 hover:bg-[#F6FAFD] dark:hover:bg-[#162944] inline-flex items-center justify-between cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Calendar className="w-4 h-4 text-[#0B9B9A] dark:text-[#4CC3B7]" aria-hidden="true" />
                          <span>My Bookings</span>
                        </span>
                        {bookingCount > 0 && (
                          <span className="text-[11px] font-mono tabular-nums text-[#0879D9] dark:text-[#5BA8DF]">
                            {bookingCount}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleGo({ name: 'account', tab: 'saved' })}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-[#092B50] dark:text-slate-100 hover:bg-[#F6FAFD] dark:hover:bg-[#162944] inline-flex items-center gap-2.5 cursor-pointer"
                      >
                        <Bookmark className="w-4 h-4 text-[#FF851B]" aria-hidden="true" />
                        <span>Saved Items</span>
                      </button>
                    </div>

                    <div className="pt-1 border-t border-[#092B50]/8 dark:border-slate-700/70">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => void handleLogoutClick()}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/35 inline-flex items-center gap-2.5 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" aria-hidden="true" />
                        <span>Log Out</span>
                      </button>
                    </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleGo({ name: 'login' })}
                className="btn-3d-surface px-2.5 xl:px-3 py-2 rounded-xl text-xs font-semibold text-[#092B50] dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-[#0879D9] dark:text-[#5BA8DF]" aria-hidden="true" />
                <span className="xl:hidden">Log In</span>
                <span className="hidden xl:inline">Log In / Sign Up</span>
              </button>
            )}

            <motion.button
              type="button"
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_SNAPPY}
              onClick={() => handleGo({ name: 'book' })}
              className="btn-3d-teal cta-shimmer no-css-lift px-3 xl:px-4 py-2 text-xs xl:text-sm font-semibold text-white rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="xl:hidden">Book</span>
              <span className="hidden xl:inline">Book a Service</span>
            </motion.button>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={isDark}
              className="btn-3d-surface p-2 rounded-xl text-[#0E2440] dark:text-slate-100 cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#F2985A]" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-[#0E76BD]" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenAi}
              aria-label="Open Kaamify AI Concierge"
              className="btn-3d-amber px-2.5 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-white" aria-hidden="true" />
              <span>AI</span>
            </button>
            <button
              type="button"
              onClick={() => handleGo({ name: 'book' })}
              className="btn-3d-teal px-2.5 py-2 text-xs font-semibold text-white rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="btn-3d-surface p-2 rounded-xl text-[#0E2440] dark:text-slate-100 cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="mobile-drawer"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: EASE_OUT_SNAPPY }}
              className="md:hidden border-t border-[#0E2440]/10 dark:border-slate-700/70 px-4 py-4 space-y-1"
            >
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
              {navItems.map((item) => {
                const isActive = item.matchNames.includes(currentRoute.name);
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleGo(item.route)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#F6FAFD] dark:bg-[#162944] text-[#0E2440] dark:text-white font-semibold'
                        : 'text-[#202B38] dark:text-slate-200 hover:bg-[#F6FAFD] dark:hover:bg-[#13233B]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAi();
                }}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#0E76BD] dark:text-[#5BA8DF] hover:bg-slate-100 dark:hover:bg-[#13233B] transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#E06D22] dark:text-[#F2985A]" aria-hidden="true" />
                <span>Kaamify AI Concierge</span>
              </button>
            </nav>

            <div className="pt-3 mt-3 border-t border-[#0E2440]/10 dark:border-slate-700/70 space-y-2.5">
              {account.isSignedIn ? (
                <>
                  <div className="flex items-center gap-2.5 px-2">
                    {account.photoURL ? (
                      <img
                        src={account.photoURL}
                        alt={account.name}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-lg object-cover border border-[#092B50]/15"
                      />
                    ) : (
                      <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0879D9] to-[#0B9B9A] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {initials}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#092B50] dark:text-white truncate">
                        {account.name}
                      </p>
                      <p className="text-xs text-[#202B38]/65 dark:text-slate-400 truncate">
                        {account.email}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleGo({ name: 'account', tab: 'profile' })}
                      className="btn-3d-surface py-2 px-3 rounded-xl text-[#0E2440] dark:text-slate-100 text-xs font-semibold cursor-pointer"
                    >
                      My Account
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGo({ name: 'account', tab: 'bookings' })}
                      className="btn-3d-surface py-2 px-3 rounded-xl text-[#0E2440] dark:text-slate-100 text-xs font-semibold cursor-pointer"
                    >
                      My Bookings ({bookingCount})
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleLogoutClick()}
                    className="w-full py-2 px-3 rounded-xl border border-red-200 dark:border-red-800/70 bg-red-50/70 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Log Out</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => handleGo({ name: 'login' })}
                  className="btn-3d-primary w-full py-2.5 px-4 rounded-xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Log In / Sign Up</span>
                </button>
              )}
            </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
