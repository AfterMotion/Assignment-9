'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Search,
  MapPin,
  Calendar,
  ShieldCheck,
  FileSearch,
  CheckCircle2,
  Bookmark,
} from 'lucide-react';
import { apiRequest, formatDate } from '@/lib/api';
import { StatusBadge } from '@/components/StatusBadge';
import type { FoundItem, LostItem } from '@/types';

export default function HomePage() {
  const router = useRouter();
  const [recentLost, setRecentLost] = useState<LostItem[]>([]);
  const [recentFound, setRecentFound] = useState<FoundItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [lostRes, foundRes] = await Promise.all([
          apiRequest<{ items: LostItem[] }>('/lost-items?limit=5'),
          apiRequest<{ items: FoundItem[] }>('/found-items?limit=3'),
        ]);
        setRecentLost(lostRes.items || []);
        setRecentFound(foundRes.items || []);
      } catch {
        setRecentLost([]);
        setRecentFound([]);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/posts?search=${encodeURIComponent(trimmed)}` : '/posts');
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-surface border-b border-hairline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-subtle border border-hairline text-xs font-medium text-ink-secondary">
                <span className="w-2 h-2 rounded-full bg-cobalt" />
                <span>Community Lost & Found Registry</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.08]">
                Find what you lost, reunite what you found.
              </h1>

              <p className="text-base sm:text-lg text-ink-secondary max-w-xl leading-relaxed">
                Log misplaced belongings or turn in items you picked up across transit stations,
                libraries, campuses, and neighborhood streets. Verified claims protect both owners
                and finders.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/report-lost"
                  className="px-5 py-3 rounded bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-hover transition-colors"
                >
                  Report a Lost Item
                </Link>
                <Link
                  href="/report-found"
                  className="px-5 py-3 rounded border border-ink bg-surface text-ink text-sm font-semibold hover:bg-subtle transition-colors"
                >
                  Report a Found Item
                </Link>
              </div>

              <form onSubmit={handleQuickSearch} className="pt-2 max-w-lg">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by item, location, or keyword (e.g. wallet, Central Station)"
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded bg-ink text-white text-sm font-medium hover:bg-cobalt transition-colors"
                  >
                    Search
                  </button>
                </div>
              </form>
            </div>

            {/* Live Dispatch Panel */}
            <div className="lg:col-span-5 bg-canvas border border-hairline rounded-md p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-hairline pb-3">
                <div>
                  <h2 className="font-display text-base font-bold text-ink">
                    Active Found Intake
                  </h2>
                  <p className="text-xs text-ink-secondary">
                    Items currently held by community finders
                  </p>
                </div>
                <Link href="/posts?tab=found" className="text-xs font-semibold text-cobalt hover:underline">
                  Browse all
                </Link>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-20 bg-surface border border-hairline rounded animate-pulse" />
                  ))}
                </div>
              ) : recentFound.length === 0 ? (
                <p className="text-sm text-ink-secondary py-6">
                  No found items logged yet. Be the first to post a found item.
                </p>
              ) : (
                <div className="space-y-3">
                  {recentFound.map((item) => (
                    <Link
                      key={item.id}
                      href={`/found-items/${item.id}`}
                      className="block bg-surface border border-hairline rounded p-3.5 hover:border-cobalt transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <span className="text-xs font-medium text-ink-muted">
                            {item.category}
                          </span>
                          <h3 className="text-sm font-semibold text-ink truncate">
                            {item.title}
                          </h3>
                        </div>
                        <StatusBadge status={item.status} />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-ink-muted" />
                          {item.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-ink-muted" />
                          {formatDate(item.foundDate)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Lost Item Reports (Limited to 5) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Recent Lost Item Reports
            </h2>
            <p className="text-sm text-ink-secondary mt-1">
              Five most recently reported missing belongings from community members.
            </p>
          </div>
          <Link
            href="/posts"
            className="text-sm font-semibold text-cobalt hover:underline"
          >
            View all lost and found posts
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-56 bg-surface border border-hairline rounded-md animate-pulse" />
            ))}
          </div>
        ) : recentLost.length === 0 ? (
          <div className="bg-surface border border-hairline rounded-md p-8 text-center">
            <p className="text-sm text-ink-secondary mb-4">
              No lost items have been reported yet.
            </p>
            <Link
              href="/report-lost"
              className="inline-block px-4 py-2 rounded bg-cobalt text-white text-sm font-semibold"
            >
              Report a Lost Item
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentLost.slice(0, 5).map((item) => (
              <article
                key={item.id}
                className="bg-surface border border-hairline rounded-md overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {item.imageUrl ? (
                    <div className="h-44 bg-subtle border-b border-hairline overflow-hidden">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-28 bg-subtle border-b border-hairline flex items-center justify-center text-xs font-medium text-ink-muted">
                      {item.category} report
                    </div>
                  )}

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-ink-secondary">
                        {item.category}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>

                    <h3 className="font-display text-lg font-bold text-ink leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-sm text-ink-secondary line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>

                    <div className="pt-1 space-y-1 text-xs text-ink-secondary">
                      {item.location && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                          <span className="truncate">{item.location}</span>
                        </div>
                      )}
                      {item.lostDate && (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                          <span>Lost on {formatDate(item.lostDate)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-canvas border-t border-hairline flex items-center justify-between">
                  <span className="text-xs text-ink-muted">
                    Posted by {item.user?.username || 'Member'}
                  </span>
                  <Link
                    href={`/lost-items/${item.id}`}
                    className="text-sm font-semibold text-cobalt hover:underline"
                  >
                    Full report
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* About Section */}
      <section id="about" className="bg-surface border-y border-hairline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                Built to turn chance pickups into verified returns.
              </h2>
              <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                Most misplaced items are found within hours, yet owners and finders rarely cross
                paths again. Backtrack gives neighborhoods, transit hubs, and campuses a shared
                record where every report stays searchable and ownership claims are reviewed before
                a handoff happens.
              </p>
              <Link
                href="/about"
                className="inline-block text-sm font-semibold text-cobalt hover:underline"
              >
                Read more about our mission and team
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-canvas border border-hairline rounded-md p-5 space-y-2.5">
                <FileSearch className="w-5 h-5 text-cobalt" />
                <h3 className="font-display text-base font-bold text-ink">
                  Structured reports
                </h3>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  Record category, brand, distinguishing marks, date, and location so matching
                  reports surface quickly.
                </p>
              </div>

              <div className="bg-canvas border border-hairline rounded-md p-5 space-y-2.5">
                <ShieldCheck className="w-5 h-5 text-cobalt" />
                <h3 className="font-display text-base font-bold text-ink">
                  Ownership checks
                </h3>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  Claimants share loss accounts, receipts, matching accessories, or security
                  features for the finder to verify.
                </p>
              </div>

              <div className="bg-canvas border border-hairline rounded-md p-5 space-y-2.5">
                <CheckCircle2 className="w-5 h-5 text-signal-found" />
                <h3 className="font-display text-base font-bold text-ink">
                  Tracked outcomes
                </h3>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  Owners can mark lost items found and finders can approve or reject claims from
                  their profile dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Extra Sections: Reunion Testimonials & Practical Tips */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-14">
        {/* Testimonials */}
        <div>
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-ink">
              Recent Community Reunions
            </h2>
            <p className="text-sm text-ink-secondary mt-1">
              Stories shared by members who recovered their belongings through Backtrack.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <blockquote className="bg-surface border border-hairline rounded-md p-5 space-y-3">
              <p className="text-sm text-ink leading-relaxed">
                &ldquo;My earbuds fell out locking my bike at Westgate. Someone posted the charging
                case that morning, checked my serial number through the claim form, and handed it
                back the same evening.&rdquo;
              </p>
              <footer className="text-xs font-semibold text-ink-secondary pt-2 border-t border-hairline">
                Alex R., Westgate commuter
              </footer>
            </blockquote>

            <blockquote className="bg-surface border border-hairline rounded-md p-5 space-y-3">
              <p className="text-sm text-ink leading-relaxed">
                &ldquo;I found a watch in the park locker room and did not want to hand it to the
                wrong person. Reviewing the engraved initials in the verification request made me
                certain I found the real owner.&rdquo;
              </p>
              <footer className="text-xs font-semibold text-ink-secondary pt-2 border-t border-hairline">
                Maya C., Neighborhood volunteer
              </footer>
            </blockquote>

            <blockquote className="bg-surface border border-hairline rounded-md p-5 space-y-3">
              <p className="text-sm text-ink leading-relaxed">
                &ldquo;Having a direct link to share with the library front desk saved hours of
                calling around. My folio was logged and returned before the end of the week.&rdquo;
              </p>
              <footer className="text-xs font-semibold text-ink-secondary pt-2 border-t border-hairline">
                Samir P., Graduate researcher
              </footer>
            </blockquote>
          </div>
        </div>

        {/* Practical Tips */}
        <div className="bg-surface border border-hairline rounded-md p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-4">
            <Bookmark className="w-5 h-5 text-cobalt" />
            <h2 className="font-display text-xl font-bold text-ink">
              Tips for Reporting Lost and Found Items
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-ink-secondary leading-relaxed">
            <div className="space-y-2">
              <h3 className="font-semibold text-ink">When reporting a lost item</h3>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Include brand, color, approximate size, and any scratches or stickers.</li>
                <li>Narrow down the time window and nearest landmark or station entrance.</li>
                <li>Keep receipts or serial numbers handy in case a finder asks for proof.</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-ink">When reporting a found item</h3>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Describe the general item clearly, but hold back one private detail for verification.</li>
                <li>Avoid posting photos of sensitive ID numbers, credit cards, or house addresses.</li>
                <li>Meet in a staffed, well-lit public location when returning approved items.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
