'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { ApiError } from '@/lib/api';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await login(identifier, password);
      router.push(loggedInUser.role === 'ADMIN' ? '/admin' : '/profile');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (id: string, pass: string) => {
    setIdentifier(id);
    setPassword(pass);
    setError('');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-surface border border-hairline rounded-md p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-ink">Sign in to Backtrack</h1>
          <p className="text-sm text-ink-secondary">
            Enter your username or email address and password.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded bg-signal-lostSoft border border-signal-lost/30 text-sm text-signal-lost"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="identifier" className="block text-sm font-medium text-ink">
              Username or email address
            </label>
            <input
              id="identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="alex_rivera or alex@backtrack.local"
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-sm font-medium text-ink">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-hover disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="pt-4 border-t border-hairline space-y-2.5">
          <p className="text-xs font-medium text-ink-secondary">
            Quick demo accounts for review:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('alex@backtrack.local', 'Password123!')}
              className="px-3 py-2 text-xs font-medium rounded border border-hairline bg-canvas hover:border-cobalt text-ink text-left"
            >
              Member: alex_rivera
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@backtrack.local', 'Admin123!')}
              className="px-3 py-2 text-xs font-medium rounded border border-hairline bg-canvas hover:border-cobalt text-ink text-left"
            >
              Admin: admin_sara
            </button>
          </div>
        </div>

        <p className="text-sm text-ink-secondary text-center">
          New to Backtrack?{' '}
          <Link href="/register" className="text-cobalt font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
