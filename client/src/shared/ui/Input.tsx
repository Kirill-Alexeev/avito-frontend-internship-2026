import { TextField } from '@mui/material';
import type { TextFieldProps } from '@mui/material';

export const Input = (props: TextFieldProps) => {
    return <TextField fullWidth variant="outlined" size="small" {...props} />;
};