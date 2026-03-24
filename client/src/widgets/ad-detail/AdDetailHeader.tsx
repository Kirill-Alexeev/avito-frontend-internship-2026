import { Box, Typography, Button } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import { Link } from 'react-router-dom';
import type { AdWithNeedsRevision } from '@entities/ad';

interface Props {
    ad: AdWithNeedsRevision;
    formatDate: (date: string) => string;
}

export const AdDetailHeader = ({ ad, formatDate }: Props) => (
    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={4}>
        <Box>
            <Typography variant="h3" fontWeight={700} gutterBottom>
                {ad.title}
            </Typography>
            <Button
                variant="contained"
                startIcon={<EditIcon />}
                component={Link}
                to={`/ads/${ad.id}/edit`}
                sx={{ mb: 1 }}
            >
                Редактировать
            </Button>
        </Box>

        <Box textAlign="right">
            <Typography variant="h4" color="#00a650" fontWeight={700}>
                {ad.price.toLocaleString('ru-RU')} ₽
            </Typography>

            <Typography variant="body2" color="text.secondary">
                Опубликовано: {formatDate(ad.createdAt)}
            </Typography>
            {ad.updatedAt && (
                <Typography variant="body2" color="text.secondary">
                    Отредактировано: {formatDate(ad.updatedAt)}
                </Typography>
            )}
        </Box>
    </Box>
);