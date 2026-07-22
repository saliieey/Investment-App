import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { History, Calendar } from 'lucide-react';
import api from '../services/api';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { formatCurrency, formatDate, truncateText } from '../utils/formatters';

export const RoiHistory = () => {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['roiHistory', page],
    queryFn: () => api.get(`/wallet/roi-history?page=${page}&limit=10`),
  });

  const roiHistory = data?.data || [];
  const pagination = data?.pagination || {};

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Daily ROI Payout History</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Complete ledger of automated midnight daily ROI credits processed into your wallet.
        </p>
      </div>

      <Card>
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <CardTitle className="text-base flex items-center">
            <History className="mr-2 h-4 w-4 text-emerald-500" /> Automated Daily ROI Logs
          </CardTitle>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : roiHistory.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Calendar}
                title="No daily ROI payouts recorded yet"
                description="Once your active investments complete a midnight cycle, daily returns will log here."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-semibold border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Payout Date</th>
                    <th className="p-4">ROI Amount Credited</th>
                    <th className="p-4">Batch Reference ID</th>
                    <th className="p-4">Investment Ref</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {roiHistory.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850 transition-colors">
                      <td className="p-4 font-semibold text-slate-900 dark:text-slate-100">{formatDate(item.payoutDate)}</td>
                      <td className="p-4 font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(item.amount)}</td>
                      <td className="p-4 font-mono text-slate-500">{truncateText(item.payoutBatchId, 24)}</td>
                      <td className="p-4 font-mono text-slate-500">{truncateText(item.investmentId?._id || item.investmentId, 16)}</td>
                      <td className="p-4">
                        <Badge variant="success">{item.status}</Badge>
                      </td>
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
