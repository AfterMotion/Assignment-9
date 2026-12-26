import Link from 'next/link';

const TEAM = [
  {
    initials: 'SR',
    name: 'Sara Rahman',
    role: 'Registry Coordinator',
    bio: 'Oversees community moderation, station partnerships, and safe handoff guidelines.',
  },
  {
    initials: 'MC',
    name: 'Maya Chen',
    role: 'Verification Lead',
    bio: 'Designs ownership proof workflows so finders can confirm genuine owners confidently.',
  },
  {
    initials: 'DK',
    name: 'Daniel Kim',
    role: 'Systems Maintainer',
    bio: 'Maintains search indexing, match suggestions, and accessibility across all devices.',
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <section className="space-y-4">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
          About Backtrack
        </h1>
        <p className="text-base text-ink-secondary leading-relaxed">
          Backtrack started with a simple observation: people lose important everyday objects in
          public spaces, and honest finders often have no reliable way to locate the owner once
          they leave the spot.
        </p>
        <p className="text-base text-ink-secondary leading-relaxed">
          Our mission is to provide a calm, accountable digital registry where missing items and
          found property meet through structured descriptions, smart category matching, and
          evidence-based ownership verification.
        </p>
      </section>

      <section className="bg-surface border border-hairline rounded-md p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-2xl font-bold text-ink">How Verification Works</h2>
        <ol className="space-y-4 text-sm text-ink-secondary leading-relaxed list-decimal pl-5">
          <li>
            <strong className="text-ink">Lost and found logging:</strong> Owners post detailed
            descriptions of missing belongings, while finders log discovered items with location
            and pickup date.
          </li>
          <li>
            <strong className="text-ink">Ownership claim submission:</strong> When a user spots
            their item among found reports, they submit a claim detailing distinguishing marks,
            loss circumstances, receipts, matching accessories, or security features.
          </li>
          <li>
            <strong className="text-ink">Finder decision and return:</strong> The finder reviews
            submitted evidence in their profile dashboard, approves the verified claimant or rejects
            mismatches, and marks the item status once returned.
          </li>
        </ol>
      </section>

      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-ink">Team</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TEAM.map((member) => (
            <div
              key={member.name}
              className="bg-surface border border-hairline rounded-md p-5 space-y-3"
            >
              <div className="w-10 h-10 rounded bg-cobalt text-white font-display font-bold text-sm flex items-center justify-center">
                {member.initials}
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-ink">{member.name}</h3>
                <p className="text-xs font-medium text-cobalt">{member.role}</p>
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">{member.bio}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-subtle border border-hairline rounded-md p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">Need to report an item?</h2>
          <p className="text-sm text-ink-secondary">
            Create an account or sign in to submit a lost or found report in under two minutes.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/report-lost"
            className="px-4 py-2 rounded bg-cobalt text-white text-sm font-semibold hover:bg-cobalt-hover"
          >
            Report Lost
          </Link>
          <Link
            href="/report-found"
            className="px-4 py-2 rounded border border-ink bg-surface text-ink text-sm font-semibold hover:bg-canvas"
          >
            Report Found
          </Link>
        </div>
      </section>
    </div>
  );
}
