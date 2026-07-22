import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusCircle, TrendingUp, Filter, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { formatCurrency, formatDate } from '../utils/formatters';

export const Investments = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { amount: 1000 },
  });

  // Fetch investments query
  const { data, isLoading } = useQuery({
    queryKey: ['investments', page, statusFilter],
    queryFn: () => api.get(`/investments?page=${page}&limit=10${statusFilter ? `&status=${statusFilter}` : ''}`),
  });

  // Create investment mutation
  const createMutation = useMutation({
    mutationFn: (amount) => api.post('/investments', { amount }),
    onSuccess: (res) => {
      setSuccessMsg(`Successfully created new investment package of ${formatCurrency(res.data.amount)}!`);
      setErrorMsg('');
      reset();
      setIsModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['investments'] });
      queryClient.invalidateQueries({ queryKey: ['walletOverview'] });
      queryClient.invalidateQueries({ queryKey: ['recentTransactions'] });
      setTimeout(() => setSuccessMsg(''), 5000);
    },
    onError: (err) => {
      setErrorMsg(err.message || 'Failed to create investment package.');
    },
  });

  const onSubmit = (formData) => {
    createMutation.mutate(Number(formData.amount));
  };

  const investments = data?.data || [];
  const pagination = data?.pagination || {};

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Investment Packages</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Earn 1.5% daily ROI over a 200-day package duration with automatic wallet credit.
          </p>
        </div>

        <Button onClick={() => setIsModalOpen(true)} className="bg-brand-600 hover:bg-brand-500 text-white shrink-0">
          <PlusCircle className="mr-2 h-4 w-4" /> Create New Investment
        </Button>
      </div>

      {/* Success Notification */}
      {successMsg && (
        <div className="flex items-center space-x-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Filter Bar & Table Card */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <CardTitle className="text-base flex items-center">
            <TrendingUp className="mr-2 h-4 w-4 text-emerald-500" /> Active & Completed Packages
          </CardTitle>

          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : investments.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No investments found" description="You have not created any investments matching the filter criteria." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-semibold border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Package Amount</th>
                    <th className="p-4">Daily ROI (1.5%)</th>
                    <th className="p-4">Total ROI Paid</th>
                    <th className="p-4">Days Progress</th>
                    <th className="p-4">Start Date</th>
                    <th className="p-4">Next Payout</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {investments.map((inv) => (
                    <tr key={inv._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850 transition-colors">
                      <td className="p-4 font-bold text-slate-900 dark:text-slate-100">{formatCurrency(inv.amount)}</td>
                      <td className="p-4 font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(inv.dailyRoiAmount)} / day</td>
                      <td className="p-4 font-medium">{formatCurrency(inv.totalRoiPaid)}</td>
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold">{inv.daysPaid}/{inv.durationDays}</span>
                          <div className="w-16 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${Math.min(100, (inv.daysPaid / inv.durationDays) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-slate-500">{formatDate(inv.startDate)}</td>
                      <td className="p-4 text-slate-500">{formatDate(inv.nextPayoutDate)}</td>
                      <td className="p-4">
                        <Badge variant={inv.status === 'ACTIVE' ? 'success' : inv.status === 'COMPLETED' ? 'brand' : 'default'}>
                          {inv.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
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

      {/* New Investment Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Investment Package">
        {errorMsg && (
          <div className="mb-4 flex items-center space-x-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/50 dark:text-rose-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Investment Capital ($ USD)
            </label>
            <input
              type="number"
              step="50"
              placeholder="1000"
              {...register('amount', {
                required: 'Investment amount is required',
                min: { value: 100, message: 'Minimum investment amount is $100' },
              })}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-500"
            />
            {errors.amount && <span className="text-xs text-rose-600 mt-1 block">{errors.amount.message}</span>}
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Daily Return (1.5%):</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                1.5% / day
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Package Duration:</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">200 Days</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1.5 font-bold">
              <span>Referral Distribution:</span>
              <span className="text-purple-600 dark:text-purple-400">Up to 5 Levels Active</span>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending} className="bg-brand-600 text-white">
              Confirm Investment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
