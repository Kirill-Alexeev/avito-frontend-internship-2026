import { useNavigate } from 'react-router-dom';
import { Box, Button, CircularProgress } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { useAdDetail } from '@shared/lib/hooks/useAdDetail';
import { AdDetailHeader } from '@widgets/ad-detail/AdDetailHeader';
import { AdDetailImage } from '@features/ad-detail/AdDetailImage';
import { NeedsRevisionBlock } from '@features/ad-detail/NeedsRevisionBlock';
import { AdCharacteristics } from '@features/ad-detail/AdCharacteristics';
import { AdDescription } from '@features/ad-detail/AdDescription';

export const AdDetailPage = () => {
    const navigate = useNavigate();
    const { ad, loading, error, revisionInfo, formatDate } = useAdDetail();

    if (loading) {
        return <Box display="flex" justifyContent="center" py={10}><CircularProgress /></Box>;
    }

    if (error || !ad) {
        return (
            <Box py={10} textAlign="center">
                <p>Объявление не найдено</p>
                <Button onClick={() => navigate('/ads')} variant="contained" sx={{ mt: 2 }}>
                    Вернуться к списку
                </Button>
            </Box>
        );
    }

    return (
        <Box sx={{ bgcolor: '#f8f9fa', minHeight: '100vh', pb: 8 }}>
            <Box sx={{ maxWidth: 1480, mx: 'auto', px: 3, pt: 4 }}>
                <Box mb={1}>
                    <Button
                        variant="outlined"
                        startIcon={<ArrowBackIcon />}
                        onClick={() => navigate('/ads')}
                    >
                        К списку объявлений
                    </Button>
                </Box>

                <AdDetailHeader ad={ad} formatDate={formatDate} />

                <Box display="flex" gap={4} flexDirection={{ xs: 'column', md: 'row' }}>
                    <Box >
                        <AdDetailImage ad={ad} />
                    </Box>

                    <Box >
                        <NeedsRevisionBlock
                            revisionInfo={revisionInfo}
                            ad={ad!}
                        />
                        <AdCharacteristics ad={ad} />
                    </Box>
                </Box>

                <AdDescription ad={ad} />
            </Box>
        </Box>
    );
};