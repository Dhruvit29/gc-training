import {
  Alert,
  Box,
  Grid2,
  Paper,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
} from '@mui/material';
import GcFab from '../../../common/components/GcFab';
import Title from '../../../common/components/Title';
import { useTheme } from '@mui/material/styles';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import TicketTracker from './TicketTracker';
import MyTickets from './MyTickets';
import { TicketDetails, TicketCreateRequest, TicketFilters } from '../../../common/types/ticket';
import AllTickets from './AllTickets';
import TicketDetailsModal from './TicketDetails';
import CreateTicketDialog, { NewTicketFormValues } from './CreateTicket/CreateTicketDialog';
import { useCreateTicket, useMyTickets, useTickets, TICKETS_QUERY_KEY, MY_TICKETS_QUERY_KEY } from './hooks/useTickets';
import { SnackbarProvider, useSnackbar } from '../../../common/components/SnackbarProvider';
import useUserRole from '../../../common/hooks/useUserRole';

// ---------------------------------------------------------------------------
// Tab identifiers — string-based to handle dynamic tab visibility cleanly
// ---------------------------------------------------------------------------

type TicketTabId = 'my-tickets' | 'all-tickets' | 'ticket-tracker';

interface TabPanelProps {
  children?: React.ReactNode;
  dir?: string;
  tabId: TicketTabId;
  activeTab: TicketTabId;
}

const TabPanel = ({ children, tabId, activeTab, ...other }: TabPanelProps) => (
  <div
    role="tabpanel"
    hidden={activeTab !== tabId}
    id={`full-width-tabpanel-${tabId}`}
    aria-labelledby={`full-width-tab-${tabId}`}
    {...other}
  >
    {activeTab === tabId && (
      <Box sx={{ p: { xs: 1, sm: 3 } }}>
        <Typography component="div">{children}</Typography>
      </Box>
    )}
  </div>
);

const a11yProps = (tabId: TicketTabId) => ({
  id: `full-width-tab-${tabId}`,
  'aria-controls': `full-width-tabpanel-${tabId}`,
});

// ---------------------------------------------------------------------------
// Inner content — must be inside SnackbarProvider to use useSnackbar()
// ---------------------------------------------------------------------------

