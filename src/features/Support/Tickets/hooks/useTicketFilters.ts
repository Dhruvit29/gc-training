import { useState } from 'react';
import { TicketDetails } from '../../../../common/types/ticket';

// ----------------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------------

export interface UseTicketFiltersOptions {
  /** Status values pre-selected on mount (e.g. ['NEW'] for All Tickets). */
  initialStatuses?: string[];
}

export interface UseTicketFiltersResult {
  filteredTickets: TicketDetails[];
  selectedTopics: string[];
  selectedSubTopics: string[];
  selectedStatuses: string[];
  selectedTypes: string[];
  selectedPriorities: string[];
  onTopicsChange: (topics: string[]) => void;
  onSubTopicsChange: (subTopics: string[]) => void;
  onStatusesChange: (statuses: string[]) => void;
  onTypesChange: (types: string[]) => void;
  onPrioritiesChange: (priorities: string[]) => void;
}

// ----------------------------------------------------------------------------
// Helpers (pure — no React state)
// ----------------------------------------------------------------------------

/**
 * Maps a normalised ticket status string to a sort-priority bucket.
 *   1 = active (NEW, OPEN, IN_PROGRESS)
 *   2 = done
 *   3 = terminal (cancelled)
 * Active tickets sort first; terminal tickets sort last.
 */
const getSortPriority = (status: string): number => {
  if (status === 'cancelled') return 3;
  if (status === 'done') return 2;
  return 1;
};

const filterTickets = (
  tickets: TicketDetails[],
  selectedTopics: string[],
  selectedSubTopics: string[],
  selectedStatuses: string[],
  selectedTypes: string[],
  selectedPriorities: string[],
): TicketDetails[] =>
  tickets.filter((ticket) => {
    const topic = ticket.topicName ?? '';
    const subTopic = ticket.subTopicName ?? '';
    const status = ticket.status ?? '';
    const typeName = ticket.typeName ?? '';
    const priorityName = ticket.priorityName ?? '';

    const topicMatch = selectedTopics.length ? selectedTopics.includes(topic) : true;
    const subTopicMatch = selectedSubTopics.length ? selectedSubTopics.includes(subTopic) : true;
    const statusMatch = selectedStatuses.length ? selectedStatuses.includes(status) : true;
    const typeMatch = selectedTypes.length ? selectedTypes.includes(typeName) : true;
    const priorityMatch = selectedPriorities.length ? selectedPriorities.includes(priorityName) : true;

    return topicMatch && subTopicMatch && statusMatch && typeMatch && priorityMatch;
  });

const sortTickets = (tickets: TicketDetails[]): TicketDetails[] =>
  [...tickets].sort((a, b) => {
    const aPriority = getSortPriority((a.status ?? '').toLowerCase());
    const bPriority = getSortPriority((b.status ?? '').toLowerCase());

    if (aPriority !== bPriority) return aPriority - bPriority;

    return (
      new Date(b.createdDate || 0).getTime() -
      new Date(a.createdDate || 0).getTime()
    );
  });

// ----------------------------------------------------------------------------
// Hook
// ----------------------------------------------------------------------------

/**
 * Encapsulates shared filter and sort logic used in both MyTickets and
 * AllTickets.  Consumers receive a stable `filteredTickets` array (filtered
 * then sorted) along with the selection state and change handlers needed to
 * drive `TicketFilters`.
 *
 * @param tickets   Full ticket list passed in from the parent component.
 * @param options   Optional configuration (e.g. initial status selection).
 */
const useTicketFilters = (
  tickets: TicketDetails[],
  options?: UseTicketFiltersOptions,
): UseTicketFiltersResult => {
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedSubTopics, setSelectedSubTopics] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(
    options?.initialStatuses ?? [],
  );
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>([]);

  const onTopicsChange = (topics: string[]) => {
    setSelectedTopics(topics);
    setSelectedSubTopics([]); // reset dependent filter
  };

  const filteredTickets = sortTickets(
    filterTickets(
      tickets,
      selectedTopics,
      selectedSubTopics,
      selectedStatuses,
      selectedTypes,
      selectedPriorities,
    ),
  );

  return {
    filteredTickets,
    selectedTopics,
    selectedSubTopics,
    selectedStatuses,
    selectedTypes,
    selectedPriorities,
    onTopicsChange,
    onSubTopicsChange: setSelectedSubTopics,
    onStatusesChange: setSelectedStatuses,
    onTypesChange: setSelectedTypes,
    onPrioritiesChange: setSelectedPriorities,
  };
};

export default useTicketFilters;
