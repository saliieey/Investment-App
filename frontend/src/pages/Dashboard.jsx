import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Wallet,
  TrendingUp,
  History,
  Users,
  DollarSign,
  ArrowUpRight,
  Copy,
  Check,
  PlusCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Link } from 'react-router-dom';

export const Dashboard = () => {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  // Fetch overview metrics
  const { data: walletOverview, isLoading: isWalletLoading } = useQuery({
    queryKey: ['walletOverview'],
    queryFn: () => api.get('/wallet/overview'),
  });

  const { data: investmentSummary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['investmentSummary'],
    queryFn: () => api.get('/investments/summary'),
  });

  const { data: recentInvestments, isLoading: isInvestmentsLoading } = useQuery({
    queryKey: ['recentInvestments'],
    queryFn: () => api.get('/investments?page=1&limit=5'),
  });

  const { data: recentTransactions, isLoading: isTransactionsLoading } = useQuery({
    queryKey: ['recentTransactions'],
    queryFn: () => api.get('/wallet/transactions?page=1&limit=5'),
  });

  const copyReferralLink = () => {
    const link = `${window.location.origin}/register?ref=${user?.referralCode}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Sample analytics datasets for Recharts
  const chartData = [
    { month: 'Jan', roi: 120, investment: 1000 },
    { month: 'Feb', roi: 240, investment: 1500 },
    { month: 'Mar', roi: 450, investment: 2500 },
    { month: 'Apr', roi: 680, investment: 3200 },
    { month: 'May', roi: 920, investment: 4500 },
    { month: 'Jun', roi: 1250, investment: 6000 },
    { month: 'Jul', roi: 1680, investment: 8000 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome Header Card */}
      <Card className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white border-0 shadow-elevated p-4 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-lg sm:text-2xl font-bold tracking-tight text-white leading-snug">
              Welcome back, {user?.name}! 👋
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Your daily 1.5% ROI package is active. Track growth and multi-level team commissions.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0 pt-1 sm:pt-0">
            <div className="flex items-center justify-between sm:justify-start space-x-2 bg-white/10 backdrop-blur-md rounded-xl px-3.5 py-2 border border-white/10 text-xs w-full sm:w-auto">
              <span className="text-slate-300 font-medium">Ref Code:</span>
              <div className="flex items-center space-x-1.5">
                <span className="font-mono font-bold text-emerald-400">{user?.referralCode}</span>
                <button
                  onClick={copyReferralLink}
                  className="p-1 hover:text-emerald-400 transition-colors"
                  title="Copy Referral Link"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Link to="/investments" className="w-full sm:w-auto">
              <Button variant="primary" className="w-full sm:w-auto bg-brand-600 hover:bg-brand-500 text-white font-semibold whitespace-nowrap py-2.5 sm:py-2">
                <PlusCircle className="mr-2 h-4 w-4 shrink-0" /> New Investment
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* 5 Statistics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Wallet Balance Card */}
        <Card className="hover:border-brand-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Wallet Balance</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            {isWalletLoading ? (
              <Skeleton className="h-7 w-28" />
            ) : (
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {formatCurrency(walletOverview?.data?.walletBalance || user?.walletBalance || 0)}
              </h3>
            )}
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1 inline-block">Available for payout</span>
          </div>
        </Card>

        {/* Total Investment Card */}
        <Card className="hover:border-brand-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Investment</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            {isWalletLoading ? (
              <Skeleton className="h-7 w-28" />
            ) : (
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {formatCurrency(walletOverview?.data?.totalInvested || 0)}
              </h3>
            )}
            <span className="text-[11px] text-emerald-600 font-medium mt-1 inline-block">Active packages</span>
          </div>
        </Card>

        {/* Daily ROI Rate Card */}
        <Card className="hover:border-brand-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Daily ROI Rate</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
              <History className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">1.5% / Day</h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1 inline-block">200 Days Duration</span>
          </div>
        </Card>

        {/* Total ROI Earned Card */}
        <Card className="hover:border-brand-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total ROI Earned</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            {isWalletLoading ? (
              <Skeleton className="h-7 w-28" />
            ) : (
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {formatCurrency(walletOverview?.data?.totalRoiEarned || 0)}
              </h3>
            )}
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1 inline-block">Daily payouts sum</span>
          </div>
        </Card>

        {/* Level Referral Income Card */}
        <Card className="hover:border-brand-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Referral Income</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            {isWalletLoading ? (
              <Skeleton className="h-7 w-28" />
            ) : (
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {formatCurrency(walletOverview?.data?.totalReferralIncome || 0)}
              </h3>
            )}
            <span className="text-[11px] text-purple-600 font-medium mt-1 inline-block">5-Level commissions</span>
          </div>
        </Card>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly ROI Growth Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Cumulative ROI Returns</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="roiGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} />
                  <Tooltip
                    formatter={(value) => [`$${value}`, 'ROI Earnings']}
                    contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="roi" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#roiGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Investment Volume Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Investment Capital Portfolio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} />
                  <Tooltip
                    formatter={(value) => [`$${value}`, 'Capital Invested']}
                    contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                  <Bar dataKey="investment" fill="#0284c7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Investments Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Investments</CardTitle>
            <Link to="/investments" className="text-xs font-semibold text-brand-600 hover:underline inline-flex items-center">
              View All <ArrowUpRight className="ml-1 h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {isInvestmentsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : !recentInvestments?.data?.length ? (
              <EmptyState title="No active investments" description="Get started by creating your first investment package." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-semibold">
                    <tr>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Daily ROI</th>
                      <th className="p-3">Days Paid</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {recentInvestments.data.map((inv) => (
                      <tr key={inv._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850">
                        <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">{formatCurrency(inv.amount)}</td>
                        <td className="p-3 font-medium text-emerald-600">{formatCurrency(inv.dailyRoiAmount)}</td>
                        <td className="p-3">{inv.daysPaid}/{inv.durationDays}</td>
                        <td className="p-3">
                          <Badge variant={inv.status === 'ACTIVE' ? 'success' : 'default'}>{inv.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Transactions</CardTitle>
            <Link to="/profile" className="text-xs font-semibold text-brand-600 hover:underline inline-flex items-center">
              View Audit Ledger <ArrowUpRight className="ml-1 h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {isTransactionsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : !recentTransactions?.data?.length ? (
              <EmptyState title="No transactions recorded" description="Your deposit, investment, and payout logs will appear here." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-semibold">
                    <tr>
                      <th className="p-3">Type</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {recentTransactions.data.map((tx) => (
                      <tr key={tx._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850">
                        <td className="p-3 font-medium">
                          <Badge
                            variant={
                              tx.type === 'ROI_PAYOUT'
                                ? 'success'
                                : tx.type === 'REFERRAL_BONUS'
                                ? 'brand'
                                : 'default'
                            }
                          >
                            {tx.type}
                          </Badge>
                        </td>
                        <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{formatCurrency(tx.amount)}</td>
                        <td className="p-3 text-slate-500">{formatDate(tx.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
