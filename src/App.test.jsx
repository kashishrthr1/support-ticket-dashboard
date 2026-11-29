import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { configureMockApi, resetMockApi } from './api/ticketsApi';
import App from './App';

describe('Support Ticket Dashboard', () => {
  beforeEach(() => {
    resetMockApi();
    configureMockApi({ delayMs: 15 });
  });

  afterEach(() => {
    configureMockApi();
  });

  it('shows a loading state initially and renders the three starting tickets', async () => {
    render(<App />);

    expect(
      screen.getByText(/loading support tickets from mock api/i)
    ).toBeInTheDocument();

    expect(
      await screen.findByText('Invoice PDF fails to download')
    ).toBeInTheDocument();
    expect(screen.getByText('Update billing contact')).toBeInTheDocument();
    expect(
      screen.getByText('Duplicate confirmation email')
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/update status for ticket #101/i)
    ).toHaveValue('Open');
    expect(
      screen.getByLabelText(/update status for ticket #102/i)
    ).toHaveValue('In progress');
    expect(
      screen.getByLabelText(/update status for ticket #103/i)
    ).toHaveValue('Resolved');
  });

  it('filters tickets by status via pointer and keyboard navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Invoice PDF fails to download');

    const filterGroup = screen.getByRole('group', {
      name: /filter tickets by status/i,
    });
    const openBtn = within(filterGroup).getByRole('button', { name: /open/i });
    const progressBtn = within(filterGroup).getByRole('button', {
      name: /in progress/i,
    });
    const resolvedBtn = within(filterGroup).getByRole('button', {
      name: /resolved/i,
    });
    const allBtn = within(filterGroup).getByRole('button', { name: /all/i });

    await user.click(openBtn);
    expect(openBtn).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByText('Invoice PDF fails to download')
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Update billing contact')
    ).not.toBeInTheDocument();

    openBtn.focus();
    await user.keyboard('{ArrowRight}');
    expect(progressBtn).toHaveFocus();
    expect(progressBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Update billing contact')).toBeInTheDocument();
    expect(
      screen.queryByText('Invoice PDF fails to download')
    ).not.toBeInTheDocument();

    await user.keyboard('{ArrowRight}');
    expect(resolvedBtn).toHaveFocus();
    expect(
      screen.getByText('Duplicate confirmation email')
    ).toBeInTheDocument();

    await user.keyboard('{Home}');
    expect(allBtn).toHaveFocus();
    expect(
      screen.getByText('Invoice PDF fails to download')
    ).toBeInTheDocument();
    expect(screen.getByText('Update billing contact')).toBeInTheDocument();
    expect(
      screen.getByText('Duplicate confirmation email')
    ).toBeInTheDocument();
  });

  it('predictably fails the first save, keeps the last saved status visible, and updates the filter after retry', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Invoice PDF fails to download');

    const filterGroup = screen.getByRole('group', {
      name: /filter tickets by status/i,
    });
    await user.click(
      within(filterGroup).getByRole('button', { name: /open/i })
    );

    const statusSelect = screen.getByLabelText(/update status for ticket #101/i);
    await user.selectOptions(statusSelect, 'Resolved');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(
      /could not save "resolved" — saved status remains "open"/i
    );

    // Last successfully saved status stays visible in both badge and control,
    // and the ticket remains in the "Open" filter.
    expect(statusSelect).toHaveValue('Open');
    const row101 = statusSelect.closest('li');
    expect(
      within(row101).getByLabelText('Saved status')
    ).toHaveTextContent('Open');
    expect(
      screen.getByText('Invoice PDF fails to download')
    ).toBeInTheDocument();

    const retryButton = within(alert).getByRole('button', {
      name: /retry "resolved"/i,
    });
    await user.click(retryButton);

    // After successful retry, ticket #101 leaves the Open filter and empty state renders.
    expect(
      await screen.findByText(/no tickets with status "open"/i)
    ).toBeInTheDocument();

    const showAllBtn = screen.getByRole('button', { name: /show all tickets/i });
    await waitFor(() => {
      expect(showAllBtn).toHaveFocus();
    });

    await user.click(showAllBtn);

    const updatedSelect = screen.getByLabelText(
      /update status for ticket #101/i
    );
    expect(updatedSelect).toHaveValue('Resolved');
    expect(
      within(updatedSelect.closest('li')).getByLabelText('Saved status')
    ).toHaveTextContent('Resolved');
  });

  it('allows dismissing a failed-save error and saving another status cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Invoice PDF fails to download');

    const statusSelect = screen.getByLabelText(/update status for ticket #101/i);
    await user.selectOptions(statusSelect, 'In progress');

    const alert = await screen.findByRole('alert');
    await user.click(within(alert).getByRole('button', { name: /dismiss/i }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(statusSelect).toHaveValue('Open');

    await user.selectOptions(statusSelect, 'Resolved');
    await waitFor(() => {
      expect(statusSelect).toHaveValue('Resolved');
    });
  });

  it('resets initial tickets and re-arms the first-save failure via Reset demo', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Invoice PDF fails to download');

    const select101 = screen.getByLabelText(/update status for ticket #101/i);
    await user.selectOptions(select101, 'Resolved');
    const alert = await screen.findByRole('alert');
    await user.click(
      within(alert).getByRole('button', { name: /retry "resolved"/i })
    );

    await waitFor(() => {
      expect(select101).toHaveValue('Resolved');
    });

    await user.click(screen.getByRole('button', { name: /reset demo/i }));

    await waitFor(() => {
      expect(
        screen.getByLabelText(/update status for ticket #101/i)
      ).toHaveValue('Open');
    });

    await user.selectOptions(
      screen.getByLabelText(/update status for ticket #101/i),
      'In progress'
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /could not save "in progress"/i
    );
  });
});
