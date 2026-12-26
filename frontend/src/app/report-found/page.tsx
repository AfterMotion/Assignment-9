'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { apiRequest, ApiError } from '@/lib/api';
import { ImageUploader } from '@/components/ImageUploader';
import { ITEM_CATEGORIES, type FoundItem } from '@/types';

export default function ReportFoundPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [category, setCategory] = useState<string>(ITEM_CATEGORIES[0]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [foundDate, setFoundDate] = useState(new Date().toISOString().split('T')[0]);
  const [location, setLocation] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-sm text-ink-secondary">
        Loading your session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14">
        <div className="bg-surface border border-hairline rounded-md p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-ink">
            Sign in to report a found item
          </h1>
          <p className="text-sm text-ink-secondary">
            An account lets you review ownership verification requests and approve or reject
            claims safely.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="px-5 py-2.5 rounded bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-hover"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="px-5 py-2.5 rounded border border-hairline bg-canvas text-ink text-sm font-semibold"
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const created = await apiRequest<FoundItem>('/found-items', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({
          category,
          title,
          description,
          foundDate,
          location,
          contactPhone,
          contactEmail,
          imageUrl,
        }),
      });
      router.push(`/found-items/${created.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to publish found item report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-bold text-ink">Report a Found Item</h1>
        <p className="text-sm text-ink-secondary">
          Log what you discovered so the owner can submit ownership proof through the claim
          workflow.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface border border-hairline rounded-md p-6 sm:p-8 space-y-5"
      >
        {error && (
          <div
            role="alert"
            className="p-3 rounded bg-signal-lostSoft border border-signal-lost/30 text-sm text-signal-lost"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="category" className="block text-sm font-medium text-ink">
              Item Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
            >
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="foundDate" className="block text-sm font-medium text-ink">
              Date Found
            </label>
            <input
              id="foundDate"
              type="date"
              required
              value={foundDate}
              onChange={(e) => setFoundDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="title" className="block text-sm font-medium text-ink">
            Item Title
          </label>
          <input
            id="title"
            type="text"
            required
            minLength={3}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Tortoiseshell Glasses Found at Library"
            className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="description" className="block text-sm font-medium text-ink">
            Detailed Description
          </label>
          <textarea
            id="description"
            required
            minLength={10}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe color, type, and general condition. Keep one unique detail private to verify the owner."
            className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="location" className="block text-sm font-medium text-ink">
            Location Found
          </label>
          <input
            id="location"
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Central Station South Concourse"
            className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="contactPhone" className="block text-sm font-medium text-ink">
              Contact Phone (optional)
            </label>
            <input
              id="contactPhone"
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contactEmail" className="block text-sm font-medium text-ink">
              Contact Email (optional)
            </label>
            <input
              id="contactEmail"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder={user.email}
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
            />
          </div>
        </div>

        <ImageUploader value={imageUrl} onChange={setImageUrl} label="Upload Found Item Image (ImgBB, optional)" />

        <div className="pt-2 flex items-center justify-end gap-3">
          <Link
            href="/posts"
            className="px-4 py-2.5 rounded border border-hairline text-sm font-medium text-ink-secondary hover:text-ink"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded bg-ink text-white text-sm font-semibold hover:bg-cobalt disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Publishing report...' : 'Publish Found Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
