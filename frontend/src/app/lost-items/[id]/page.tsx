'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Mail, MapPin, Phone, Share2, Trash2 } from 'lucide-react';
import { apiRequest, ApiError, formatDate } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { StatusBadge } from '@/components/StatusBadge';
import type { LostItem } from '@/types';

export default function LostItemDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [item, setItem] = useState<LostItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const loadItem = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest<LostItem>(`/lost-items/${params.id}`);
      setItem(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Lost item report not found.');
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadItem();
  }, [loadItem]);

  const isOwnerOrAdmin = Boolean(user && item && (user.id === item.userId || user.role === 'ADMIN'));

  const handleToggleFound = async () => {
    if (!item) return;
    const nextStatus = item.status === 'LOST' ? 'FOUND' : 'LOST';
    try {
      const updated = await apiRequest<LostItem>(`/lost-items/${item.id}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status: nextStatus }),
      });
      setItem((prev) => (prev ? { ...prev, status: updated.status } : prev));
      setActionMessage(
        nextStatus === 'FOUND'
          ? 'Marked as Found. Glad your item was recovered.'
          : 'Reopened as Lost.'
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update item status.');
    }
  };

  const handleDelete = async () => {
    if (!item || !window.confirm('Delete this lost item report permanently?')) return;
    try {
      await apiRequest(`/lost-items/${item.id}`, { method: 'DELETE', auth: true });
      router.push('/profile');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to delete report.');
    }
  };

  const handleCopyShare = async () => {
    if (typeof window === 'undefined') return;
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 text-sm text-ink-secondary">
        Loading lost item report...
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-surface border border-hairline rounded-md p-8 text-center space-y-3">
          <h1 className="font-display text-xl font-bold text-ink">Report unavailable</h1>
          <p className="text-sm text-ink-secondary">{error || 'This report could not be found.'}</p>
          <Link href="/posts" className="inline-block text-sm font-semibold text-cobalt hover:underline">
            Back to recent posts
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/posts" className="text-sm font-medium text-ink-secondary hover:text-ink">
          Back to all posts
        </Link>
        <button
          type="button"
          onClick={handleCopyShare}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-hairline bg-surface text-xs font-medium text-ink hover:border-ink"
        >
          <Share2 className="w-3.5 h-3.5" />
          {copied ? 'Link copied' : 'Copy report link'}
        </button>
      </div>

      {actionMessage && (
        <div className="p-3.5 rounded bg-signal-foundSoft border border-signal-found/30 text-sm text-signal-found">
          {actionMessage}
        </div>
      )}

      <div className="bg-surface border border-hairline rounded-md overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {item.imageUrl && (
            <div className="md:col-span-5 bg-subtle border-b md:border-b-0 md:border-r border-hairline">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full min-h-[260px] object-cover"
              />
            </div>
          )}

          <div className={`${item.imageUrl ? 'md:col-span-7' : 'md:col-span-12'} p-6 sm:p-8 space-y-5`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink-secondary">
                Lost Item / {item.category}
              </span>
              <StatusBadge status={item.status} />
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">{item.title}</h1>

            <p className="text-sm sm:text-base text-ink-secondary leading-relaxed whitespace-pre-line">
              {item.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-hairline text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-ink-muted">Location</span>
                  <span className="text-ink font-medium">
                    {item.location || 'Location not specified'}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-ink-muted">Date lost</span>
                  <span className="text-ink font-medium">{formatDate(item.lostDate)}</span>
                </div>
              </div>

              {item.contactPhone && (
                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
                  <div>
                    <span className="block text-xs text-ink-muted">Phone</span>
                    <span className="text-ink font-medium">{item.contactPhone}</span>
                  </div>
                </div>
              )}

              {item.contactEmail && (
                <div className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
                  <div>
                    <span className="block text-xs text-ink-muted">Email</span>
                    <span className="text-ink font-medium">{item.contactEmail}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-ink-muted">
                Reported by {item.user?.username || 'Member'} on {formatDate(item.createdAt)}
              </span>

              {isOwnerOrAdmin ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleToggleFound}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-sm font-semibold transition-colors ${
                      item.status === 'LOST'
                        ? 'bg-signal-found text-white hover:opacity-90'
                        : 'bg-subtle text-ink border border-hairline'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {item.status === 'LOST' ? 'Mark as Found' : 'Reopen as Lost'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-signal-lost/40 text-signal-lost text-sm font-medium hover:bg-signal-lostSoft"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              ) : (
                <Link
                  href="/report-found"
                  className="px-4 py-2 rounded bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-hover"
                >
                  I found a similar item
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Potential Found Matches */}
      {item.potentialMatches && item.potentialMatches.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">
              Possible Found Matches in {item.category}
            </h2>
            <p className="text-sm text-ink-secondary">
              Check if any recently found {item.category.toLowerCase()} reports match your item.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {item.potentialMatches.map((match) => (
              <Link
                key={match.id}
                href={`/found-items/${match.id}`}
                className="bg-surface border border-hairline rounded-md p-4 hover:border-cobalt transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-ink-muted">{match.category}</span>
                  <StatusBadge status={match.status} />
                </div>
                <h3 className="text-sm font-bold text-ink">{match.title}</h3>
                <p className="text-xs text-ink-secondary">
                  Found at {match.location} on {formatDate(match.foundDate)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
