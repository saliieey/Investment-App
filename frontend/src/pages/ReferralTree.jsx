import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Network, ChevronDown, ChevronRight, User, Users, Wallet, TrendingUp } from 'lucide-react';
import api from '../services/api';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { formatCurrency } from '../utils/formatters';

// Recursive Tree Node Component
const TreeNode = ({ node }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="space-y-2">
      {/* Node Card */}
      <div className="flex items-center space-x-3 rounded-xl border border-slate-200 bg-white p-3 shadow-subtle hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 transition-all">
        {hasChildren ? (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 transition-colors"
          >
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        ) : (
          <div className="h-6 w-6 shrink-0" />
        )}

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white dark:bg-brand-600 font-bold text-xs">
          <User className="h-4 w-4 text-emerald-400" />
        </div>

        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="truncate">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">{node.name}</span>
              <Badge variant="brand">L{node.level || 1}</Badge>
            </div>
            <span className="text-xs text-slate-500 font-mono truncate">{node.email} | Code: {node.referralCode}</span>
          </div>

          <div className="flex items-center space-x-4 shrink-0 text-xs">
            <div className="flex items-center space-x-1 text-slate-600 dark:text-slate-300">
              <Wallet className="h-3.5 w-3.5 text-emerald-500" />
              <span>{formatCurrency(node.walletBalance || 0)}</span>
            </div>
            <div className="flex items-center space-x-1 text-slate-600 dark:text-slate-300">
              <TrendingUp className="h-3.5 w-3.5 text-brand-500" />
              <span>{formatCurrency(node.totalInvested || 0)}</span>
            </div>
            <div className="flex items-center space-x-1 text-purple-600 dark:text-purple-400 font-semibold">
              <Users className="h-3.5 w-3.5" />
              <span>{node.childrenCount || 0} Members</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recursive Children Sub-Tree */}
      {hasChildren && isExpanded && (
        <div className="pl-6 sm:pl-8 space-y-2 border-l-2 border-slate-200 dark:border-slate-800 ml-3 sm:ml-4">
          {node.children.map((childNode) => (
            <TreeNode key={childNode.id} node={childNode} />
          ))}
        </div>
      )}
    </div>
  );
};

export const ReferralTree = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['referralTree'],
    queryFn: () => api.get('/referrals/tree'),
  });

  const treeData = data?.data;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Multi-Level Referral Hierarchy</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Interactive recursive visualization of your complete downline referral network.
        </p>
      </div>

      <Card>
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <CardTitle className="text-base flex items-center">
            <Network className="mr-2 h-4 w-4 text-brand-500" /> Downline Tree Graph
          </CardTitle>
        </CardHeader>

        <CardContent className="p-4 sm:p-6 overflow-x-auto">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full pl-8" />
              <Skeleton className="h-16 w-full pl-16" />
            </div>
          ) : !treeData ? (
            <EmptyState icon={Network} title="No referral tree data found" description="Invite team members to build your network graph." />
          ) : (
            <div className="min-w-[600px]">
              <TreeNode node={treeData} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
