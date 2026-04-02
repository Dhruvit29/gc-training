import { useEffect, useState } from 'react';
import { TicketDetails } from '../../../../common/types/ticket';
import { Box, TablePagination, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import TicketFilters from '../TicketFilters';
import TicketAccordion from '../TicketAccordion';
import { TicketListSkeleton } from '../TicketAccordion/TicketAccordionSkeleton';
import TicketEmptyState from '../TicketEmptyState';
import useTicketFilters from '../hooks/useTicketFilters';
import useUserRole from '../../../../common/hooks/useUserRole';

interface MyTicketsProps {
  vTickets: TicketDetails[];
  loading?: boolean;
  onOpenDetails?: (ticket: TicketDetails) => void;
  onCreateTicket?: () => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

const MyTickets = ({ vTickets, loading, onOpenDetails, onCreateTicket, searchQuery, onSearchChange }: MyTicketsProps) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { isAdmin, isRgc } = useUserRole();
  const showTypeAndPriorityFilters = isAdmin || isRgc;

  const {
    filteredTickets,
    selectedTopics,
    selectedSubTopics,
    selectedStatuses,
    selectedTypes,
    selectedPriorities,
    onTopicsChange,
    onSubTopicsChange,
    onStatusesChange,
    onTypesChange,
    onPrioritiesChange,
  } = useTicketFilters(vTickets);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Reset to first page when search term changes.
  useEffect(() => {
    setPage(0);
  }, [searchQuery]);

  if (loading) {
    return <TicketListSkeleton />;
  }

  const paginatedTickets = filteredTickets.slice(page * rowsPerPage, (page + 1) * rowsPerPage);

  return (
    <Box>
      <TicketFilters
        selectedTopics={selectedTopics}
        selectedSubTopics={selectedSubTopics}
        selectedStatuses={selectedStatuses}
        selectedTypes={selectedTypes}
        selectedPriorities={selectedPriorities}
        onTopicsChange={onTopicsChange}
        onSubTopicsChange={onSubTopicsChange}
        onStatusesChange={onStatusesChange}
        onTypesChange={onTypesChange}
        onPrioritiesChange={onPrioritiesChange}
        showTypeAndPriorityFilters={showTypeAndPriorityFilters}
        onCreateTicket={onCreateTicket}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
      />

      {filteredTickets.length === 0 && (
        <TicketEmptyState
          title={vTickets.length === 0 ? 'No tickets yet' : 'No tickets found'}
          subtitle={
            vTickets.length === 0
              ? "You don't have any tickets. Create one to get started."
              : 'No tickets match the selected filters. Try adjusting your filters.'
          }
        />
      )}

      {paginatedTickets.map((ticket) => (
        <TicketAccordion
          key={ticket.ticketId}
          ticket={ticket}
          onOpenDetails={onOpenDetails}
        />
      ))}

      {filteredTickets.length > 0 && (
        <TablePagination
          component="div"
          count={filteredTickets.length}
          page={page}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={isMobile ? [] : [10, 20, 50]}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(0); }}
        />
      )}
    </Box>
  );
};

export default MyTickets;
