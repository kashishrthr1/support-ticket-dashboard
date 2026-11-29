import { TICKET_STATUSES } from '../api/ticketsApi';
import { AlertIcon, ChevronDownIcon, RefreshIcon } from './Icons';
import { StatusBadge } from './StatusBadge';
import rowCss from './TicketRow.module.css';

export function TicketRow({
  ticket,
  savingTarget,
  failedSave,
  onStatusChange,
  onRetry,
  onDismissError,
}) {
  const isSaving = Boolean(savingTarget);
  const selectId = `ticket-status-${ticket.id}`;

  const rowClasses = [
    rowCss.row,
    isSaving ? rowCss.rowSaving : '',
    failedSave ? rowCss.rowError : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <li className={rowClasses} data-ticket-id={ticket.id}>
      <div className={rowCss.mainGrid}>
        <div className={rowCss.idCell}>
          <span className={rowCss.ticketId}>#{ticket.id}</span>
        </div>

        <div className={rowCss.titleCell}>
          <p className={rowCss.title}>{ticket.title}</p>
          {isSaving && (
            <span className={rowCss.savingNote} aria-live="polite">
              <span className={rowCss.spinner} aria-hidden="true" />
              <span>Saving change to &quot;{savingTarget}&quot;…</span>
            </span>
          )}
        </div>

        <div className={rowCss.statusCell} aria-label="Saved status">
          <StatusBadge status={ticket.status} />
        </div>

        <div className={rowCss.controlCell}>
          <label className="sr-only" htmlFor={selectId}>
            Update status for ticket #{ticket.id}: {ticket.title}
          </label>
          <span className={rowCss.mobileLabel} aria-hidden="true">
            Change status
          </span>
          <div className={rowCss.selectWrap}>
            <select
              id={selectId}
              className={rowCss.select}
              value={ticket.status}
              disabled={isSaving}
              aria-busy={isSaving}
              onChange={(event) =>
                onStatusChange(ticket.id, event.target.value)
              }
            >
              {TICKET_STATUSES.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
            <ChevronDownIcon className={rowCss.selectChevron} />
          </div>
        </div>
      </div>

      {failedSave && (
        <div className={rowCss.alertBox} role="alert">
          <div className={rowCss.alertContent}>
            <AlertIcon className={rowCss.alertIcon} />
            <div>
              <p className={rowCss.alertTitle}>
                Could not save &quot;{failedSave.targetStatus}&quot; — saved
                status remains &quot;{ticket.status}&quot;.
              </p>
              <p className={rowCss.alertDetail}>{failedSave.message}</p>
            </div>
          </div>

          <div className={rowCss.alertActions}>
            <button
              type="button"
              className={rowCss.retryButton}
              disabled={isSaving}
              onClick={() => onRetry(ticket.id)}
            >
              <RefreshIcon />
              <span>Retry &quot;{failedSave.targetStatus}&quot;</span>
            </button>
            <button
              type="button"
              className={rowCss.dismissButton}
              disabled={isSaving}
              onClick={() => onDismissError(ticket.id)}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
