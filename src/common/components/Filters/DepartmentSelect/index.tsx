import { useState } from 'react';
import {
  FormControl,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
} from '@mui/material';
import MultiSelect from '../../MultiSelect';

interface DepartmentSelectProps {
  selectedDepartment: (department: string) => void;
}

const DepartmentSelect = ({ selectedDepartment }: DepartmentSelectProps) => {
  const [value, setValue] = useState('');
  const [currentSelection, setCurrentSelection] = useState([]);

  const departmentNames = [
    { label: 'Bal', value: 'Bal' },
    { label: 'Balika', value: 'Balika' },
  ];

  const handleDepartmentSelect = (event: SelectChangeEvent) => {
    setValue(event.target.value);
    selectedDepartment(event.target.value);
  };

  const handleSelectionChange = (result) => {
    const valueToSave = result.map((itm) => itm.label).join(';');
    setCurrentSelection(valueToSave);
  };

  return (
    <>
      <FormControl
        variant="filled"
        size="small"
        sx={{ m: 1, width: '30%', minWidth: 50 }}
      >
        {/* <Select
          labelId="department-select-label"
          id="department-select"
          value={value}
          onChange={() => handleDepartmentSelect}
        >
          {['Bal', 'Balika'].map((o) => {
            return (
              <MenuItem key={o} value={o}>
                {o}
              </MenuItem>
            );
          })}
        </Select> */}
        <MultiSelect
          //sx={{ maxheight: "700px" }}
          items={departmentNames}
          selectAllLabel="Select All"
          value={departmentNames}
          onChange={handleSelectionChange}
        />
        <Typography>Selected items:</Typography>
        <TextField sx={{ width: '450px' }} value={currentSelection} />
      </FormControl>
    </>
  );
};

export default DepartmentSelect;
