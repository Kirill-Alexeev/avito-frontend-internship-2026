import { TextField, Select, MenuItem, FormControl, InputLabel, Box } from '@mui/material';

type Props = {
    category: 'auto' | 'real_estate' | 'electronics';
    params: Record<string, any>;
    updateParam: (key: string, value: any) => void;
};

export const DynamicParamsFields = ({ category, params, updateParam }: Props) => {
    // Поля для категории "Авто"
    if (category === 'auto') {
        return (
            <Box sx={{ mb: 3 }}>
                <TextField
                    fullWidth
                    label="Марка"
                    value={params.brand || ''}
                    onChange={(e) => updateParam('brand', e.target.value)}
                    sx={{ mb: 2 }}
                />
                <TextField
                    fullWidth
                    label="Модель"
                    value={params.model || ''}
                    onChange={(e) => updateParam('model', e.target.value)}
                    sx={{ mb: 2 }}
                />
                <TextField
                    fullWidth
                    type="number"
                    label="Год выпуска"
                    value={params.yearOfManufacture || ''}
                    onChange={(e) => updateParam('yearOfManufacture', Number(e.target.value))}
                    sx={{ mb: 2 }}
                />
                <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Коробка передач</InputLabel>
                    <Select
                        value={params.transmission || ''}
                        label="Коробка передач"
                        onChange={(e) => updateParam('transmission', e.target.value)}
                    >
                        <MenuItem value="automatic">Автоматическая</MenuItem>
                        <MenuItem value="manual">Механическая</MenuItem>
                    </Select>
                </FormControl>
                <TextField
                    fullWidth
                    type="number"
                    label="Пробег (км)"
                    value={params.mileage || ''}
                    onChange={(e) => updateParam('mileage', Number(e.target.value))}
                    sx={{ mb: 2 }}
                />
                <TextField
                    fullWidth
                    type="number"
                    label="Мощность двигателя (л.с.)"
                    value={params.enginePower || ''}
                    onChange={(e) => updateParam('enginePower', Number(e.target.value))}
                />
            </Box>
        );
    }

    // Поля для категории "Недвижимость"
    if (category === 'real_estate') {
        return (
            <Box sx={{ mb: 3 }}>
                <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Тип недвижимости</InputLabel>
                    <Select
                        value={params.type || ''}
                        label="Тип недвижимости"
                        onChange={(e) => updateParam('type', e.target.value)}
                    >
                        <MenuItem value="flat">Квартира</MenuItem>
                        <MenuItem value="house">Дом</MenuItem>
                        <MenuItem value="room">Комната</MenuItem>
                    </Select>
                </FormControl>
                <TextField
                    fullWidth
                    label="Адрес"
                    value={params.address || ''}
                    onChange={(e) => updateParam('address', e.target.value)}
                    sx={{ mb: 2 }}
                />
                <TextField
                    fullWidth
                    type="number"
                    label="Площадь (м²)"
                    value={params.area || ''}
                    onChange={(e) => updateParam('area', Number(e.target.value))}
                    sx={{ mb: 2 }}
                />
                <TextField
                    fullWidth
                    type="number"
                    label="Этаж"
                    value={params.floor || ''}
                    onChange={(e) => updateParam('floor', Number(e.target.value))}
                />
            </Box>
        );
    }

    // Поля для категории "Электроника"
    if (category === 'electronics') {
        return (
            <Box sx={{ mb: 3 }}>
                <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Тип устройства</InputLabel>
                    <Select
                        value={params.type || ''}
                        label="Тип устройства"
                        onChange={(e) => updateParam('type', e.target.value)}
                    >
                        <MenuItem value="phone">Телефон</MenuItem>
                        <MenuItem value="laptop">Ноутбук</MenuItem>
                        <MenuItem value="misc">Другое</MenuItem>
                    </Select>
                </FormControl>
                <TextField
                    fullWidth
                    label="Бренд"
                    value={params.brand || ''}
                    onChange={(e) => updateParam('brand', e.target.value)}
                    sx={{ mb: 2 }}
                />
                <TextField
                    fullWidth
                    label="Модель"
                    value={params.model || ''}
                    onChange={(e) => updateParam('model', e.target.value)}
                    sx={{ mb: 2 }}
                />
                <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Состояние</InputLabel>
                    <Select
                        value={params.condition || ''}
                        label="Состояние"
                        onChange={(e) => updateParam('condition', e.target.value)}
                    >
                        <MenuItem value="new">Новое</MenuItem>
                        <MenuItem value="used">Б/У</MenuItem>
                    </Select>
                </FormControl>
                <TextField
                    fullWidth
                    label="Цвет"
                    value={params.color || ''}
                    onChange={(e) => updateParam('color', e.target.value)}
                />
            </Box>
        );
    }

    return null;
};