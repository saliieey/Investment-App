import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, Award, DollarSign } from 'lucide-react';
import api from '../services/api';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { formatCurrency, formatDate } from '../utils/formatters';

export const ReferralIncome = () => {
  const [page, setPage] = useState(1);

  const { data: summaryData, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['referralSummary'],
    queryFn: () => api.get('/referrals/summary'),
  });

  const { data: historyData, isLoading: isHistoryLoading } = useQuery({
    queryKey: ['referralHistory', page],
    queryFn: () => api.get(`/wallet/referral-history?page=${page}&limit=10`),
  });

  const referralSummary = summaryData?.data || {};
  const referralHistory = historyData?.data || [];
  const pagination = historyData?.pagination || {};

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Multi-Level Referral Commissions</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Earn instant team bonuses across 5 referral levels whenever members of your network invest.
        </p>
      </div>

      {/* 5 Levels Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {isSummaryLoading
          ? [1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-24 w-full" />)
          : (referralSummary.levelBreakdown || []).map((lvl) => (
              <Card key={lvl.level} className="p-4 border-l-4 border-l-purple-500">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Level {lvl.level}</span>
                  <Badge variant="brand">{lvl.commissionPercentage}%</Badge>
                </div>
                <div className="mt-2">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {formatCurrency(lvl.totalEarned)}
                  </h4>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {lvl.transactionsCount} Commission Payouts
                  </span>
                </div>
              </Card>
            ))}
      </div>

      {/* Referral History Table */}
      <Card>
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <CardTitle className="text-base flex items-center">
            <Award className="mr-2 h-4 w-4 text-purple-500" /> Referral Earnings Ledger
          </CardTitle>
        </CardHeader>

        <CardContent className="p-0">
          {isHistoryLoading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : referralHistory.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Users}
                title="No referral income recorded yet"
                description="Share your referral code to build your network and earn level bonuses."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-semibold border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Level</th>
                    <th className="p-4">Source Investor</th>
                    <th className="p-4">Investment Capital</th>
                    <th className="p-4">Rate (%)</th>
                    <th className="p-4">Commission Earned</th>
                    <th className="p-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {referralHistory.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850 transition-colors">
                      <td className="p-4">
                        <Badge variant="brand">Level {item.level}</Badge>
                      </td>
                      <td className="p-4 font-semibold text-slate-900 dark:text-slate-100">
                        {item.sourceUserId?.name || 'Network Member'}
                      </td>
                      <td className="p-4 font-medium">{formatCurrency(item.investmentId?.amount || 0)}</td>
                      <td className="p-4 font-semibold text-purple-600 dark:text-purple-400">{item.commissionPercentage}%</td>
                      <td className="p-4 font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(item.amount)}</td>
                      <td className="p-4 text-slate-500">{formatDate(item.createdAt)}</td>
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
