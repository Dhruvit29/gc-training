import { TextField } from "@mui/material";
import React from "react";
import { formatDateWithLocalTimezone } from "../../util/daysUtils";

interface DateFieldProps {
  label: string;
  value: string | null;
  onChange: (formattedValue: string) => void;
  disabled?: boolean;
}

const UpdateDateField: React.FC<DateFieldProps> = ({
  label,
  value,
  onChange,
  disabled = false,
}) => {
  return (
    <>
      <TextField
        label={label}
        type="date"
        value={value ? new Date(value).toISOString().slice(0, 10) : ""}
        onChange={(e) => onChange(formatDateWithLocalTimezone(e.target.value))}
        fullWidth
        disabled={disabled}
        variant="outlined"
        slotProps={{
          inputLabel: {
            shrink: true,
          },
        }}
      />
    </>
  );
};

export default UpdateDateField;
