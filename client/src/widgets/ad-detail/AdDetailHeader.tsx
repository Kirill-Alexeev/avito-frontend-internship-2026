import { Box, Typography, Button } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import { Link } from 'react-router-dom';
import type { AdWithNeedsRevision } from '@entities/ad';

interface Props {
    ad: AdWithNeedsRevision | null; // Добавляем возможность null
    formatDate: (date: string) => string;
}

export const AdDetailHeader = ({ ad, formatDate }: Props) => {
    // Защита от undefined
    if (!ad) {
        return (
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={4}>
                <Box>
                    <Typography variant="h3" fontWeight={700} gutterBottom>
                        Объявление не найдено
                    </Typography>
                </Box>
            </Box>
        );
    }

    // Защита от undefined для price
    const formattedPrice = ad.price ? ad.price.toLocaleString('ru-RU') : '0';

    // Защита от undefined для дат
    const formattedCreatedAt = ad.createdAt ? formatDate(ad.createdAt) : 'Дата неизвестна';
    const formattedUpdatedAt = ad.updatedAt ? formatDate(ad.updatedAt) : null;

    return (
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
                    {formattedPrice} ₽
                </Typography>

                <Typography variant="body2" color="text.secondary">
                    Опубликовано: {formattedCreatedAt}
                </Typography>
                {formattedUpdatedAt && (
                    <Typography variant="body2" color="text.secondary">
                        Отредактировано: {formattedUpdatedAt}
                    </Typography>
                )}
            </Box>
        </Box>
    );
};