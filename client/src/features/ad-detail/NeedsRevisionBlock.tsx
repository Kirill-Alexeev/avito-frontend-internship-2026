import { Paper, Typography, Box } from '@mui/material';
import type { AdWithNeedsRevision } from '@entities/ad';

interface Props {
    revisionInfo: { needsRevision: boolean; missingFields: string[] };
    ad: AdWithNeedsRevision;
}

export const NeedsRevisionBlock = ({ revisionInfo, ad }: Props) => {
    if (!revisionInfo.needsRevision || revisionInfo.missingFields.length === 0) {
        return null;
    }

    const getFieldLabel = (field: string, category: string): string => {
        const fieldMap: Record<string, Record<string, string>> = {
            electronics: {
                color: 'Цвет',
                condition: 'Состояние',
                brand: 'Бренд',
                model: 'Модель',
            },
            auto: {
                brand: 'Бренд',
                model: 'Модель',
                yearOfManufacture: 'Год выпуска',
                transmission: 'Коробка передач',
                mileage: 'Пробег',
                enginePower: 'Мощность двигателя',
            },
            real_estate: {
                type: 'Тип недвижимости',
                address: 'Адрес',
                area: 'Площадь',
                floor: 'Этаж',
            },
        };

        return fieldMap[category]?.[field] || field;
    };

    return (
        <Paper
            sx={{
                bgcolor: '#fff4e5',
                border: '1px solid #ffe0b2',
                p: 3,
                borderRadius: '12px',
                mb: 4,
            }}
        >
            <Box display="flex" alignItems="center" gap={1} mb={2}>
                <Box
                    sx={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        bgcolor: '#f57c00',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 18,
                        fontWeight: 700,
                    }}
                >
                    !
                </Box>
                <Typography variant="h6" fontWeight={600}>
                    Требуются доработки
                </Typography>
            </Box>

            <Typography variant="body2" sx={{ mb: 1.5, color: '#5f4331' }}>
                У объявления не заполнены следующие поля:
            </Typography>

            <Box component="ul" sx={{ pl: 3, m: 0 }}>
                {revisionInfo.missingFields.map((field) => (
                    <li key={field} style={{ marginBottom: '4px' }}>
                        <Typography variant="body2" component="span" sx={{ color: '#5f4331' }}>
                            {getFieldLabel(field, ad.category)}
                        </Typography>
                    </li>
                ))}
            </Box>
        </Paper>
    );
};