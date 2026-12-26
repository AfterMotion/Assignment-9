export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl font-bold text-ink">Privacy Policy</h1>
      <div className="bg-surface border border-hairline rounded-md p-6 sm:p-8 space-y-4 text-sm text-ink-secondary leading-relaxed">
        <p>
          We store your account username, email address, securely hashed password, and any lost,
          found, or claim details you voluntarily submit so items can be matched and returned.
        </p>
        <p>
          Contact details on lost or found reports are optional. Ownership verification details in a
          claim request are visible only to the finder of the item, the claimant, and site
          administrators for moderation.
        </p>
        <p>
          You can edit your profile details or delete your item reports at any time from your
          profile dashboard.
        </p>
      </div>
    </div>
  );
}
