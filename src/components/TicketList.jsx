import { AlertIcon, EmptyTrayIcon } from './Icons';
import { TicketRow } from './TicketRow';
import listCss from './TicketList.module.css';

const SKELETON_ROWS = [1, 2, 3];

export function TicketList({
  tickets,
  totalCount,
  activeFilter,
  isLoading,
  loadError,
  savingById,
  failedById,
  onStatusChange,
  onRetrySave,
  onDismissError,
  onRetryLoad,
  onResetFilter,
  emptyResetButtonRef,
}) {
  if (isLoading) {
    return (
      <section
        className={listCss.sheet}
        aria-busy="true"
        aria-label="Support tickets"
      >
        <div className={listCss.columnHeader} aria-hidden="true">
          <span>ID</span>
          <span>Ticket</span>
          <span>Saved status</span>
          <span>Update status</span>
        </div>

        <div className={listCss.loadingContainer}>
          {SKELETON_ROWS.map((item) => (
            <div key={item} className={listCss.skeletonRow} aria-hidden="true">
              <div className={`${listCss.skeletonBlock} ${listCss.skeletonId}`} />
              <div
                className={`${listCss.skeletonBlock} ${listCss.skeletonTitle}`}
              />
              <div
                className={`${listCss.skeletonBlock} ${listCss.skeletonBadge}`}
              />
              <div
                className={`${listCss.skeletonBlock} ${listCss.skeletonSelect}`}
              />
            </div>
          ))}
        </div>

        <p className={listCss.loadingFooter} role="status">
          Loading support tickets from mock API…
        </p>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className={listCss.sheet} aria-label="Support tickets">
        <div className={listCss.stateCard} role="alert">
          <AlertIcon className={listCss.stateIcon} />
          <h2 className={listCss.stateTitle}>Unable to load tickets</h2>
          <p className={listCss.stateCopy}>{loadError}</p>
          <button
            type="button"
            className={listCss.stateAction}
            onClick={onRetryLoad}
          >
            Retry loading
          </button>
        </div>
      </section>
    );
  }

  if (tickets.length === 0) {
    return (
      <section className={listCss.sheet} aria-label="Support tickets">
        <div className={listCss.stateCard} role="status">
          <EmptyTrayIcon className={listCss.stateIcon} />
          <h2 className={listCss.stateTitle}>
            No tickets with status &quot;{activeFilter}&quot;
          </h2>
          <p className={listCss.stateCopy}>
            {totalCount === 0
              ? 'There are currently no support tickets in the queue.'
              : `All ${totalCount} support tickets currently have a different saved status.`}
          </p>
          {activeFilter !== 'All' && (
            <button
              ref={emptyResetButtonRef}
              type="button"
              className={listCss.stateAction}
              onClick={onResetFilter}
            >
              Show all tickets
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className={listCss.sheet} aria-label="Support tickets">
      <div className={listCss.columnHeader} aria-hidden="true">
        <span>ID</span>
        <span>Ticket</span>
        <span>Saved status</span>
        <span>Update status</span>
      </div>

      <ul className={listCss.list}>
        {tickets.map((ticket) => (
          <TicketRow
            key={ticket.id}
            ticket={ticket}
            savingTarget={savingById[ticket.id]}
            failedSave={failedById[ticket.id]}
            onStatusChange={onStatusChange}
            onRetry={onRetrySave}
            onDismissError={onDismissError}
          />
        ))}
      </ul>
    </section>
  );
}
