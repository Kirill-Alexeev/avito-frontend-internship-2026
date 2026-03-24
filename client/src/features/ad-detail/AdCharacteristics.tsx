// src/features/ad-detail/AdCharacteristics.tsx
import { Box, Typography, Paper, Divider } from '@mui/material';
import type { AdWithNeedsRevision } from '@entities/ad';

interface Props {
    ad: AdWithNeedsRevision | null;
}

// Маппинг ключей для отображения на русском языке
const fieldLabels: Record<string, string> = {
    // Общие поля для всех категорий
    brand: 'Бренд',
    model: 'Модель',

    // Auto
    yearOfManufacture: 'Год выпуска',
    transmission: 'Коробка передач',
    mileage: 'Пробег (км)',
    enginePower: 'Мощность двигателя (л.с.)',

    // RealEstate
    type: 'Тип',
    address: 'Адрес',
    area: 'Площадь (м²)',
    floor: 'Этаж',

    // Electronics
    condition: 'Состояние',
    color: 'Цвет',
};

// Маппинг значений для отображения
const valueLabels: Record<string, Record<string, string>> = {
    // Auto
    transmission: {
        automatic: 'Автоматическая',
        manual: 'Механическая',
    },

    // RealEstate
    type_real_estate: {
        flat: 'Квартира',
        house: 'Дом',
        room: 'Комната',
    },

    // Electronics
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
    // Защита от undefined/null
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

    // Защита от undefined/null для params
    const params = ad.params || {};
    const category = ad.category;

    // Функция для получения правильного маппинга значений в зависимости от категории
    const getValueLabel = (key: string, value: string): string => {
        // Для поля type в зависимости от категории
        if (key === 'type') {
            if (category === 'real_estate' && valueLabels.type_real_estate) {
                return valueLabels.type_real_estate[value] || value;
            }
            if (category === 'electronics' && valueLabels.type_electronics) {
                return valueLabels.type_electronics[value] || value;
            }
        }

        // Для остальных полей
        if (valueLabels[key] && valueLabels[key][value]) {
            return valueLabels[key][value];
        }

        return value;
    };

    // Получаем только непустые поля
    const characteristics = Object.entries(params).filter(([_, value]) => {
        // Фильтруем пустые значения
        if (value === undefined || value === null || value === '') return false;
        if (typeof value === 'number' && isNaN(value)) return false;
        if (Array.isArray(value) && value.length === 0) return false;
        return true;
    });

    // Если нет характеристик, показываем сообщение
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

    // Функция для форматирования значения
    const formatValue = (key: string, value: any): string => {
        // Если есть маппинг для значения
        if (typeof value === 'string') {
            const labeledValue = getValueLabel(key, value);
            if (labeledValue !== value) {
                return labeledValue;
            }
        }

        // Форматирование чисел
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

        // Возвращаем как строку
        return String(value);
    };

    // Сортировка полей для логичного отображения
    const sortCharacteristics = (a: [string, any], b: [string, any]) => {
        const order: Record<string, number> = {
            // Auto
            brand: 1,
            model: 2,
            yearOfManufacture: 3,
            transmission: 4,
            mileage: 5,
            enginePower: 6,
            // RealEstate
            type: 1,
            address: 2,
            area: 3,
            floor: 4,
            // Electronics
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