const TicketsContent = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const queryClient = useQueryClient();
  const { showSnackbar } = useSnackbar();

  const location = useLocation();
  const autoOpenTicketNumber = (location.state as { ticketNumber?: string } | null)?.ticketNumber;
  const autoOpenedRef = useRef(false);

  const { userId, department, regionId, centerId, isAdmin, isRgc, isCgc, isGc } = useUserRole();

  const [activeTab, setActiveTab] = useState<TicketTabId>('my-tickets');
  const [newTicketModalOpen, setNewTicketModalOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedTicketForDetails, setSelectedTicketForDetails] = useState<TicketDetails | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [allPage, setAllPage] = useState(0);
  const [allPageSize, setAllPageSize] = useState(20);
  const [allCreatedFrom, setAllCreatedFrom] = useState('');
  const [allCreatedTo, setAllCreatedTo] = useState('');

  // T3.3: All Tickets and Ticket Tracker tabs are only shown to admin/coordinator roles.
  const showAdminTabs = isAdmin || isRgc || isCgc || isGc;

  // If role resolves after mount and the active tab becomes unavailable, reset to My Tickets.
  useEffect(() => {
    if (!showAdminTabs && (activeTab === 'all-tickets' || activeTab === 'ticket-tracker')) {
      setActiveTab('my-tickets');
    }
  }, [showAdminTabs, activeTab]);

  // Debounce search input by 300 ms before sending to the API.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const searchFilters = debouncedSearch ? { search: debouncedSearch } : undefined;

  const {
    data: myTickets = [],
    isLoading: myTicketsLoading,
    isError: myTicketsError,
  } = useMyTickets();

  useEffect(() => {
    setAllPage(0);
  }, [debouncedSearch]);

  const allTicketsFilters = useMemo((): TicketFilters | undefined => {
    const search = debouncedSearch ? { search: debouncedSearch } : {};
    const pagination = { page: allPage, size: allPageSize };
    const dateRange = {
      ...(allCreatedFrom ? { createdFrom: allCreatedFrom } : {}),
      ...(allCreatedTo ? { createdTo: allCreatedTo } : {}),
    };
    if (isAdmin) return { ...search, ...pagination, ...dateRange };
    if (isRgc) return { regionId, department, ...search, ...pagination, ...dateRange };
    if (isCgc || isGc) return { centerId, department, ...search, ...pagination, ...dateRange };
    return undefined;
  }, [isAdmin, isRgc, isCgc, isGc, regionId, centerId, department, debouncedSearch, allPage, allPageSize, allCreatedFrom, allCreatedTo]);

  const {
    data: allTickets = [],
    isLoading: allTicketsLoading,
    isError: allTicketsError,
  } = useTickets(allTicketsFilters, { enabled: showAdminTabs });

  const createTicketMutation = useCreateTicket();

  // ---------------------------------------------------------------------------
  // UX10: Keyboard shortcuts — N to create, / to focus search
  // ---------------------------------------------------------------------------

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      if (isTyping) return;

      if ((e.key === 'n' || e.key === 'N') && !newTicketModalOpen && !detailsOpen) {
        e.preventDefault();
        handleOpenNewTicket();
      } else if (e.key === '/' && !newTicketModalOpen && !detailsOpen) {
        e.preventDefault();
        const searchEl = document.querySelector<HTMLInputElement>('[data-ticket-search="true"]');
        searchEl?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newTicketModalOpen, detailsOpen]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleChange = (_event: React.SyntheticEvent, newValue: TicketTabId) => {
    setActiveTab(newValue);
  };

  const handleTicketUpdate = (_updatedTicket: TicketDetails) => {
    queryClient.invalidateQueries({ queryKey: [TICKETS_QUERY_KEY] });
    queryClient.invalidateQueries({ queryKey: [MY_TICKETS_QUERY_KEY] });
  };

  const handleOpenNewTicket = () => {
    setNewTicketModalOpen(true);
  };

  const handleCreateTicket = (values: NewTicketFormValues) => {
    // Fields with dedicated columns on GcTicketCreateRequest — sent directly, not in metadata.
    const DIRECT_FIELDS = new Set(['bkId', 'name', 'className', 'level', 'center', 'requirements']);
    const remainingDynamic = Object.fromEntries(
      Object.entries(values.dynamicFields).filter(([k]) => !DIRECT_FIELDS.has(k))
    );

    const req: TicketCreateRequest = {
      title: values.title,
      topicId: values.topicId,
      subTopicId: values.subTopicId || null,
      typeId: values.typeId || null,
      priorityId: values.priorityId || null,
      department: department ?? null,
      dueDate: values.dueDate ? `${values.dueDate}T00:00:00Z` : null,
      description: values.comment,
      bkId: values.dynamicFields['bkId'] ?? null,
      name: values.dynamicFields['name'] ?? null,
      className: values.dynamicFields['className'] ?? null,
      level: values.dynamicFields['level'] ?? null,
      center: values.dynamicFields['center'] ?? null,
      requirements: values.dynamicFields['requirements'] ?? null,
      metadata: Object.keys(remainingDynamic).length > 0 ? JSON.stringify(remainingDynamic) : null,
    };
    createTicketMutation.mutate(req, {
      onSuccess: () => {
        setNewTicketModalOpen(false);
        queryClient.invalidateQueries({ queryKey: [MY_TICKETS_QUERY_KEY] });
        showSnackbar('Ticket created successfully', 'success');
      },
      onError: () => {
        showSnackbar('Failed to create ticket. Please try again.', 'error');
      },
    });
  };

  const handleDetailsTicketUpdate = (updatedTicket: TicketDetails) => {
    setSelectedTicketForDetails(updatedTicket);
    queryClient.invalidateQueries({ queryKey: [TICKETS_QUERY_KEY] });
  };

  const handleOpenDetails = (ticket: TicketDetails) => {
    setSelectedTicketForDetails(ticket);
    setDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedTicketForDetails(null);
  };

  // Auto-open ticket details when navigating from dashboard with a ticketNumber in location state.
  useEffect(() => {
    if (!autoOpenTicketNumber || autoOpenedRef.current || myTicketsLoading) return;
    const ticket =
      myTickets.find((t) => t.ticketNumber === autoOpenTicketNumber) ??
      allTickets.find((t) => t.ticketNumber === autoOpenTicketNumber);
    if (ticket) {
      autoOpenedRef.current = true;
      handleOpenDetails(ticket);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenTicketNumber, myTickets, allTickets, myTicketsLoading]);

  // ---------------------------------------------------------------------------
  // UX9: Tab labels — show count of active (non-terminal) tickets only
  // ---------------------------------------------------------------------------

  const ACTIVE_STATUSES = new Set(['NEW', 'OPEN', 'IN_PROGRESS']);
  const myActiveCount = myTickets.filter((t) => ACTIVE_STATUSES.has(t.status)).length;
  const allActiveCount = allTickets.filter((t) => ACTIVE_STATUSES.has(t.status)).length;

  const myTicketsLabel = myTicketsLoading
    ? 'My Tickets'
    : myActiveCount > 0
      ? `My Tickets (${myActiveCount} open)`
      : 'My Tickets';
  const allTicketsLabel = allTicketsLoading
    ? 'All Tickets'
    : allActiveCount > 0
      ? `All Tickets (${allActiveCount} open)`
      : 'All Tickets';

  return (
    <>
      <Title titleHeader="Help Desk" />

      <Grid2 container spacing={2} justifyContent="center">
        <Grid2
          size={{ xs: 12 }}
          sx={{ display: 'flex', justifyContent: 'center' }}
        >
          <Paper
            elevation={6}
            sx={{
              width: '100%',
              minHeight: '60vh',
              p: '10px',
              overflow: 'auto',
              mx: { xs: 0, sm: 1 },
              my: 1,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box sx={{ bgcolor: 'background.paper', width: '100%' }}>
              <Box
                sx={{
                  position: 'sticky',
                  top: -10,
                  zIndex: 10,
                  backgroundColor: 'background.paper',
                  borderBottom: 2,
                  borderColor: 'divider',
                }}
              >
                <Tabs
                  value={activeTab}
                  onChange={handleChange}
                  textColor="secondary"
                  indicatorColor="secondary"
                  aria-label="help desk tabs"
                >
                  <Tab label={myTicketsLabel} value="my-tickets" {...a11yProps('my-tickets')} />
                  {showAdminTabs && (
                    <Tab label={allTicketsLabel} value="all-tickets" {...a11yProps('all-tickets')} />
                  )}
                  {showAdminTabs && (
                    <Tab label="Ticket Tracker" value="ticket-tracker" {...a11yProps('ticket-tracker')} />
                  )}
                </Tabs>
              </Box>

              {(myTicketsError || allTicketsError) && (
                <Alert severity="error" sx={{ m: 2 }}>
                  Failed to load tickets. Please refresh the page or try again later.
                </Alert>
              )}

              <Box sx={{ flex: 1, overflow: 'auto' }}>
                <TabPanel tabId="my-tickets" activeTab={activeTab} dir={theme.direction}>
                  <MyTickets
                    vTickets={myTickets}
                    loading={myTicketsLoading}
                    onOpenDetails={handleOpenDetails}
                    onCreateTicket={handleOpenNewTicket}
                    searchQuery={searchInput}
                    onSearchChange={setSearchInput}
                  />
                </TabPanel>

                {showAdminTabs && (
                  <TabPanel tabId="all-tickets" activeTab={activeTab} dir={theme.direction}>
                    <AllTickets
                      tickets={allTickets}
                      loading={allTicketsLoading}
                      onTicketUpdate={handleTicketUpdate}
                      onOpenDetails={handleOpenDetails}
                      searchQuery={searchInput}
                      onSearchChange={setSearchInput}
                      page={allPage}
                      pageSize={allPageSize}
                      onPageChange={setAllPage}
                      onPageSizeChange={(size) => { setAllPageSize(size); setAllPage(0); }}
                      createdFrom={allCreatedFrom}
                      onCreatedFromChange={(d) => { setAllCreatedFrom(d); setAllPage(0); }}
                      createdTo={allCreatedTo}
                      onCreatedToChange={(d) => { setAllCreatedTo(d); setAllPage(0); }}
                    />
                  </TabPanel>
                )}

                {showAdminTabs && (
                  <TabPanel tabId="ticket-tracker" activeTab={activeTab} dir={theme.direction}>
                    <TicketTracker vTickets={allTickets} />
                  </TabPanel>
                )}
              </Box>
            </Box>
          </Paper>
        </Grid2>
      </Grid2>

      <CreateTicketDialog
        open={newTicketModalOpen}
        onClose={() => setNewTicketModalOpen(false)}
        onSubmit={handleCreateTicket}
      />
      <TicketDetailsModal
        open={detailsOpen}
        ticket={selectedTicketForDetails}
        onClose={handleCloseDetails}
        onTicketUpdate={handleDetailsTicketUpdate}
      />

      {isMobile && (
        <GcFab tooltip="New Ticket" ariaLabel="Create Ticket" onClick={handleOpenNewTicket} />
      )}
    </>
  );
};

// ---------------------------------------------------------------------------
// Outer wrapper — provides toast context to the entire tickets feature
// ---------------------------------------------------------------------------

const Tickets = () => (
  <SnackbarProvider>
    <TicketsContent />
  </SnackbarProvider>
);

export default Tickets;
