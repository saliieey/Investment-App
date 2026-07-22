import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { User, Copy, Check, ShieldCheck, Wallet, Receipt, Filter } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export const Profile = () => {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');

  const { data: txData, isLoading: isTxLoading } = useQuery({
    queryKey: ['walletTransactions', page, typeFilter],
    queryFn: () => api.get(`/wallet/transactions?page=${page}&limit=10${typeFilter ? `&type=${typeFilter}` : ''}`),
  });

  const transactions = txData?.data || [];
  const pagination = txData?.pagination || {};

  const copyReferralLink = () => {
    const link = `${window.location.origin}/register?ref=${user?.referralCode}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Profile Overview Card */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-white dark:bg-brand-600 font-bold text-2xl shadow-md">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{user?.name}</h2>
                <Badge variant="success">{user?.status || 'ACTIVE'}</Badge>
                <Badge variant="brand">{user?.role || 'USER'}</Badge>
              </div>
              <p className="text-xs text-slate-500 font-mono">{user?.email}</p>
            </div>
          </div>

          {/* Referral Code Box */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Your Referral Code</span>
              <span className="font-mono text-sm font-bold text-slate-900 dark:text-brand-400">{user?.referralCode}</span>
            </div>
            <Button size="sm" onClick={copyReferralLink} className="bg-slate-900 text-white dark:bg-brand-600">
              {copied ? <Check className="mr-1 h-3.5 w-3.5" /> : <Copy className="mr-1 h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Link'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Wallet Financial Balances Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <span className="text-xs font-semibold text-slate-500">Wallet Balance</span>
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            {formatCurrency(user?.walletBalance || 0)}
          </h3>
        </Card>
        <Card className="p-4">
          <span className="text-xs font-semibold text-slate-500">Total Invested</span>
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            {formatCurrency(user?.totalInvested || 0)}
          </h3>
        </Card>
        <Card className="p-4">
          <span className="text-xs font-semibold text-slate-500">Total ROI Earned</span>
          <h3 className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {formatCurrency(user?.totalRoiEarned || 0)}
          </h3>
        </Card>
        <Card className="p-4">
          <span className="text-xs font-semibold text-slate-500">Referral Earnings</span>
          <h3 className="text-xl font-bold text-purple-600 dark:text-purple-400 mt-1">
            {formatCurrency(user?.totalReferralIncome || 0)}
          </h3>
        </Card>
      </div>

      {/* Full Audit Ledger Table */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <CardTitle className="text-base flex items-center">
            <Receipt className="mr-2 h-4 w-4 text-emerald-500" /> Wallet Financial Audit Ledger
          </CardTitle>

          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="">All Transaction Types</option>
              <option value="INVESTMENT">INVESTMENT</option>
              <option value="ROI_PAYOUT">ROI_PAYOUT</option>
              <option value="REFERRAL_BONUS">REFERRAL_BONUS</option>
              <option value="WITHDRAWAL">WITHDRAWAL</option>
            </select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {isTxLoading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No transactions found" description="No wallet transactions match your current selection." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-semibold border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Type</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Balance Before</th>
                    <th className="p-4">Balance After</th>
                    <th className="p-4">Description</th>
                    <th className="p-4">Date & Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {transactions.map((tx) => (
                    <tr key={tx._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850 transition-colors">
                      <td className="p-4">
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
                      <td className="p-4 font-bold text-slate-900 dark:text-slate-100">{formatCurrency(tx.amount)}</td>
                      <td className="p-4 text-slate-500">{formatCurrency(tx.balanceBefore)}</td>
                      <td className="p-4 font-semibold text-emerald-600">{formatCurrency(tx.balanceAfter)}</td>
                      <td className="p-4 text-slate-600 dark:text-slate-300">{tx.description}</td>
                      <td className="p-4 text-slate-500">{formatDateTime(tx.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total items)
              </span>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!pagination.hasPrevious}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!pagination.hasNext}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
