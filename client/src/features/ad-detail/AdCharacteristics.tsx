import { Box, Typography, Paper, Divider } from '@mui/material';
import type { AdWithNeedsRevision } from '@entities/ad';

interface Props {
    ad: AdWithNeedsRevision | null;
}

const fieldLabels: Record<string, string> = {
    brand: 'Бренд',
    model: 'Модель',

    yearOfManufacture: 'Год выпуска',
    transmission: 'Коробка передач',
    mileage: 'Пробег (км)',
    enginePower: 'Мощность двигателя (л.с.)',

    type: 'Тип',
    address: 'Адрес',
    area: 'Площадь (м²)',
    floor: 'Этаж',

    condition: 'Состояние',
    color: 'Цвет',
};

const valueLabels: Record<string, Record<string, string>> = {
    transmission: {
        automatic: 'Автоматическая',
        manual: 'Механическая',
    },

    type_real_estate: {
        flat: 'Квартира',
        house: 'Дом',
        room: 'Комната',
    },

    type_electronics: {
        phone: 'Телефон',
        laptop: 'Ноутбук',
        misc: 'Другое',
    },
    condition: {
        new: 'Новое',
        used: 'Б/У',
    },
};

export const AdCharacteristics = ({ ad }: Props) => {
    if (!ad) {
        return (
            <Paper sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" gutterBottom>
                    Характеристики
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Нет данных
                </Typography>
            </Paper>
        );
    }

    const params = ad.params || {};
    const category = ad.category;

    const getValueLabel = (key: string, value: string): string => {
        if (key === 'type') {
            if (category === 'real_estate' && valueLabels.type_real_estate) {
                return valueLabels.type_real_estate[value] || value;
            }
            if (category === 'electronics' && valueLabels.type_electronics) {
                return valueLabels.type_electronics[value] || value;
            }
        }

        if (valueLabels[key] && valueLabels[key][value]) {
            return valueLabels[key][value];
        }

        return value;
    };

    const characteristics = Object.entries(params).filter(([_, value]) => {
        if (value === undefined || value === null || value === '') return false;
        if (typeof value === 'number' && isNaN(value)) return false;
        if (Array.isArray(value) && value.length === 0) return false;
        return true;
    });

    if (characteristics.length === 0) {
        return (
            <Paper sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" gutterBottom>
                    Характеристики
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Дополнительные характеристики не указаны
                </Typography>
            </Paper>
        );
    }

    const formatValue = (key: string, value: any): string => {
        if (typeof value === 'string') {
            const labeledValue = getValueLabel(key, value);
            if (labeledValue !== value) {
                return labeledValue;
            }
        }

        if (typeof value === 'number') {
            if (key === 'price') {
                return `${value.toLocaleString('ru-RU')} ₽`;
            }
            if (key === 'mileage') {
                return `${value.toLocaleString('ru-RU')} км`;
            }
            if (key === 'enginePower') {
                return `${value} л.с.`;
            }
            if (key === 'area') {
                return `${value} м²`;
            }
            if (key === 'floor') {
                return `${value} этаж`;
            }
            if (key === 'yearOfManufacture') {
                return `${value} г.`;
            }
            return value.toLocaleString('ru-RU');
        }

        return String(value);
    };

    const sortCharacteristics = (a: [string, any], b: [string, any]) => {
        const order: Record<string, number> = {
            brand: 1,
            model: 2,
            yearOfManufacture: 3,
            transmission: 4,
            mileage: 5,
            enginePower: 6,
            type: 1,
            address: 2,
            area: 3,
            floor: 4,
            condition: 3,
            color: 4,
        };

        const orderA = order[a[0]] || 999;
        const orderB = order[b[0]] || 999;
        return orderA - orderB;
    };

    const sortedCharacteristics = [...characteristics].sort(sortCharacteristics);

    return (
        <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
                Характеристики
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
                {sortedCharacteristics.map(([key, value]) => {
                    const label = fieldLabels[key] || key;
                    const formattedValue = formatValue(key, value);

                    return (
                        <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
                            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                {label}:
                            </Typography>
                            <Typography variant="body2">
                                {formattedValue}
                            </Typography>
                        </Box>
                    );
                })}
            </Box>
        </Paper>
    );
};