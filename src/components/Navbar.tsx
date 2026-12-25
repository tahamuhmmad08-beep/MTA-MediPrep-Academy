import React, { useState } from 'react';
import { Menu, X, LogOut, ShieldCheck, UserCircle2 } from 'lucide-react';
import { ACADEMY_NAME, AppView, LOGO_URL } from '../types';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  user: { uid: string; email: string | null; displayName: string | null } | null;
  isAdmin: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenProfile: () => void;
  authLoading: boolean;
  academyName?: string;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'notes', label: 'Notes' },
  { id: 'chapters', label: 'Chapter Tests' },
  { id: 'mocks', label: 'Mock Tests' },
  { id: 'daily', label: 'Daily Quiz' },
  { id: 'results', label: 'Results' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  user,
  isAdmin,
  onSignIn,
  onSignOut,
  onOpenProfile,
  authLoading,
  academyName = ACADEMY_NAME,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-[#041B35]/95 backdrop-blur-md border-b border-[#0E3356]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand lockup (single line) */}
        <button
          onClick={() => handleNav('home')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4BE3B] rounded-lg"
        >
          <img
            src={LOGO_URL}
            alt="MTA MediPrep Academy Logo"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover ring-1 ring-[#F4BE3B]/60 shrink-0"
          />
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-white whitespace-nowrap">
            {academyName}
          </span>
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4BE3B] rounded ${
                  active ? 'text-[#F4BE3B]' : 'text-[#CBD8E6] hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#F4BE3B]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action area */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-2">
              {isAdmin && (
                <button
                  onClick={() => handleNav('owner')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    activeView === 'owner'
                      ? 'bg-[#F4BE3B] text-[#041B35]'
                      : 'bg-[#0B4354] text-[#F4BE3B] hover:bg-[#11596E]'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin Panel
                </button>
              )}
              <button
                onClick={onOpenProfile}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-white bg-white/10 hover:bg-white/15 transition-colors whitespace-nowrap shrink-0 max-w-[160px]"
                title={user.email || 'Student profile'}
              >
                <UserCircle2 className="w-4 h-4 shrink-0 text-[#F4BE3B]" />
                <span className="truncate">{user.displayName || 'Student'}</span>
              </button>
              <button
                onClick={onSignOut}
                className="p-2 rounded-lg text-[#CBD8E6] hover:text-white hover:bg-white/10 transition-colors shrink-0"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onSignIn}
              disabled={authLoading}
              className="px-4 py-2 rounded-lg bg-[#F4BE3B] text-[#041B35] text-xs font-bold hover:bg-[#F8D26E] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {authLoading ? 'Loading…' : 'Sign In'}
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10 shrink-0"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#041B35] border-t border-[#0E3356] px-4 pb-5 pt-3 space-y-1">
          <button
            onClick={() => handleNav('home')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeView === 'home' ? 'bg-[#0B4354] text-[#F4BE3B]' : 'text-[#CBD8E6] hover:bg-white/5'
            }`}
          >
            Home
          </button>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                activeView === item.id ? 'bg-[#0B4354] text-[#F4BE3B]' : 'text-[#CBD8E6] hover:bg-white/5'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => handleNav('about')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeView === 'about' ? 'bg-[#0B4354] text-[#F4BE3B]' : 'text-[#CBD8E6] hover:bg-white/5'
            }`}
          >
            About & SEO Guide
          </button>
          {isAdmin && (
            <button
              onClick={() => handleNav('owner')}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold ${
                activeView === 'owner' ? 'bg-[#F4BE3B] text-[#041B35]' : 'text-[#F4BE3B] hover:bg-white/5'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Panel
            </button>
          )}
          <div className="pt-3 mt-2 border-t border-[#0E3356] flex flex-col gap-2">
            {user ? (
              <>
                <button
                  onClick={() => {
                    onOpenProfile();
                    setMobileOpen(false);
                  }}
                  className="w-full px-3 py-2.5 rounded-lg bg-white/10 text-white text-sm font-medium text-left"
                >
                  Profile: {user.displayName || user.email}
                </button>
                <button
                  onClick={() => {
                    onSignOut();
                    setMobileOpen(false);
                  }}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#D62839]/20 text-red-200 text-sm font-medium text-left"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  onSignIn();
                  setMobileOpen(false);
                }}
                className="w-full px-4 py-2.5 rounded-lg bg-[#F4BE3B] text-[#041B35] text-sm font-bold"
              >
                Sign In with Google
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
