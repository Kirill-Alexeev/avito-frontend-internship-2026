import { Typography, Box } from '@mui/material';
import type { AdWithNeedsRevision } from '@entities/ad';

interface Props {
    ad: AdWithNeedsRevision;
}

export const AdCharacteristics = ({ ad }: Props) => {
    const params = ad.params as Record<string, any>;

    const getLabel = (key: string): string => {
        const labels: Record<string, string> = {
            brand: 'Бренд',
            model: 'Модель',
            yearOfManufacture: 'Год выпуска',
            transmission: 'Коробка',
            mileage: 'Пробег',
            enginePower: 'Мощность',
            type: 'Тип',
            address: 'Адрес',
            area: 'Площадь',
            floor: 'Этаж',
            color: 'Цвет',
            condition: 'Состояние',
        };
        return labels[key] || key;
    };

    const getValue = (key: string, value: any): string => {
        if (value === null || value === undefined) return '—';

        switch (key) {
            case 'type':
                if (ad.category === 'electronics') {
                    const electronicsTypes: Record<string, string> = {
                        phone: 'Телефон',
                        laptop: 'Ноутбук',
                        misc: 'Другое',
                    };
                    return electronicsTypes[value] || value;
                }
                if (ad.category === 'real_estate') {
                    const realEstateTypes: Record<string, string> = {
                        flat: 'Квартира',
                        house: 'Дом',
                        room: 'Комната',
                    };
                    return realEstateTypes[value] || value;
                }
                return value;

            case 'condition':
                const conditions: Record<string, string> = {
                    new: 'Новый',
                    used: 'Б/У',
                };
                return conditions[value] || value;

            case 'transmission':
                const transmissions: Record<string, string> = {
                    automatic: 'Автомат',
                    manual: 'Механика',
                };
                return transmissions[value] || value;

            case 'yearOfManufacture':
                return value.toString();

            default:
                return value.toString();
        }
    };

    return (
        <Box>
            <Typography variant="h6" fontWeight={600} gutterBottom>
                Характеристики
            </Typography>

            <Box
                display="grid"
                gridTemplateColumns="auto 1fr"
                rowGap={2}
                columnGap={6}
                sx={{
                    '& > :nth-child(odd)': { color: 'text.secondary' },
                    '& > :nth-child(even)': { fontWeight: 500 }
                }}
            >
                <Typography>Категория</Typography>
                <Typography>
                    {ad.category === 'auto' && 'Автомобиль'}
                    {ad.category === 'real_estate' && 'Недвижимость'}
                    {ad.category === 'electronics' && 'Электроника'}
                </Typography>

                {Object.entries(params).map(([key, value]) => {
                    if (value === null || value === undefined || value === '') return null;

                    return (
                        <>
                            <Typography key={`label-${key}`}>
                                {getLabel(key)}
                            </Typography>
                            <Typography key={`value-${key}`}>
                                {getValue(key, value)}
                            </Typography>
                        </>
                    );
                })}
            </Box>
        </Box>
    );
};