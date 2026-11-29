export const TICKET_STATUSES = ['Open', 'In progress', 'Resolved'];

export const FILTER_OPTIONS = ['All', ...TICKET_STATUSES];

export const INITIAL_TICKETS = [
  { id: 101, title: 'Invoice PDF fails to download', status: 'Open' },
  { id: 102, title: 'Update billing contact', status: 'In progress' },
  { id: 103, title: 'Duplicate confirmation email', status: 'Resolved' },
];

const DEFAULT_DELAY_MS = 420;

let configuredDelayMs = DEFAULT_DELAY_MS;
let ticketStore = cloneTickets(INITIAL_TICKETS);
let saveAttemptCount = 0;
let hasTriggeredFirstFailure = false;

function cloneTicket(ticket) {
  return { ...ticket };
}

function cloneTickets(list) {
  return list.map(cloneTicket);
}

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/**
 * Configure simulated async latency (useful for fast deterministic tests).
 */
export function configureMockApi({ delayMs = DEFAULT_DELAY_MS } = {}) {
  configuredDelayMs = delayMs;
}

/**
 * Reset in-memory tickets and deterministic first-save failure state.
 */
export function resetMockApi() {
  ticketStore = cloneTickets(INITIAL_TICKETS);
  saveAttemptCount = 0;
  hasTriggeredFirstFailure = false;
}

/**
 * Read current mock API diagnostic state for demo transparency.
 */
export function getMockApiMeta() {
  return {
    saveAttemptCount,
    willFailNextSave: !hasTriggeredFirstFailure,
  };
}

/**
 * Asynchronously load all support tickets.
 */
export async function fetchTickets() {
  await delay(configuredDelayMs);
  return cloneTickets(ticketStore);
}

/**
 * Asynchronously update a single ticket's status.
 * Predictably rejects the very first save attempt in a session (or after reset)
 * so reviewers can reliably reproduce error handling and retry recovery.
 */
export async function updateTicketStatus(ticketId, nextStatus) {
  if (!TICKET_STATUSES.includes(nextStatus)) {
    throw new Error(`Invalid status "${nextStatus}".`);
  }

  await delay(configuredDelayMs);

  saveAttemptCount += 1;

  if (!hasTriggeredFirstFailure) {
    hasTriggeredFirstFailure = true;
    throw new Error(
      'Simulated network error on the first save attempt. Retry to save the update.'
    );
  }

  const index = ticketStore.findIndex((ticket) => ticket.id === ticketId);
  if (index === -1) {
    throw new Error(`Ticket #${ticketId} could not be found.`);
  }

  const updatedTicket = {
    ...ticketStore[index],
    status: nextStatus,
  };
  ticketStore[index] = updatedTicket;

  return {
    ticket: cloneTicket(updatedTicket),
    attemptNumber: saveAttemptCount,
  };
}
