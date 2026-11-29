import { useRef } from 'react';
import { FILTER_OPTIONS } from '../api/ticketsApi';
import filterCss from './StatusFilterBar.module.css';

export function StatusFilterBar({
  activeFilter,
  statusCounts,
  visibleCount,
  totalCount,
  isLoading,
  onSelectFilter,
  filterGroupRef,
}) {
  const buttonRefs = useRef([]);

  function handleKeyDown(event, index) {
    const lastIndex = FILTER_OPTIONS.length - 1;
    let nextIndex = null;

    if (event.key === 'ArrowRight') {
      nextIndex = index === lastIndex ? 0 : index + 1;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = index === 0 ? lastIndex : index - 1;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = lastIndex;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetButton = buttonRefs.current[nextIndex];
      if (targetButton) {
        targetButton.focus();
      }
      onSelectFilter(FILTER_OPTIONS[nextIndex]);
    }
  }

  const summaryText = isLoading
    ? 'Loading queue…'
    : `Showing ${visibleCount} of ${totalCount} ${totalCount === 1 ? 'ticket' : 'tickets'}`;

  return (
    <div className={filterCss.bar}>
      <div
        ref={filterGroupRef}
        className={filterCss.group}
        role="group"
        aria-label="Filter tickets by status"
      >
        {FILTER_OPTIONS.map((option, index) => {
          const isActive = activeFilter === option;
          const count = statusCounts[option] ?? 0;

          return (
            <button
              key={option}
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              className={filterCss.filterButton}
              aria-pressed={isActive}
              data-filter-option={option}
              onClick={() => onSelectFilter(option)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span>{option}</span>
              <span className={filterCss.count}>{count}</span>
            </button>
          );
        })}
      </div>

      <p className={filterCss.summary}>{summaryText}</p>
    </div>
  );
}
