import { Button as MuiButton } from '@mui/material';
import type { ButtonProps } from '@mui/material';

export const Button = (props: ButtonProps) => {
    return <MuiButton variant="contained" size="medium" {...props} />;
};

export const OutlineButton = (props: ButtonProps) => {
    return <MuiButton variant="outlined" size="medium" {...props} />;
};