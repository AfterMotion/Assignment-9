'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Calendar, Mail, MapPin, Phone, ShieldCheck, Trash2 } from 'lucide-react';
import { apiRequest, ApiError, formatDate } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { StatusBadge } from '@/components/StatusBadge';
import { ImageUploader } from '@/components/ImageUploader';
import type { ClaimRequest, FoundItem } from '@/types';

export default function FoundItemDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [item, setItem] = useState<FoundItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Claim submission form state
  const [ownershipDetails, setOwnershipDetails] = useState('');
  const [lostAccount, setLostAccount] = useState('');
  const [proofOfPurchase, setProofOfPurchase] = useState('');
  const [proofImageUrl, setProofImageUrl] = useState('');
  const [matchingAccessories, setMatchingAccessories] = useState('');
  const [securityFeatures, setSecurityFeatures] = useState('');
  const [thirdPartyConfirmation, setThirdPartyConfirmation] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);

  const loadItem = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest<FoundItem>(`/found-items/${params.id}`);
      setItem(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Found item report not found.');
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadItem();
  }, [loadItem]);

  const isOwnerOrAdmin = Boolean(user && item && (user.id === item.userId || user.role === 'ADMIN'));

  const handleSubmitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;
    setError('');
    setFeedback('');
    setSubmittingClaim(true);
    try {
      await apiRequest<ClaimRequest>(`/claims/found-item/${item.id}`, {
        method: 'POST',
        auth: true,
        body: JSON.stringify({
          ownershipDetails,
          lostAccount,
          proofOfPurchase,
          proofImageUrl,
          matchingAccessories,
          securityFeatures,
          thirdPartyConfirmation,
          contactPhone,
          contactEmail: contactEmail || user?.email || '',
        }),
      });
      setFeedback('Ownership claim submitted. You can track review updates in My Profile.');
      await loadItem();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit claim request.');
    } finally {
      setSubmittingClaim(false);
    }
  };

  const handleClaimDecision = async (claimId: string, status: 'APPROVED' | 'REJECTED') => {
    const reviewerNote = window.prompt(
      status === 'APPROVED'
        ? 'Optional pickup or verification note for the owner:'
        : 'Optional reason for rejecting this claim:'
    );
    if (reviewerNote === null) return;

    try {
      await apiRequest(`/claims/${claimId}/decision`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status, reviewerNote }),
      });
      setFeedback(
        status === 'APPROVED'
          ? 'Claim approved and found item status updated.'
          : 'Claim rejected.'
      );
      await loadItem();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update claim.');
    }
  };

  const handleItemStatus = async (status: 'OPEN' | 'APPROVED' | 'REJECTED') => {
    if (!item) return;
    try {
      await apiRequest(`/found-items/${item.id}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status }),
      });
      setFeedback('Item verification status updated.');
      await loadItem();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update item status.');
    }
  };

  const handleDelete = async () => {
    if (!item || !window.confirm('Delete this found item report permanently?')) return;
    try {
      await apiRequest(`/found-items/${item.id}`, { method: 'DELETE', auth: true });
      router.push('/profile');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to delete report.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 text-sm text-ink-secondary">
        Loading found item report...
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-surface border border-hairline rounded-md p-8 text-center space-y-3">
          <h1 className="font-display text-xl font-bold text-ink">Report unavailable</h1>
          <p className="text-sm text-ink-secondary">{error || 'Found item not found.'}</p>
          <Link href="/posts" className="inline-block text-sm font-semibold text-cobalt hover:underline">
            Back to recent posts
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <Link href="/posts?tab=found" className="inline-block text-sm font-medium text-ink-secondary hover:text-ink">
        Back to found items
      </Link>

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
                Found Item / {item.category}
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
                  <span className="block text-xs text-ink-muted">Location found</span>
                  <span className="text-ink font-medium">{item.location}</span>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
                <div>
                  <span className="block text-xs text-ink-muted">Date found</span>
                  <span className="text-ink font-medium">{formatDate(item.foundDate)}</span>
                </div>
              </div>

              {item.contactPhone && (
                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
                  <div>
                    <span className="block text-xs text-ink-muted">Finder phone</span>
                    <span className="text-ink font-medium">{item.contactPhone}</span>
                  </div>
                </div>
              )}

              {item.contactEmail && (
                <div className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-ink-muted mt-0.5 shrink-0" />
                  <div>
                    <span className="block text-xs text-ink-muted">Finder email</span>
                    <span className="text-ink font-medium">{item.contactEmail}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-ink-muted">
                Logged by {item.user?.username || 'Finder'} ({item._count?.claims || 0} claim requests)
              </span>

              {isOwnerOrAdmin && (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Update item owner verification status"
                    value={item.status}
                    onChange={(e) =>
                      handleItemStatus(e.target.value as 'OPEN' | 'APPROVED' | 'REJECTED')
                    }
                    className="px-3 py-1.5 rounded border border-hairline bg-canvas text-xs font-semibold text-ink"
                  >
                    <option value="OPEN">Status: Awaiting owner</option>
                    <option value="APPROVED">Status: Approved (Owner Found)</option>
                    <option value="REJECTED">Status: Rejected (Not Actual Owner)</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-signal-lost/40 text-signal-lost text-xs font-semibold hover:bg-signal-lostSoft"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Finder Claim Review Section */}
      {isOwnerOrAdmin ? (
        <section className="bg-surface border border-hairline rounded-md p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">
              Submitted Ownership Claims ({item.claims?.length || 0})
            </h2>
            <p className="text-sm text-ink-secondary">
              Verify ownership details carefully before approving a claim.
            </p>
          </div>

          {!item.claims || item.claims.length === 0 ? (
            <p className="text-sm text-ink-secondary py-4">
              No ownership claims have been submitted for this item yet.
            </p>
          ) : (
            <div className="space-y-4">
              {item.claims.map((claim) => (
                <div
                  key={claim.id}
                  className="bg-canvas border border-hairline rounded-md p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-ink">
                        Claimant: {claim.claimant?.username}
                      </span>
                      <span className="ml-2 text-xs text-ink-muted">
                        ({claim.contactEmail || claim.claimant?.email})
                      </span>
                    </div>
                    <StatusBadge status={claim.status} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-xs font-semibold text-ink-muted block">
                        Distinguishing marks and description
                      </span>
                      <p className="text-ink mt-0.5">{claim.ownershipDetails}</p>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-ink-muted block">
                        Loss account
                      </span>
                      <p className="text-ink mt-0.5">{claim.lostAccount}</p>
                    </div>
                    {claim.proofOfPurchase && (
                      <div>
                        <span className="text-xs font-semibold text-ink-muted block">
                          Proof of purchase / documentation
                        </span>
                        <p className="text-ink mt-0.5">{claim.proofOfPurchase}</p>
                      </div>
                    )}
                    {claim.matchingAccessories && (
                      <div>
                        <span className="text-xs font-semibold text-ink-muted block">
                          Matching accessories
                        </span>
                        <p className="text-ink mt-0.5">{claim.matchingAccessories}</p>
                      </div>
                    )}
                    {claim.securityFeatures && (
                      <div>
                        <span className="text-xs font-semibold text-ink-muted block">
                          Security features
                        </span>
                        <p className="text-ink mt-0.5">{claim.securityFeatures}</p>
                      </div>
                    )}
                    {claim.thirdPartyConfirmation && (
                      <div>
                        <span className="text-xs font-semibold text-ink-muted block">
                          Third-party confirmation
                        </span>
                        <p className="text-ink mt-0.5">{claim.thirdPartyConfirmation}</p>
                      </div>
                    )}
                  </div>

                  {claim.proofImageUrl && (
                    <div>
                      <span className="text-xs font-semibold text-ink-muted block mb-1">
                        Uploaded proof image
                      </span>
                      <img
                        src={claim.proofImageUrl}
                        alt="Ownership proof"
                        className="h-32 w-48 object-cover rounded border border-hairline"
                      />
                    </div>
                  )}

                  {claim.status === 'PENDING' && (
                    <div className="pt-2 flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleClaimDecision(claim.id, 'APPROVED')}
                        className="px-4 py-2 rounded bg-signal-found text-white text-xs font-semibold hover:opacity-90"
                      >
                        Approve Claim (Owner Found)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleClaimDecision(claim.id, 'REJECTED')}
                        className="px-4 py-2 rounded border border-signal-lost/40 text-signal-lost text-xs font-semibold hover:bg-signal-lostSoft"
                      >
                        Reject Claim
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        /* Claimant Verification Form */
        <section className="bg-surface border border-hairline rounded-md p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-cobalt shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-xl font-bold text-ink">
                Claim This Found Item
              </h2>
              <p className="text-sm text-ink-secondary">
                Provide ownership verification details so the finder can confirm this item belongs
                to you.
              </p>
            </div>
          </div>

          {!user ? (
            <div className="bg-canvas border border-hairline rounded p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-sm text-ink-secondary">
                Please sign in to submit an ownership claim and track finder updates.
              </p>
              <Link
                href="/login"
                className="px-4 py-2 rounded bg-cobalt text-white text-sm font-semibold shrink-0"
              >
                Login to claim
              </Link>
            </div>
          ) : item.status === 'APPROVED' ? (
            <div className="bg-signal-foundSoft border border-signal-found/30 rounded p-4 text-sm text-signal-found">
              This item has already been approved for return to its verified owner.
            </div>
          ) : item.myClaim ? (
            <div className="bg-canvas border border-hairline rounded p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-ink">Your submitted claim request</span>
                <StatusBadge status={item.myClaim.status} />
              </div>
              <p className="text-sm text-ink-secondary">{item.myClaim.ownershipDetails}</p>
              {item.myClaim.reviewerNote && (
                <p className="text-xs text-ink bg-surface border border-hairline rounded p-2.5">
                  Finder note: {item.myClaim.reviewerNote}
                </p>
              )}
              <Link href="/profile" className="inline-block text-xs font-semibold text-cobalt hover:underline">
                View all claim requests in My Profile
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmitClaim} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="ownershipDetails" className="block text-sm font-medium text-ink">
                  Detailed description and distinguishing marks
                </label>
                <textarea
                  id="ownershipDetails"
                  required
                  minLength={10}
                  rows={3}
                  value={ownershipDetails}
                  onChange={(e) => setOwnershipDetails(e.target.value)}
                  placeholder="Describe unique scratches, engravings, stickers, contents, or markings not shown publicly."
                  className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="lostAccount" className="block text-sm font-medium text-ink">
                  Detailed loss account
                </label>
                <textarea
                  id="lostAccount"
                  required
                  minLength={10}
                  rows={3}
                  value={lostAccount}
                  onChange={(e) => setLostAccount(e.target.value)}
                  placeholder="Explain when, where, and how you realized the item went missing."
                  className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="proofOfPurchase" className="block text-sm font-medium text-ink">
                    Proof of purchase or documentation (optional)
                  </label>
                  <input
                    id="proofOfPurchase"
                    type="text"
                    value={proofOfPurchase}
                    onChange={(e) => setProofOfPurchase(e.target.value)}
                    placeholder="Order number, receipt ID, or serial suffix"
                    className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="matchingAccessories" className="block text-sm font-medium text-ink">
                    Matching accessories (optional)
                  </label>
                  <input
                    id="matchingAccessories"
                    type="text"
                    value={matchingAccessories}
                    onChange={(e) => setMatchingAccessories(e.target.value)}
                    placeholder="Case, strap, keychain, or charger at home"
                    className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="securityFeatures" className="block text-sm font-medium text-ink">
                    Security features (optional)
                  </label>
                  <input
                    id="securityFeatures"
                    type="text"
                    value={securityFeatures}
                    onChange={(e) => setSecurityFeatures(e.target.value)}
                    placeholder="Lock screen photo, PIN hint, or Find My device name"
                    className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="thirdPartyConfirmation" className="block text-sm font-medium text-ink">
                    Third-party confirmation (optional)
                  </label>
                  <input
                    id="thirdPartyConfirmation"
                    type="text"
                    value={thirdPartyConfirmation}
                    onChange={(e) => setThirdPartyConfirmation(e.target.value)}
                    placeholder="Witness or front-desk staff reference"
                    className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="claimPhone" className="block text-sm font-medium text-ink">
                    Your contact phone (optional)
                  </label>
                  <input
                    id="claimPhone"
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="claimEmail" className="block text-sm font-medium text-ink">
                    Your contact email
                  </label>
                  <input
                    id="claimEmail"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder={user.email}
                    className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-hairline rounded focus:border-cobalt focus:outline-none"
                  />
                </div>
              </div>

              <ImageUploader
                value={proofImageUrl}
                onChange={setProofImageUrl}
                label="Upload proof photo or ownership document (optional)"
              />

              <button
                type="submit"
                disabled={submittingClaim}
                className="px-5 py-2.5 rounded bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-hover disabled:opacity-60 transition-colors"
              >
                {submittingClaim ? 'Submitting verification...' : 'Submit Claim Request'}
              </button>
            </form>
          )}
        </section>
      )}

      {/* Potential Lost Matches */}
      {item.potentialMatches && item.potentialMatches.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-ink">
            Related Lost Reports in {item.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {item.potentialMatches.map((match) => (
              <Link
                key={match.id}
                href={`/lost-items/${match.id}`}
                className="bg-surface border border-hairline rounded-md p-4 hover:border-cobalt transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-ink-muted">{match.category}</span>
                  <StatusBadge status={match.status} />
                </div>
                <h3 className="text-sm font-bold text-ink">{match.title}</h3>
                <p className="text-xs text-ink-secondary">
                  {match.location || 'Location not specified'}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
