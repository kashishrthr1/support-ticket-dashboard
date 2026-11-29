import { useRef } from 'react';
import { RefreshIcon } from './components/Icons';
import { StatusFilterBar } from './components/StatusFilterBar';
import { TicketList } from './components/TicketList';
import { useTickets } from './hooks/useTickets';
import appCss from './App.module.css';

export function App() {
  const {
    tickets,
    filteredTickets,
    statusCounts,
    activeFilter,
    isLoading,
    loadError,
    savingById,
    failedById,
    apiMeta,
    announcement,
    selectFilter,
    updateStatus,
    retrySave,
    dismissError,
    retryLoad,
    resetDemo,
  } = useTickets();

  const filterGroupRef = useRef(null);
  const emptyResetButtonRef = useRef(null);

  function restoreFocusAfterUnmount() {
    requestAnimationFrame(() => {
      if (emptyResetButtonRef.current) {
        emptyResetButtonRef.current.focus();
        return;
      }
      const activeFilterBtn = filterGroupRef.current?.querySelector(
        '[aria-pressed="true"]'
      );
      if (activeFilterBtn) {
        activeFilterBtn.focus();
      }
    });
  }

  async function handleStatusChange(ticketId, nextStatus) {
    const result = await updateStatus(ticketId, nextStatus);
    if (result?.ok && result.movedOutOfFilter) {
      restoreFocusAfterUnmount();
    }
  }

  async function handleRetrySave(ticketId) {
    const result = await retrySave(ticketId);
    if (result?.ok && result.movedOutOfFilter) {
      restoreFocusAfterUnmount();
    }
  }

  return (
    <div className={appCss.page}>
      <main className={appCss.container}>
        <header className={appCss.header}>
          <div className={appCss.headerCopy}>
            <p className={appCss.eyebrow}>Billing &amp; Accounts · Triage Queue</p>
            <h1 className={appCss.title}>Support Tickets</h1>
            <p className={appCss.subtitle}>
              Filter tickets by saved status, update progress inline, and retry
              failed saves without losing committed state.
            </p>
          </div>

          <div className={appCss.utilityCluster}>
            <span
              className={appCss.simChip}
              title="Predictable mock API behavior: the first save attempt rejects so error recovery and retry can be verified."
            >
              <span
                className={`${appCss.simDot} ${
                  apiMeta.willFailNextSave
                    ? appCss.simDotArmed
                    : appCss.simDotReady
                }`}
                aria-hidden="true"
              />
              <span>
                {apiMeta.willFailNextSave
                  ? '1st save armed to fail'
                  : 'Retry / saves ready'}
              </span>
            </span>

            <button
              type="button"
              className={appCss.resetButton}
              disabled={isLoading}
              onClick={resetDemo}
            >
              <RefreshIcon />
              <span>Reset demo</span>
            </button>
          </div>
        </header>

        <StatusFilterBar
          activeFilter={activeFilter}
          statusCounts={statusCounts}
          visibleCount={filteredTickets.length}
          totalCount={tickets.length}
          isLoading={isLoading}
          onSelectFilter={selectFilter}
          filterGroupRef={filterGroupRef}
        />

        <TicketList
          tickets={filteredTickets}
          totalCount={tickets.length}
          activeFilter={activeFilter}
          isLoading={isLoading}
          loadError={loadError}
          savingById={savingById}
          failedById={failedById}
          onStatusChange={handleStatusChange}
          onRetrySave={handleRetrySave}
          onDismissError={dismissError}
          onRetryLoad={retryLoad}
          onResetFilter={() => selectFilter('All')}
          emptyResetButtonRef={emptyResetButtonRef}
        />

        <footer className={appCss.footer}>
          <div className={appCss.kbdLegend}>
            <span className={appCss.kbdItem}>
              <kbd className={appCss.kbd}>Tab</kbd>
              <span>Move focus</span>
            </span>
            <span className={appCss.kbdItem}>
              <kbd className={appCss.kbd}>Arrow keys</kbd>
              <span>Switch filter or status</span>
            </span>
            <span className={appCss.kbdItem}>
              <kbd className={appCss.kbd}>Enter</kbd>
              <span>Activate or retry</span>
            </span>
          </div>
          <span>Mock async API · In-memory store</span>
        </footer>

        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement.text}
        </div>
      </main>
    </div>
  );
}

export default App;
