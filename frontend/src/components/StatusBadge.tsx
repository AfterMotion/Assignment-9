interface StatusBadgeProps {
  status: string;
}

const STATUS_STYLES: Record<string, { label: string; classes: string }> = {
  LOST: {
    label: 'Lost',
    classes: 'bg-signal-lostSoft text-signal-lost border-signal-lost/25',
  },
  FOUND: {
    label: 'Found',
    classes: 'bg-signal-foundSoft text-signal-found border-signal-found/25',
  },
  OPEN: {
    label: 'Awaiting owner',
    classes: 'bg-cobalt-soft text-cobalt border-cobalt/25',
  },
  PENDING: {
    label: 'Pending review',
    classes: 'bg-signal-pendingSoft text-signal-pending border-signal-pending/25',
  },
  APPROVED: {
    label: 'Approved',
    classes: 'bg-signal-foundSoft text-signal-found border-signal-found/25',
  },
  REJECTED: {
    label: 'Rejected',
    classes: 'bg-signal-lostSoft text-signal-lost border-signal-lost/25',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = STATUS_STYLES[status] || {
    label: status,
    classes: 'bg-subtle text-ink-secondary border-hairline',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded border ${style.classes}`}
    >
      {style.label}
    </span>
  );
}
