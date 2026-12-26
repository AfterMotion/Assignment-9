'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, Shield, User as UserIcon, LogOut } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '@/lib/auth-context';

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    router.push('/');
  };

  const navLinkClass = (href: string) => {
    const active = pathname === href;
    return `text-sm font-medium transition-colors ${
      active ? 'text-cobalt font-semibold' : 'text-ink-secondary hover:text-ink'
    }`;
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-hairline">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Logo />

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          <Link href="/" className={navLinkClass('/')}>
            Home
          </Link>
          <Link href="/posts" className={navLinkClass('/posts')}>
            Recent Posts
          </Link>
          <Link href="/about" className={navLinkClass('/about')}>
            About Us
          </Link>
          <Link href="/report-lost" className={navLinkClass('/report-lost')}>
            Report Lost
          </Link>
          <Link href="/report-found" className={navLinkClass('/report-found')}>
            Report Found
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {loading ? (
            <span className="text-xs text-ink-muted">Checking session...</span>
          ) : user ? (
            <>
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded border border-hairline bg-subtle text-ink hover:border-ink transition-colors"
                >
                  <Shield className="w-4 h-4 text-cobalt" />
                  Admin
                </Link>
              )}
              <Link
                href="/profile"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium rounded bg-ink text-white hover:bg-cobalt transition-colors"
              >
                <UserIcon className="w-4 h-4" />
                My Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-ink-secondary hover:text-signal-lost transition-colors"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3.5 py-1.5 text-sm font-medium text-ink hover:text-cobalt transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-1.5 text-sm font-semibold rounded bg-cobalt text-white hover:bg-cobalt-hover transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden p-2 rounded border border-hairline text-ink"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-hairline bg-surface px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2.5">
            <Link href="/" onClick={() => setMobileOpen(false)} className={navLinkClass('/')}>
              Home
            </Link>
            <Link
              href="/posts"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/posts')}
            >
              Recent Posts
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/about')}
            >
              About Us
            </Link>
            <Link
              href="/report-lost"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/report-lost')}
            >
              Report a Lost Item
            </Link>
            <Link
              href="/report-found"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass('/report-found')}
            >
              Report a Found Item
            </Link>
          </div>
          <div className="pt-3 border-t border-hairline flex flex-wrap gap-2">
            {user ? (
              <>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="px-3.5 py-2 text-sm font-medium rounded bg-ink text-white"
                >
                  My Profile
                </Link>
                {user.role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="px-3.5 py-2 text-sm font-medium rounded border border-hairline bg-subtle text-ink"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3.5 py-2 text-sm font-medium text-signal-lost border border-hairline rounded"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2 text-sm font-medium border border-hairline rounded text-ink"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2 text-sm font-semibold rounded bg-cobalt text-white"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
