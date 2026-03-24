import { Paper } from '@mui/material';
import placeholder from '@assets/img/placeholder.png';
import type { AdWithNeedsRevision } from '@entities/ad';

interface Props {
    ad: AdWithNeedsRevision;
}

export const AdDetailImage = ({ ad }: Props) => (
    <Paper
        elevation={0}
        sx={{
            bgcolor: '#f5f5f5',
            borderRadius: '16px',
            overflow: 'hidden',
            aspectRatio: '16 / 12',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            maxWidth: '600px'
        }}
    >
        <img
            src={ad.image || placeholder}
            alt={ad.title}
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
        />
    </Paper>
);