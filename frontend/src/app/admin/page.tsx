'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Search, Shield, UserCheck, UserX } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { apiRequest, ApiError, formatDate } from '@/lib/api';
import { StatusBadge } from '@/components/StatusBadge';

interface AdminMetrics {
  users: { total: number; active: number; inactive: number };
  items: {
    totalLost: number;
    lostResolved: number;
    totalFound: number;
    foundApproved: number;
    foundRejected: number;
    totalReported: number;
    successfulReunions: number;
  };
  claims: { total: number; pending: number; approved: number; rejected: number };
  categories: Array<{ category: string; lost: number; found: number }>;
  recentActivity: {
    lost: Array<{ id: string; title: string; category: string; status: string; createdAt: string; user: { username: string } }>;
    found: Array<{ id: string; title: string; category: string; status: string; createdAt: string; user: { username: string } }>;
  };
}

interface AdminUserRow {
  id: string;
  username: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  _count: { lostItems: number; foundItems: number; claims: number };
}

export default function AdminDashboardPage() {
  const { user, loading } = useAuth();
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadAdminData = useCallback(async () => {
    if (!user || user.role !== 'ADMIN') return;
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'ALL') params.set('status', statusFilter);

      const [metricsData, usersData] = await Promise.all([
        apiRequest<AdminMetrics>('/admin/metrics', { auth: true }),
        apiRequest<AdminUserRow[]>(`/admin/users?${params.toString()}`, { auth: true }),
      ]);
      setMetrics(metricsData);
      setUsers(usersData);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load admin dashboard.');
    }
  }, [user, search, statusFilter]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 text-sm text-ink-secondary">
        Checking administrator permissions...
      </div>
    );
  }

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="max-w-lg mx-auto px-4 py-14">
        <div className="bg-surface border border-hairline rounded-md p-8 text-center space-y-4">
          <Shield className="w-8 h-8 text-cobalt mx-auto" />
          <h1 className="font-display text-2xl font-bold text-ink">Administrator Access Required</h1>
          <p className="text-sm text-ink-secondary">
            Sign in with an administrator account to manage users and monitor registry metrics.
          </p>
          <Link
            href="/login"
            className="inline-block px-5 py-2.5 rounded bg-cobalt text-white text-sm font-semibold"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const handleToggleActive = async (target: AdminUserRow) => {
    setError('');
    setFeedback('');
    try {
      await apiRequest(`/admin/users/${target.id}/status`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ isActive: !target.isActive }),
      });
      setFeedback(
        !target.isActive
          ? `Activated account ${target.username}.`
          : `Deactivated account ${target.username}.`
      );
      await loadAdminData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update user status.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Admin Dashboard</h1>
          <p className="text-sm text-ink-secondary">
            Monitor reported items, successful reunions, and manage user accounts.
          </p>
        </div>
        <Link
          href="/posts"
          className="px-4 py-2 rounded border border-hairline bg-surface text-sm font-semibold text-ink hover:border-ink"
        >
          Inspect Public Posts
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded bg-signal-lostSoft border border-signal-lost/30 text-sm text-signal-lost"
        >
          {error}
        </div>
      )}
      {feedback && (
        <div className="p-3.5 rounded bg-signal-foundSoft border border-signal-found/30 text-sm text-signal-found">
          {feedback}
        </div>
      )}

      {/* Activity Monitoring Metrics */}
      {metrics && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-surface border border-hairline rounded-md p-5 space-y-1">
              <span className="text-xs font-medium text-ink-secondary">Total Reported Items</span>
              <p className="font-display text-3xl font-bold text-ink">
                {metrics.items.totalReported}
              </p>
              <p className="text-xs text-ink-muted">
                {metrics.items.totalLost} lost, {metrics.items.totalFound} found
              </p>
            </div>

            <div className="bg-surface border border-hairline rounded-md p-5 space-y-1">
              <span className="text-xs font-medium text-ink-secondary">Successful Reunions</span>
              <p className="font-display text-3xl font-bold text-signal-found">
                {metrics.items.successfulReunions}
              </p>
              <p className="text-xs text-ink-muted">
                {metrics.items.lostResolved} lost recovered, {metrics.items.foundApproved} found
                claimed
              </p>
            </div>

            <div className="bg-surface border border-hairline rounded-md p-5 space-y-1">
              <span className="text-xs font-medium text-ink-secondary">Claim Requests</span>
              <p className="font-display text-3xl font-bold text-cobalt">
                {metrics.claims.total}
              </p>
              <p className="text-xs text-ink-muted">
                {metrics.claims.pending} pending, {metrics.claims.approved} approved
              </p>
            </div>

            <div className="bg-surface border border-hairline rounded-md p-5 space-y-1">
              <span className="text-xs font-medium text-ink-secondary">User Accounts</span>
              <p className="font-display text-3xl font-bold text-ink">{metrics.users.total}</p>
              <p className="text-xs text-ink-muted">
                {metrics.users.active} active, {metrics.users.inactive} deactivated
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Category Breakdown */}
            <div className="lg:col-span-5 bg-surface border border-hairline rounded-md p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-ink">Items by Category</h2>
              <div className="space-y-3">
                {metrics.categories.map((cat) => {
                  const total = cat.lost + cat.found;
                  const pct = Math.min(100, Math.round((total / Math.max(1, metrics.items.totalReported)) * 100));
                  return (
                    <div key={cat.category} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-ink">{cat.category}</span>
                        <span className="text-ink-secondary">
                          {cat.lost} lost / {cat.found} found
                        </span>
                      </div>
                      <div className="h-2 bg-subtle rounded overflow-hidden">
                        <div className="h-full bg-cobalt" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Site Activity */}
            <div className="lg:col-span-7 bg-surface border border-hairline rounded-md p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-ink">Recent Reports</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-ink-secondary">Latest Lost Items</h3>
                  {metrics.recentActivity.lost.map((item) => (
                    <Link
                      key={item.id}
                      href={`/lost-items/${item.id}`}
                      className="block p-3 rounded bg-canvas border border-hairline hover:border-cobalt text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-ink truncate">{item.title}</span>
                        <StatusBadge status={item.status} />
                      </div>
                      <span className="text-ink-muted block">
                        By {item.user.username} on {formatDate(item.createdAt)}
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-ink-secondary">Latest Found Items</h3>
                  {metrics.recentActivity.found.map((item) => (
                    <Link
                      key={item.id}
                      href={`/found-items/${item.id}`}
                      className="block p-3 rounded bg-canvas border border-hairline hover:border-cobalt text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-ink truncate">{item.title}</span>
                        <StatusBadge status={item.status} />
                      </div>
                      <span className="text-ink-muted block">
                        By {item.user.username} on {formatDate(item.createdAt)}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* User Management */}
      <section className="bg-surface border border-hairline rounded-md p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">User Management</h2>
            <p className="text-xs text-ink-secondary">
              Activate or deactivate member accounts and inspect participation counts.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search username or email"
                className="pl-9 pr-3 py-2 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter users by account status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Deactivated Only</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-hairline text-xs text-ink-secondary">
                <th className="py-3 pr-4 font-semibold">User</th>
                <th className="py-3 pr-4 font-semibold">Role</th>
                <th className="py-3 pr-4 font-semibold">Activity</th>
                <th className="py-3 pr-4 font-semibold">Status</th>
                <th className="py-3 pr-4 font-semibold">Joined</th>
                <th className="py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {users.map((row) => (
                <tr key={row.id}>
                  <td className="py-3.5 pr-4">
                    <div className="font-semibold text-ink">{row.username}</div>
                    <div className="text-xs text-ink-muted">{row.email}</div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-block px-2 py-0.5 text-xs font-semibold rounded border ${
                        row.role === 'ADMIN'
                          ? 'bg-cobalt-soft text-cobalt border-cobalt/25'
                          : 'bg-subtle text-ink-secondary border-hairline'
                      }`}
                    >
                      {row.role}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-ink-secondary">
                    {row._count.lostItems} lost, {row._count.foundItems} found, {row._count.claims}{' '}
                    claims
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 text-xs font-semibold rounded border ${
                        row.isActive
                          ? 'bg-signal-foundSoft text-signal-found border-signal-found/25'
                          : 'bg-signal-lostSoft text-signal-lost border-signal-lost/25'
                      }`}
                    >
                      {row.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-ink-muted">
                    {formatDate(row.createdAt)}
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      type="button"
                      disabled={row.id === user.id}
                      onClick={() => handleToggleActive(row)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold border transition-colors disabled:opacity-40 ${
                        row.isActive
                          ? 'border-signal-lost/40 text-signal-lost hover:bg-signal-lostSoft'
                          : 'border-signal-found/40 text-signal-found hover:bg-signal-foundSoft'
                      }`}
                    >
                      {row.isActive ? (
                        <>
                          <UserX className="w-3.5 h-3.5" />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          Activate
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
