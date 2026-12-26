export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl font-bold text-ink">Terms of Use</h1>
      <div className="bg-surface border border-hairline rounded-md p-6 sm:p-8 space-y-4 text-sm text-ink-secondary leading-relaxed">
        <p>
          Backtrack operates as a community registry for reporting lost belongings and found items.
          By creating an account or submitting a report, you agree to provide accurate, truthful
          information.
        </p>
        <p>
          Finders are encouraged to verify ownership using the structured claim workflow before
          sharing personal meeting details. False claims or attempts to misuse contact information
          may result in account deactivation by site administrators.
        </p>
        <p>
          Always choose a well-lit, staffed public venue such as a transit customer desk, library
          counter, or community center when completing an item return.
        </p>
      </div>
    </div>
  );
}
