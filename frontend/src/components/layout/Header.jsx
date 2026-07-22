import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Bell, User as UserIcon, Wallet } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency } from '../../utils/formatters';

const pageTitles = {
  '/dashboard': 'Overview Dashboard',
  '/investments': 'Investments Portfolio',
  '/roi-history': 'Daily ROI Payouts',
  '/referral-income': 'Referral Earnings',
  '/referral-tree': 'Multi-Level Referral Tree',
  '/profile': 'User Profile & Wallet',
};

export const Header = ({ onOpenMobile }) => {
  const location = useLocation();
  const { user } = useAuth();
  const currentTitle = pageTitles[location.pathname] || 'Dashboard';

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 px-4 sm:px-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
      {/* Mobile Hamburger Toggle & Title */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onOpenMobile}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
          aria-label="Open Mobile Drawer"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex flex-col">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {currentTitle}
          </h1>
        </div>
      </div>

      {/* Header Actions & Quick Wallet Balance Pill */}
      <div className="flex items-center space-x-3">
        {/* Quick Balance Pill */}
        <div className="hidden sm:flex items-center space-x-2 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5 border border-slate-200 dark:border-slate-700">
          <Wallet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Wallet:</span>
          <span className="text-xs font-bold text-slate-900 dark:text-emerald-400">
            {formatCurrency(user?.walletBalance || 0)}
          </span>
        </div>

        {/* Notifications */}
        <button className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors relative">
          <Bell className="h-4 w-4" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
        </button>

        {/* User Badge */}
        <div className="flex items-center space-x-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-white dark:bg-brand-600 text-xs font-bold">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <span className="hidden md:inline text-xs font-semibold text-slate-800 dark:text-slate-200">
            {user?.name?.split(' ')[0]}
          </span>
        </div>
      </div>
    </header>
  );
};
