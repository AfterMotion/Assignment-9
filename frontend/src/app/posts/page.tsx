'use client';

import Link from 'next/link';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Calendar, MapPin, Search, X } from 'lucide-react';
import { apiRequest, formatDate } from '@/lib/api';
import { StatusBadge } from '@/components/StatusBadge';
import { ITEM_CATEGORIES, type FoundItem, type LostItem } from '@/types';

type TabType = 'all' | 'lost' | 'found';

interface CombinedPost {
  kind: 'lost' | 'found';
  id: string;
  category: string;
  title: string;
  description: string;
  date?: string | null;
  location?: string | null;
  imageUrl?: string | null;
  status: string;
  createdAt: string;
  username?: string;
}

function PostsContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialTab = (searchParams.get('tab') as TabType) || 'all';

  const [tab, setTab] = useState<TabType>(
    initialTab === 'lost' || initialTab === 'found' ? initialTab : 'all'
  );
  const [category, setCategory] = useState('ALL');
  const [location, setLocation] = useState('');
  const [search, setSearch] = useState(initialSearch);
  const [posts, setPosts] = useState<CombinedPost[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'ALL') params.set('category', category);
      if (location.trim()) params.set('location', location.trim());
      if (search.trim()) params.set('search', search.trim());
      params.set('limit', '30');

      const query = params.toString();

      const [lostData, foundData] = await Promise.all([
        tab === 'found'
          ? Promise.resolve({ items: [] as LostItem[] })
          : apiRequest<{ items: LostItem[] }>(`/lost-items?${query}`),
        tab === 'lost'
          ? Promise.resolve({ items: [] as FoundItem[] })
          : apiRequest<{ items: FoundItem[] }>(`/found-items?${query}`),
      ]);

      const merged: CombinedPost[] = [
        ...(lostData.items || []).map((item) => ({
          kind: 'lost' as const,
          id: item.id,
          category: item.category,
          title: item.title,
          description: item.description,
          date: item.lostDate,
          location: item.location,
          imageUrl: item.imageUrl,
          status: item.status,
          createdAt: item.createdAt,
          username: item.user?.username,
        })),
        ...(foundData.items || []).map((item) => ({
          kind: 'found' as const,
          id: item.id,
          category: item.category,
          title: item.title,
          description: item.description,
          date: item.foundDate,
          location: item.location,
          imageUrl: item.imageUrl,
          status: item.status,
          createdAt: item.createdAt,
          username: item.user?.username,
        })),
      ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      setPosts(merged);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [tab, category, location, search]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const clearFilters = () => {
    setTab('all');
    setCategory('ALL');
    setLocation('');
    setSearch('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">
            Recent Lost and Found Posts
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Filter reports by category, location, or description keywords.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/report-lost"
            className="px-4 py-2 rounded bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-hover"
          >
            Report a Lost Item
          </Link>
          <Link
            href="/report-found"
            className="px-4 py-2 rounded border border-ink bg-surface text-ink text-sm font-semibold hover:bg-subtle"
          >
            Report a Found Item
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface border border-hairline rounded-md p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2 border-b border-hairline pb-3">
          {(['all', 'lost', 'found'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded text-sm font-medium transition-colors ${
                tab === t
                  ? 'bg-ink text-white'
                  : 'bg-canvas text-ink-secondary hover:text-ink border border-hairline'
              }`}
            >
              {t === 'all' ? 'All Reports' : t === 'lost' ? 'Lost Items' : 'Found Items'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Keywords in description or title"
              className="w-full pl-9 pr-3 py-2 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="w-full px-3 py-2 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="relative">
            <MapPin className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Filter by location"
              className="w-full pl-9 pr-3 py-2 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded border border-hairline bg-canvas text-ink-secondary hover:text-ink hover:border-ink transition-colors"
          >
            <X className="w-4 h-4" />
            Clear filters
          </button>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-60 bg-surface border border-hairline rounded-md animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-surface border border-hairline rounded-md p-10 text-center space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">No matching reports found</h2>
          <p className="text-sm text-ink-secondary max-w-md mx-auto">
            Try clearing your filters or broadening the location and keyword terms.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-4 py-2 rounded bg-cobalt text-white text-sm font-semibold"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {posts.map((post) => {
            const href =
              post.kind === 'lost' ? `/lost-items/${post.id}` : `/found-items/${post.id}`;
            return (
              <article
                key={`${post.kind}-${post.id}`}
                className="bg-surface border border-hairline rounded-md overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {post.imageUrl ? (
                    <div className="h-44 bg-subtle border-b border-hairline overflow-hidden">
                      <img
                        src={post.imageUrl}
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-28 bg-subtle border-b border-hairline flex items-center justify-center text-xs font-medium text-ink-muted">
                      {post.category} ({post.kind === 'lost' ? 'Lost' : 'Found'})
                    </div>
                  )}

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-ink-secondary">
                        {post.kind === 'lost' ? 'Lost' : 'Found'} / {post.category}
                      </span>
                      <StatusBadge status={post.status} />
                    </div>

                    <h2 className="font-display text-lg font-bold text-ink leading-snug">
                      {post.title}
                    </h2>

                    <p className="text-sm text-ink-secondary line-clamp-2 leading-relaxed">
                      {post.description}
                    </p>

                    <div className="pt-1 space-y-1 text-xs text-ink-secondary">
                      {post.location && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                          <span className="truncate">{post.location}</span>
                        </div>
                      )}
                      {post.date && (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                          <span>
                            {post.kind === 'lost' ? 'Lost' : 'Found'} on {formatDate(post.date)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-canvas border-t border-hairline flex items-center justify-between">
                  <span className="text-xs text-ink-muted">
                    By {post.username || 'Member'}
                  </span>
                  <Link href={href} className="text-sm font-semibold text-cobalt hover:underline">
                    {post.kind === 'found' ? 'View or claim' : 'View report'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function PostsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 text-sm text-ink-secondary">
          Loading recent posts...
        </div>
      }
    >
      <PostsContent />
    </Suspense>
  );
}
