'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Edit3, KeyRound, Mail, MapPin, Phone, Trash2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { apiRequest, ApiError, formatDate } from '@/lib/api';
import { StatusBadge } from '@/components/StatusBadge';
import { ITEM_CATEGORIES, type ClaimRequest, type FoundItem, type LostItem, type User } from '@/types';

type ProfileTab = 'claims' | 'lost' | 'found';

export default function ProfilePage() {
  const { user, loading, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState<ProfileTab>('claims');

  // Account editing
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // User data lists
  const [claims, setClaims] = useState<ClaimRequest[]>([]);
  const [lostItems, setLostItems] = useState<LostItem[]>([]);
  const [foundItems, setFoundItems] = useState<FoundItem[]>([]);
  const [fetchingLists, setFetchingLists] = useState(true);

  // Feedback
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Inline edit state for lost or found items
  const [editingLost, setEditingLost] = useState<LostItem | null>(null);
  const [editingFound, setEditingFound] = useState<FoundItem | null>(null);

  const loadAll = useCallback(async () => {
    if (!user) return;
    setFetchingLists(true);
    try {
      const [myClaims, myLost, myFound] = await Promise.all([
        apiRequest<ClaimRequest[]>('/claims/mine', { auth: true }),
        apiRequest<LostItem[]>('/lost-items/mine', { auth: true }),
        apiRequest<FoundItem[]>('/found-items/mine', { auth: true }),
      ]);
      setClaims(myClaims);
      setLostItems(myLost);
      setFoundItems(myFound);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load profile activity.');
    } finally {
      setFetchingLists(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      setEmail(user.email);
      setPhone(user.phone || '');
      setBio(user.bio || '');
      loadAll();
    }
  }, [user, loadAll]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 text-sm text-ink-secondary">
        Loading profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14">
        <div className="bg-surface border border-hairline rounded-md p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-ink">Sign in to view your profile</h1>
          <p className="text-sm text-ink-secondary">
            Manage your account details, claim requests, lost item reports, and found item
            reviews.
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

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSavingProfile(true);
    try {
      const updated = await apiRequest<User>('/auth/profile', {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ username, email, phone, bio }),
      });
      setUser(updated);
      setMessage('Profile details saved.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLostStatus = async (item: LostItem) => {
    const nextStatus = item.status === 'LOST' ? 'FOUND' : 'LOST';
    try {
      await apiRequest(`/lost-items/${item.id}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status: nextStatus }),
      });
      setMessage(nextStatus === 'FOUND' ? 'Lost item marked as Found.' : 'Report reopened as Lost.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update status.');
    }
  };

  const handleSaveLostEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLost) return;
    try {
      await apiRequest(`/lost-items/${editingLost.id}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({
          category: editingLost.category,
          title: editingLost.title,
          description: editingLost.description,
          location: editingLost.location || '',
          lostDate: editingLost.lostDate ? editingLost.lostDate.slice(0, 10) : '',
        }),
      });
      setEditingLost(null);
      setMessage('Lost item report updated.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save changes.');
    }
  };

  const handleDeleteLost = async (id: string) => {
    if (!window.confirm('Delete this lost item report?')) return;
    try {
      await apiRequest(`/lost-items/${id}`, { method: 'DELETE', auth: true });
      setMessage('Lost item report deleted.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete lost report.');
    }
  };

  const handleFoundStatus = async (id: string, status: 'OPEN' | 'APPROVED' | 'REJECTED') => {
    try {
      await apiRequest(`/found-items/${id}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status }),
      });
      setMessage('Found item status updated.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update found item status.');
    }
  };

  const handleSaveFoundEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFound) return;
    try {
      await apiRequest(`/found-items/${editingFound.id}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({
          category: editingFound.category,
          title: editingFound.title,
          description: editingFound.description,
          location: editingFound.location,
          foundDate: editingFound.foundDate.slice(0, 10),
        }),
      });
      setEditingFound(null);
      setMessage('Found item report updated.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save changes.');
    }
  };

  const handleDeleteFound = async (id: string) => {
    if (!window.confirm('Delete this found item report?')) return;
    try {
      await apiRequest(`/found-items/${id}`, { method: 'DELETE', auth: true });
      setMessage('Found item report deleted.');
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete found report.');
    }
  };

  const handleClaimDecision = async (claimId: string, status: 'APPROVED' | 'REJECTED') => {
    const reviewerNote = window.prompt(
      status === 'APPROVED'
        ? 'Optional pickup note for the verified owner:'
        : 'Optional reason for rejecting this claim:'
    );
    if (reviewerNote === null) return;
    try {
      await apiRequest(`/claims/${claimId}/decision`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status, reviewerNote }),
      });
      setMessage(
        status === 'APPROVED'
          ? 'Claim approved and found item marked as owner found.'
          : 'Claim rejected.'
      );
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to review claim.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">My Profile</h1>
          <p className="text-sm text-ink-secondary">
            Account details, claim verification status, and your reported items.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/change-password"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-hairline bg-surface text-sm font-medium text-ink hover:border-ink"
          >
            <KeyRound className="w-4 h-4 text-cobalt" />
            Change Password
          </Link>
          <Link
            href="/report-lost"
            className="px-4 py-2 rounded bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-hover"
          >
            Report Lost
          </Link>
        </div>
      </div>

      {message && (
        <div className="p-3.5 rounded bg-signal-foundSoft border border-signal-found/30 text-sm text-signal-found">
          {message}
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="p-3.5 rounded bg-signal-lostSoft border border-signal-lost/30 text-sm text-signal-lost"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Account Form */}
        <section className="lg:col-span-4 bg-surface border border-hairline rounded-md p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Account Information</h2>
            <p className="text-xs text-ink-secondary mt-0.5">
              Update your username, email, or contact notes.
            </p>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="profile-username" className="block text-xs font-semibold text-ink">
                Username
              </label>
              <input
                id="profile-username"
                type="text"
                required
                minLength={3}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="profile-email" className="block text-xs font-semibold text-ink">
                Email address
              </label>
              <input
                id="profile-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="profile-phone" className="block text-xs font-semibold text-ink">
                Phone (optional)
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="profile-bio" className="block text-xs font-semibold text-ink">
                Short bio (optional)
              </label>
              <textarea
                id="profile-bio"
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full py-2.5 px-4 rounded bg-ink text-white text-sm font-semibold hover:bg-cobalt disabled:opacity-60 transition-colors"
            >
              {savingProfile ? 'Saving changes...' : 'Save profile changes'}
            </button>
          </form>
        </section>

        {/* Subsections */}
        <section className="lg:col-span-8 space-y-5">
          <div className="flex flex-wrap gap-2 border-b border-hairline pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('claims')}
              className={`px-4 py-2 rounded text-sm font-semibold transition-colors ${
                activeTab === 'claims'
                  ? 'bg-cobalt text-white'
                  : 'bg-surface border border-hairline text-ink-secondary hover:text-ink'
              }`}
            >
              My Claim Requests ({claims.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lost')}
              className={`px-4 py-2 rounded text-sm font-semibold transition-colors ${
                activeTab === 'lost'
                  ? 'bg-cobalt text-white'
                  : 'bg-surface border border-hairline text-ink-secondary hover:text-ink'
              }`}
            >
              My Lost Items ({lostItems.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('found')}
              className={`px-4 py-2 rounded text-sm font-semibold transition-colors ${
                activeTab === 'found'
                  ? 'bg-cobalt text-white'
                  : 'bg-surface border border-hairline text-ink-secondary hover:text-ink'
              }`}
            >
              My Found Items ({foundItems.length})
            </button>
          </div>

          {fetchingLists ? (
            <div className="bg-surface border border-hairline rounded-md p-8 text-sm text-ink-secondary">
              Loading your records...
            </div>
          ) : activeTab === 'claims' ? (
            <div className="space-y-4">
              {claims.length === 0 ? (
                <div className="bg-surface border border-hairline rounded-md p-8 text-center space-y-3">
                  <p className="text-sm text-ink-secondary">
                    You have not submitted any claim requests yet.
                  </p>
                  <Link
                    href="/posts?tab=found"
                    className="inline-block text-sm font-semibold text-cobalt hover:underline"
                  >
                    Browse found items
                  </Link>
                </div>
              ) : (
                claims.map((claim) => (
                  <div
                    key={claim.id}
                    className="bg-surface border border-hairline rounded-md p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/found-items/${claim.foundItemId}`}
                          className="font-display text-lg font-bold text-ink hover:text-cobalt"
                        >
                          {claim.foundItem?.title || 'Found item'}
                        </Link>
                        <p className="text-xs text-ink-muted">
                          {claim.foundItem?.category} / Submitted on {formatDate(claim.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={claim.status} />
                    </div>

                    <p className="text-sm text-ink-secondary">
                      {claim.foundItem?.description}
                    </p>

                    <div className="bg-canvas border border-hairline rounded p-3.5 text-xs space-y-1.5">
                      <span className="font-semibold text-ink block">
                        Finder contact information
                      </span>
                      <div className="flex flex-wrap gap-4 text-ink-secondary">
                        <span>Finder: {claim.foundItem?.user?.username || 'Member'}</span>
                        {(claim.foundItem?.contactEmail || claim.foundItem?.user?.email) && (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="w-3.5 h-3.5" />
                            {claim.foundItem?.contactEmail || claim.foundItem?.user?.email}
                          </span>
                        )}
                        {claim.foundItem?.contactPhone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5" />
                            {claim.foundItem.contactPhone}
                          </span>
                        )}
                      </div>
                    </div>

                    {claim.reviewerNote && (
                      <p className="text-xs text-ink bg-subtle border border-hairline rounded p-2.5">
                        Finder review note: {claim.reviewerNote}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          ) : activeTab === 'lost' ? (
            <div className="space-y-4">
              {editingLost && (
                <form
                  onSubmit={handleSaveLostEdit}
                  className="bg-subtle border border-cobalt rounded-md p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-ink">
                      Edit Lost Item Report
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingLost(null)}
                      className="text-xs text-ink-secondary hover:text-ink"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={editingLost.category}
                      onChange={(e) =>
                        setEditingLost({ ...editingLost, category: e.target.value })
                      }
                      className="px-3 py-2 text-sm bg-surface border border-hairline rounded"
                    >
                      {ITEM_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={editingLost.location || ''}
                      onChange={(e) =>
                        setEditingLost({ ...editingLost, location: e.target.value })
                      }
                      placeholder="Location"
                      className="px-3 py-2 text-sm bg-surface border border-hairline rounded"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={editingLost.title}
                    onChange={(e) => setEditingLost({ ...editingLost, title: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-surface border border-hairline rounded"
                  />
                  <textarea
                    rows={3}
                    required
                    value={editingLost.description}
                    onChange={(e) =>
                      setEditingLost({ ...editingLost, description: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-surface border border-hairline rounded"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-cobalt text-white text-xs font-semibold"
                  >
                    Save Lost Report
                  </button>
                </form>
              )}

              {lostItems.length === 0 ? (
                <div className="bg-surface border border-hairline rounded-md p-8 text-center space-y-3">
                  <p className="text-sm text-ink-secondary">
                    You have not reported any lost items.
                  </p>
                  <Link
                    href="/report-lost"
                    className="inline-block text-sm font-semibold text-cobalt hover:underline"
                  >
                    Report a Lost Item
                  </Link>
                </div>
              ) : (
                lostItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-surface border border-hairline rounded-md p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/lost-items/${item.id}`}
                          className="font-display text-lg font-bold text-ink hover:text-cobalt"
                        >
                          {item.title}
                        </Link>
                        <div className="flex flex-wrap gap-3 text-xs text-ink-muted mt-0.5">
                          <span>{item.category}</span>
                          {item.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {item.location}
                            </span>
                          )}
                          {item.lostDate && <span>Lost {formatDate(item.lostDate)}</span>}
                        </div>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>

                    <p className="text-sm text-ink-secondary">{item.description}</p>

                    <div className="pt-2 border-t border-hairline flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleLostStatus(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-signal-foundSoft text-signal-found border border-signal-found/30 text-xs font-semibold hover:opacity-90"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {item.status === 'LOST' ? 'Mark as Found' : 'Reopen as Lost'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingLost(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-hairline bg-canvas text-xs font-semibold text-ink hover:border-ink"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLost(item.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-signal-lost/30 text-signal-lost text-xs font-semibold hover:bg-signal-lostSoft"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {editingFound && (
                <form
                  onSubmit={handleSaveFoundEdit}
                  className="bg-subtle border border-cobalt rounded-md p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-ink">
                      Edit Found Item Report
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingFound(null)}
                      className="text-xs text-ink-secondary hover:text-ink"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={editingFound.category}
                      onChange={(e) =>
                        setEditingFound({ ...editingFound, category: e.target.value })
                      }
                      className="px-3 py-2 text-sm bg-surface border border-hairline rounded"
                    >
                      {ITEM_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      value={editingFound.location}
                      onChange={(e) =>
                        setEditingFound({ ...editingFound, location: e.target.value })
                      }
                      className="px-3 py-2 text-sm bg-surface border border-hairline rounded"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={editingFound.title}
                    onChange={(e) => setEditingFound({ ...editingFound, title: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-surface border border-hairline rounded"
                  />
                  <textarea
                    rows={3}
                    required
                    value={editingFound.description}
                    onChange={(e) =>
                      setEditingFound({ ...editingFound, description: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-surface border border-hairline rounded"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-cobalt text-white text-xs font-semibold"
                  >
                    Save Found Report
                  </button>
                </form>
              )}

              {foundItems.length === 0 ? (
                <div className="bg-surface border border-hairline rounded-md p-8 text-center space-y-3">
                  <p className="text-sm text-ink-secondary">
                    You have not reported any found items.
                  </p>
                  <Link
                    href="/report-found"
                    className="inline-block text-sm font-semibold text-cobalt hover:underline"
                  >
                    Report a Found Item
                  </Link>
                </div>
              ) : (
                foundItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-surface border border-hairline rounded-md p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/found-items/${item.id}`}
                          className="font-display text-lg font-bold text-ink hover:text-cobalt"
                        >
                          {item.title}
                        </Link>
                        <div className="flex flex-wrap gap-3 text-xs text-ink-muted mt-0.5">
                          <span>{item.category}</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {item.location}
                          </span>
                          <span>Found {formatDate(item.foundDate)}</span>
                        </div>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>

                    <p className="text-sm text-ink-secondary">{item.description}</p>

                    <div className="pt-2 border-t border-hairline flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingFound(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-hairline bg-canvas text-xs font-semibold text-ink hover:border-ink"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFound(item.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-signal-lost/30 text-signal-lost text-xs font-semibold hover:bg-signal-lostSoft"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>

                      <select
                        aria-label="Update found item owner status"
                        value={item.status}
                        onChange={(e) =>
                          handleFoundStatus(
                            item.id,
                            e.target.value as 'OPEN' | 'APPROVED' | 'REJECTED'
                          )
                        }
                        className="px-3 py-1.5 rounded border border-hairline bg-canvas text-xs font-semibold text-ink"
                      >
                        <option value="OPEN">Awaiting actual owner</option>
                        <option value="APPROVED">Approved (Found actual owner)</option>
                        <option value="REJECTED">Rejected (Owner not verified)</option>
                      </select>
                    </div>

                    {/* Incoming claims on this found item */}
                    {item.claims && item.claims.length > 0 && (
                      <div className="bg-canvas border border-hairline rounded p-4 space-y-3">
                        <h4 className="text-xs font-bold text-ink">
                          Ownership claim requests ({item.claims.length})
                        </h4>
                        {item.claims.map((claim) => (
                          <div
                            key={claim.id}
                            className="bg-surface border border-hairline rounded p-3 space-y-2 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-ink">
                                {claim.claimant?.username} ({claim.contactEmail || claim.claimant?.email})
                              </span>
                              <StatusBadge status={claim.status} />
                            </div>
                            <p className="text-ink-secondary">{claim.ownershipDetails}</p>
                            <p className="text-ink-muted">Loss account: {claim.lostAccount}</p>
                            {claim.status === 'PENDING' && (
                              <div className="flex gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => handleClaimDecision(claim.id, 'APPROVED')}
                                  className="px-3 py-1 rounded bg-signal-found text-white font-semibold"
                                >
                                  Approve (Actual owner)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleClaimDecision(claim.id, 'REJECTED')}
                                  className="px-3 py-1 rounded border border-signal-lost/40 text-signal-lost font-semibold"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
