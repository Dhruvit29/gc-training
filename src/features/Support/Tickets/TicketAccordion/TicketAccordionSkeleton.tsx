import { Accordion, AccordionSummary, Box, Skeleton } from '@mui/material';

const TicketAccordionSkeleton = () => (
  <Accordion
    elevation={2}
    expanded={false}
    sx={{
      borderRadius: 2,
      mb: 1,
      '&:before': { display: 'none' },
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    }}
  >
    <AccordionSummary
      sx={{
        flexDirection: 'row-reverse',
        borderBottom: '1px solid #eee',
        borderRadius: 2,
        '& .MuiAccordionSummary-content': {
          marginLeft: 1.5,
        },
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center" width="100%">
        <Skeleton variant="text" width={80} height={24} />
        <Skeleton variant="text" width={220} height={24} />
        <Box display="flex" alignItems="center" gap={1}>
          <Skeleton variant="rounded" width={64} height={24} sx={{ borderRadius: 4 }} />
          <Skeleton variant="rounded" width={64} height={24} sx={{ borderRadius: 4 }} />
        </Box>
      </Box>
    </AccordionSummary>
  </Accordion>
);

/**
 * Renders `count` skeleton cards to match the TicketAccordion layout.
 * Drop-in replacement for a CircularProgress spinner in list views.
 */
export const TicketListSkeleton = ({ count = 5 }: { count?: number }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <TicketAccordionSkeleton key={i} />
    ))}
  </>
);

export default TicketAccordionSkeleton;
