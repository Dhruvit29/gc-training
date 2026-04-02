import { useQuery } from '@tanstack/react-query';
import { fetchRegistrations } from '../../../api/registration/registration';
import { RegistrationDetails } from '../../../common/types/types';

export const REGISTRATIONS_QUERY_KEY = 'registrations' as const;

/** Fetches all registrations. React Query caches the result automatically. */
export const useRegistrations = () =>
  useQuery<RegistrationDetails[]>({
    queryKey: [REGISTRATIONS_QUERY_KEY],
    queryFn: fetchRegistrations,
  });
