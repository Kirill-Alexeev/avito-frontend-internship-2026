import { FormControl, InputLabel, Select as MuiSelect, MenuItem } from '@mui/material';
import type { SelectProps } from '@mui/material';

interface CustomSelectProps extends Omit<SelectProps, 'label'> {
    label?: string;
    options: { value: string; label: string }[];
}

export const Select = ({ label, options, ...props }: CustomSelectProps) => {
    return (
        <FormControl fullWidth size="small">
            {label && <InputLabel>{label}</InputLabel>}
            <MuiSelect label={label} {...props}>
                {options.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                        {option.label}
                    </MenuItem>
                ))}
            </MuiSelect>
        </FormControl>
    );
};