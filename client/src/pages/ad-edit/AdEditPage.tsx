import { useParams } from 'react-router-dom';
import { Box, Typography, Paper, CircularProgress } from '@mui/material';
import { useAdEdit } from '@shared/lib/hooks/useAdEdit';
import { AdEditForm } from '@features/ad-edit/AdEditForm';

export const AdEditPage = () => {
    const { id } = useParams<{ id: string }>();
    const form = useAdEdit(id!);

    if (form.isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ bgcolor: '#f8f9fa', minHeight: '100vh', pb: 8 }}>
            <Box sx={{ maxWidth: 900, mx: 'auto', px: 3, pt: 5 }}>
                <Typography variant="h4" fontWeight={600} mb={2}>
                    Редактирование объявления
                </Typography>

                <Typography variant="body2" color="text.secondary" mb={4}>
                    Измените информацию об объявлении. Все изменения будут автоматически сохранены в черновике.
                </Typography>

                <Paper sx={{ p: 4, borderRadius: 3 }}>
                    <AdEditForm {...form} />
                </Paper>
            </Box>
        </Box>
    );
};