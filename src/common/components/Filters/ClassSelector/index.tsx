import { Autocomplete, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { Team } from '../../../types/types';
import { fetchUserTeams } from '../../../../api/attendance/attendanceApi';

export interface ClassSelectorProps {
  onClassChange(data: Team): void;
  /**
   * When true, the first class in the list is automatically selected as soon
   * as the class list loads. The onClassChange callback is called immediately
   * with the first item. Defaults to false.
   */
  autoSelectFirst?: boolean;
  /**
   * When provided, the class matching this ID is pre-selected after the list
   * loads. Takes precedence over autoSelectFirst.
   */
  initialClassId?: number;
}

const ClassSelector = ({ onClassChange, autoSelectFirst = false, initialClassId }: ClassSelectorProps) => {
  const [classes, setClasses] = useState<Team[]>([]);
  const [selectedClass, setSelectedClass] = useState<Team | null>(null);

  useEffect(() => {
    fetchUserTeams()
      .then((teams: Team[]) => {
        setClasses(teams);
        if (initialClassId != null) {
          const match = teams.find((t) => t.id === initialClassId);
          if (match) {
            setSelectedClass(match);
            onClassChange(match);
          }
        } else if (autoSelectFirst && teams.length > 0) {
          setSelectedClass(teams[0]);
          onClassChange(teams[0]);
        }
      })
      .catch((error) => console.error('Error fetching classes:', error));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSelectFirst, initialClassId]);

  const handleChange = (_event: React.SyntheticEvent, value: Team | null) => {
    setSelectedClass(value);
    if (value) onClassChange(value);
  };

  return (
    <Autocomplete
      id="class-selector"
      size="small"
      disablePortal
      options={classes}
      value={selectedClass}
      getOptionLabel={(option) => option.displayName}
      isOptionEqualToValue={(option, val) => option.id === val.id}
      onChange={handleChange}
      sx={{ width: 'auto', mb: 1 }}
      renderInput={(params) => <TextField {...params} label="Select Class" />}
    />
  );
};

export default ClassSelector;
