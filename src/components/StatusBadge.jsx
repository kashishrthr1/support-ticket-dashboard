import badgeCss from './StatusBadge.module.css';

const STATUS_CLASS_MAP = {
  Open: badgeCss.open,
  'In progress': badgeCss.progress,
  Resolved: badgeCss.resolved,
};

export function StatusBadge({ status }) {
  const variantClass = STATUS_CLASS_MAP[status] || '';

  return (
    <span className={`${badgeCss.badge} ${variantClass}`}>
      <span className={badgeCss.dot} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
