import { Card, CardContent, CardMedia, Typography, Chip, Box } from '@mui/material';
import { Link } from 'react-router-dom';
import type { AdWithNeedsRevision } from '@entities/ad';
import placeholder from '@assets/img/placeholder.png';

interface AdCardProps {
    ad: AdWithNeedsRevision;
    variant?: 'grid' | 'list';
}

export const AdCard = ({ ad, variant = 'grid' }: AdCardProps) => {
    const categoryLabels: Record<string, string> = {
        auto: 'Транспорт',
        real_estate: 'Недвижимость',
        electronics: 'Электроника',
    };

    return (
        <Card
            component={Link}
            to={`/ads/${ad.id}`}
            sx={{
                height: '100%',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                transition: 'all 0.2s ease',
                backgroundColor: '#fefefe',
                '&:hover': {
                    boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
                    transform: 'translateY(-4px)',
                },
            }}
        >
            <Box sx={{ display: 'flex', flexDirection: variant === 'list' ? 'row' : 'column' }}>
                <CardMedia
                    component="img"
                    sx={{
                        width: variant === 'list' ? 160 : '100%',
                        height: variant === 'list' ? 140 : 180,
                        objectFit: 'cover',
                    }}
                    image={ad.image || placeholder}
                    alt={ad.title}
                />

                <CardContent
                    sx={{
                        flexGrow: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        p: variant === 'list' ? 2.5 : 2,
                        gap: 1,
                    }}
                >
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                        <Chip
                            label={categoryLabels[ad.category] || ad.category}
                            size="small"
                            variant="outlined"
                            sx={{ borderColor: '#e0e0e0' }}
                        />
                    </Box>

                    <Typography
                        variant="subtitle1"
                        fontWeight={600}
                        sx={{
                            lineHeight: 1.4,
                            display: '-webkit-box',
                            WebkitLineClamp: variant === 'list' ? 2 : 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }}
                    >
                        {ad.title}
                    </Typography>

                    <Typography
                        variant="h6"
                        fontWeight={700}
                        color="#00a650"
                        sx={{ mt: 'auto' }}
                    >
                        {ad.price.toLocaleString('ru-RU')} ₽
                    </Typography>

                    {ad.needsRevision && (
                        <Chip
                            label={
                                <Box display="flex" alignItems="center" gap={0.5}>
                                    <Box
                                        sx={{
                                            width: 6,
                                            height: 6,
                                            bgcolor: '#f57c00',
                                            borderRadius: '50%',
                                        }}
                                    />
                                    Требует доработок
                                </Box>
                            }
                            size="small"
                            sx={{
                                maxWidth: 200,
                                bgcolor: '#fff4e5',
                                color: '#f57c00',
                                fontWeight: 500,
                                '& .MuiChip-label': { px: 1 },
                            }}
                        />
                    )}
                </CardContent>
            </Box>
        </Card>
    );
};