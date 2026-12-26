'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { apiRequest, ApiError } from '@/lib/api';

export default function ChangePasswordPage() {
  const { user, loading } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-sm text-ink-secondary">
        Loading session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-surface border border-hairline rounded-md p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-ink">Sign in required</h1>
          <p className="text-sm text-ink-secondary">
            Please log in before changing your account password.
          </p>
          <Link
            href="/login"
            className="inline-block px-5 py-2.5 rounded bg-cobalt text-white text-sm font-semibold"
          >
            Login
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      setSuccess('Your password has been updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to change password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-surface border border-hairline rounded-md p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-ink">Change Password</h1>
          <p className="text-sm text-ink-secondary">
            Update the password for {user.username}.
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
        {success && (
          <div className="p-3 rounded bg-signal-foundSoft border border-signal-found/30 text-sm text-signal-found">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="currentPassword" className="block text-sm font-medium text-ink">
              Current password
            </label>
            <input
              id="currentPassword"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="newPassword" className="block text-sm font-medium text-ink">
              New password
            </label>
            <input
              id="newPassword"
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirmNewPassword" className="block text-sm font-medium text-ink">
              Confirm new password
            </label>
            <input
              id="confirmNewPassword"
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <Link
              href="/profile"
              className="px-4 py-2.5 rounded border border-hairline text-sm font-medium text-ink-secondary hover:text-ink"
            >
              Back to Profile
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-hover disabled:opacity-60"
            >
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
