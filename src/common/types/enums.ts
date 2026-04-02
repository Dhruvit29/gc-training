// Enum-style string unions mirroring backend enums
export type TicketType = 'SUPPORT' | 'ISSUE' | 'REQUEST' | 'OTHER';
export type TicketStatus =
    | 'NEW'
    | 'OPEN'
    | 'IN_PROGRESS'
    | 'DONE'
    | 'CLOSED'
    | 'CANCELLED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';