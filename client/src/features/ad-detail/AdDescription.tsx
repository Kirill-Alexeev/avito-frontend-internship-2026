import { Box, Typography } from '@mui/material';
import type { AdWithNeedsRevision } from '@entities/ad';

interface Props {
    ad: AdWithNeedsRevision;
}

export const AdDescription = ({ ad }: Props) => (
    <Box mt={6}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
            Описание
        </Typography>
        <Typography variant="body2">
            {ad.description?.trim() ? ad.description : 'Отсутствует'}
        </Typography>
    </Box>
);