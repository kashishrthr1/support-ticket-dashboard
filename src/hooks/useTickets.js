import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchTickets,
  getMockApiMeta,
  resetMockApi,
  TICKET_STATUSES,
  updateTicketStatus,
} from '../api/ticketsApi';

function omitKey(record, keyToOmit) {
  if (!(keyToOmit in record)) {
    return record;
  }
  const next = { ...record };
  delete next[keyToOmit];
  return next;
}

export function useTickets() {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [savingById, setSavingById] = useState({});
  const [failedById, setFailedById] = useState({});
  const [apiMeta, setApiMeta] = useState(() => getMockApiMeta());
  const [announcement, setAnnouncement] = useState({ id: 0, text: '' });

  // Prevents stale in-flight responses from overwriting state after a reset or reload.
  const requestEpochRef = useRef(0);
  const isMountedRef = useRef(true);

  const announce = useCallback((text) => {
    setAnnouncement((prev) => ({ id: prev.id + 1, text }));
  }, []);

  const applyTicketFetch = useCallback(
    async ({ epoch, silent = false }) => {
      try {
        const data = await fetchTickets();
        if (!isMountedRef.current || epoch !== requestEpochRef.current) {
          return;
        }
        setTickets(data);
        setApiMeta(getMockApiMeta());
        if (!silent) {
          announce(`Loaded ${data.length} support tickets.`);
        }
      } catch (err) {
        if (!isMountedRef.current || epoch !== requestEpochRef.current) {
          return;
        }
        setLoadError(err?.message || 'Unable to load support tickets.');
      } finally {
        if (isMountedRef.current && epoch === requestEpochRef.current) {
          setIsLoading(false);
        }
      }
    },
    [announce]
  );

  const loadTickets = useCallback(
    ({ silent = false } = {}) => {
      setIsLoading(true);
      setLoadError(null);
      return applyTicketFetch({ epoch: requestEpochRef.current, silent });
    },
    [applyTicketFetch]
  );

  useEffect(() => {
    isMountedRef.current = true;
    void applyTicketFetch({ epoch: requestEpochRef.current, silent: true });

    return () => {
      isMountedRef.current = false;
    };
  }, [applyTicketFetch]);

  const statusCounts = useMemo(() => {
    const counts = {
      All: tickets.length,
    };
    for (const status of TICKET_STATUSES) {
      counts[status] = 0;
    }
    for (const ticket of tickets) {
      if (ticket.status in counts) {
        counts[ticket.status] += 1;
      }
    }
    return counts;
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    if (activeFilter === 'All') {
      return tickets;
    }
    return tickets.filter((ticket) => ticket.status === activeFilter);
  }, [tickets, activeFilter]);

  const selectFilter = useCallback(
    (nextFilter) => {
      setActiveFilter(nextFilter);
      const count =
        nextFilter === 'All'
          ? tickets.length
          : tickets.filter((ticket) => ticket.status === nextFilter).length;
      announce(
        `Filtered by ${nextFilter}. Showing ${count} ${count === 1 ? 'ticket' : 'tickets'}.`
      );
    },
    [tickets, announce]
  );

  const updateStatus = useCallback(
    async (ticketId, targetStatus) => {
      const currentTicket = tickets.find((item) => item.id === ticketId);
      if (!currentTicket) {
        return { ok: false };
      }

      if (savingById[ticketId] || currentTicket.status === targetStatus) {
        return { ok: false };
      }

      const epoch = requestEpochRef.current;

      setFailedById((prev) => omitKey(prev, ticketId));
      setSavingById((prev) => ({ ...prev, [ticketId]: targetStatus }));

      try {
        const { ticket: savedTicket } = await updateTicketStatus(
          ticketId,
          targetStatus
        );

        if (!isMountedRef.current || epoch !== requestEpochRef.current) {
          return { ok: false, stale: true };
        }

        setTickets((prev) =>
          prev.map((item) => (item.id === ticketId ? savedTicket : item))
        );
        setSavingById((prev) => omitKey(prev, ticketId));
        setApiMeta(getMockApiMeta());

        const movedOutOfFilter =
          activeFilter !== 'All' && savedTicket.status !== activeFilter;

        announce(
          movedOutOfFilter
            ? `Ticket ${ticketId} saved as ${savedTicket.status} and moved out of the ${activeFilter} filter.`
            : `Ticket ${ticketId} saved as ${savedTicket.status}.`
        );

        return { ok: true, movedOutOfFilter, ticket: savedTicket };
      } catch (err) {
        if (!isMountedRef.current || epoch !== requestEpochRef.current) {
          return { ok: false, stale: true };
        }

        const errorMessage =
          err?.message || `Could not save "${targetStatus}" status.`;

        setSavingById((prev) => omitKey(prev, ticketId));
        setFailedById((prev) => ({
          ...prev,
          [ticketId]: {
            targetStatus,
            message: errorMessage,
          },
        }));
        setApiMeta(getMockApiMeta());

        return { ok: false, error: errorMessage };
      }
    },
    [tickets, savingById, activeFilter, announce]
  );

  const retrySave = useCallback(
    async (ticketId) => {
      const failed = failedById[ticketId];
      if (!failed) {
        return { ok: false };
      }
      return updateStatus(ticketId, failed.targetStatus);
    },
    [failedById, updateStatus]
  );

  const dismissError = useCallback((ticketId) => {
    setFailedById((prev) => omitKey(prev, ticketId));
  }, []);

  const resetDemo = useCallback(async () => {
    requestEpochRef.current += 1;
    resetMockApi();
    setSavingById({});
    setFailedById({});
    setActiveFilter('All');
    setApiMeta(getMockApiMeta());
    await loadTickets({ silent: true });
    if (isMountedRef.current) {
      announce(
        'Demo reset. Initial tickets restored and first-save failure armed.'
      );
    }
  }, [loadTickets, announce]);

  return {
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
    retryLoad: () => loadTickets(),
    resetDemo,
  };
}
