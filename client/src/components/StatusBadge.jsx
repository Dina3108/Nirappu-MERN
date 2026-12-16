const STATUS_LABELS = {
  open: 'Open',
  investigating: 'Investigating',
  mitigated: 'Mitigated',
  resolved: 'Resolved',
};

const SEVERITY_LABELS = {
  sev1: 'SEV-1',
  sev2: 'SEV-2',
  sev3: 'SEV-3',
  sev4: 'SEV-4',
};

export function StatusBadge({ status }) {
  return <span className={`badge badge-status-${status}`}>{STATUS_LABELS[status] || status}</span>;
}

export function SeverityBadge({ severity }) {
  return <span className={`badge badge-sev-${severity}`}>{SEVERITY_LABELS[severity] || severity}</span>;
}

