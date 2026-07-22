import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  History,
  Users,
  Network,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../utils/cn';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Investments', path: '/investments', icon: TrendingUp },
  { name: 'Daily ROI', path: '/roi-history', icon: History },
  { name: 'Referral Income', path: '/referral-income', icon: Users },
  { name: 'Referral Tree', path: '/referral-tree', icon: Network },
  { name: 'My Profile', path: '/profile', icon: User },
];

export const Sidebar = ({ isCollapsed, toggleCollapse, isMobileOpen, closeMobile }) => {
  const { user, logout } = useAuth();

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-50 flex flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 transition-all duration-300 ease-in-out',
          // Desktop collapsed width vs expanded width
          isCollapsed ? 'w-20' : 'w-64',
          // Mobile responsive slide-in
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-brand-600 font-bold text-lg shadow-sm">
              <ShieldCheck className="h-6 w-6 text-emerald-400" />
            </div>
            {!isCollapsed && (
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white truncate">
                Enterprise ROI
              </span>
            )}
          </div>

          {/* Desktop collapse toggle button */}
          <button
            onClick={toggleCollapse}
            className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMobile}
                className={({ isActive }) =>
                  cn(
                    'flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 group',
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-brand-600 dark:text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100',
                    isCollapsed && 'justify-center px-2'
                  )
                }
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className={cn('h-5 w-5 shrink-0 transition-transform group-hover:scale-105', !isCollapsed && 'mr-3')} />
                {!isCollapsed && <span className="truncate">{item.name}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* User Profile & Logout Section */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800">
          <div
            className={cn(
              'flex items-center rounded-xl p-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800',
              isCollapsed ? 'justify-center' : 'justify-between'
            )}
          >
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 font-semibold text-sm">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              {!isCollapsed && (
                <div className="flex flex-col truncate">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{user?.name}</span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user?.email}</span>
                </div>
              )}
            </div>

            {!isCollapsed && (
              <button
                onClick={logout}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-colors"
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
