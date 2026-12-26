import Link from 'next/link';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="bg-surface border-t border-hairline mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Logo />
            <p className="text-sm text-ink-secondary max-w-md leading-relaxed">
              Backtrack is a community lost and found registry built to connect people who
              misplaced personal belongings with neighbors and transit riders who picked them up.
            </p>
            <p className="text-sm text-ink-secondary">
              Contact desk:{' '}
              <a
                href="mailto:support@backtrack-registry.org"
                className="text-cobalt font-medium hover:underline"
              >
                support@backtrack-registry.org
              </a>
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-semibold text-ink">Registry</h3>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/posts" className="hover:text-ink transition-colors">
                  View Recent Posts
                </Link>
              </li>
              <li>
                <Link href="/report-lost" className="hover:text-ink transition-colors">
                  Report a Lost Item
                </Link>
              </li>
              <li>
                <Link href="/report-found" className="hover:text-ink transition-colors">
                  Report a Found Item
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-ink transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-semibold text-ink">Legal and Social</h3>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/terms" className="hover:text-ink transition-colors">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-ink transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-ink transition-colors"
                >
                  GitHub Community
                </a>
              </li>
              <li>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-ink transition-colors"
                >
                  Community Updates
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-hairline flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink-muted">
          <p>Copyright {new Date().getFullYear()} Backtrack Lost & Found Registry. All rights reserved.</p>
          <p>Built for honest returns and verified handoffs.</p>
        </div>
      </div>
    </footer>
  );
}
