import { TextField, Select, MenuItem, FormControl, InputLabel, Box, Typography, InputAdornment, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

type Props = {
    category: 'auto' | 'real_estate' | 'electronics';
    params: Record<string, any>;
    updateParam: (key: string, value: any) => void;
    errors: Record<string, string>;
    touched: Record<string, boolean>;
    onBlur: (field: string) => void;
    missingOptionalFields: string[];
};

export const DynamicParamsFields = ({
    category,
    params,
    updateParam,
    errors,
    touched,
    onBlur,
    missingOptionalFields
}: Props) => {

    const getRequiredFields = (): string[] => {
        switch (category) {
            case 'auto':
                return ['brand', 'model', 'yearOfManufacture'];
            case 'real_estate':
                return ['type', 'address', 'area'];
            case 'electronics':
                return ['brand', 'model', 'condition'];
            default:
                return [];
        }
    };

    const requiredFields = getRequiredFields();

    const isFieldRequired = (fieldName: string): boolean => {
        return requiredFields.includes(fieldName);
    };

    const getFieldColor = (fieldName: string) => {
        const hasError = errors[fieldName] && touched[fieldName];

        if (hasError && isFieldRequired(fieldName)) {
            return 'error';
        }

        if (!isFieldRequired(fieldName) && missingOptionalFields.includes(fieldName)) {
            return 'warning';
        }

        return undefined;
    };

    const getHelperText = (fieldName: string, defaultText: string) => {
        if (errors[fieldName] && touched[fieldName]) {
            return errors[fieldName];
        }
        if (!isFieldRequired(fieldName) && missingOptionalFields.includes(fieldName)) {
            return 'Поле не заполнено (необязательно)';
        }
        return defaultText;
    };

    if (category === 'auto') {
        return (
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ mb: 2, color: 'text.secondary' }}>
                    Характеристики автомобиля
                </Typography>

                <TextField
                    fullWidth
                    label="Марка"
                    value={params.brand || ''}
                    onChange={(e) => updateParam('brand', e.target.value)}
                    onBlur={() => onBlur('brand')}
                    error={getFieldColor('brand') === 'error'}
                    color={getFieldColor('brand') === 'warning' ? 'warning' : undefined}
                    helperText={getHelperText('brand', 'Например: Toyota, BMW, Mercedes')}
                    sx={{ mb: 2 }}
                    InputProps={{
                        endAdornment: params.brand && (
                            <InputAdornment position="end">
                                <IconButton size="small" onClick={() => updateParam('brand', '')}>
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />

                <TextField
                    fullWidth
                    label="Модель"
                    value={params.model || ''}
                    onChange={(e) => updateParam('model', e.target.value)}
                    onBlur={() => onBlur('model')}
                    error={getFieldColor('model') === 'error'}
                    color={getFieldColor('model') === 'warning' ? 'warning' : undefined}
                    helperText={getHelperText('model', 'Например: Camry, X5, C-Class')}
                    sx={{ mb: 2 }}
                    InputProps={{
                        endAdornment: params.model && (
                            <InputAdornment position="end">
                                <IconButton size="small" onClick={() => updateParam('model', '')}>
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />

                <TextField
                    fullWidth
                    type="number"
                    label="Год выпуска"
                    value={params.yearOfManufacture || ''}
                    onChange={(e) => updateParam('yearOfManufacture', Number(e.target.value))}
                    onBlur={() => onBlur('yearOfManufacture')}
                    error={getFieldColor('yearOfManufacture') === 'error'}
                    color={getFieldColor('yearOfManufacture') === 'warning' ? 'warning' : undefined}
                    helperText={getHelperText('yearOfManufacture', 'Например: 2020')}
                    sx={{ mb: 2 }}
                />

                <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Коробка передач</InputLabel>
                    <Select
                        value={params.transmission || ''}
                        label="Коробка передач"
                        onChange={(e) => updateParam('transmission', e.target.value)}
                        onBlur={() => onBlur('transmission')}
                        color={getFieldColor('transmission') === 'warning' ? 'warning' : undefined}
                    >
                        <MenuItem value="automatic">Автоматическая</MenuItem>
                        <MenuItem value="manual">Механическая</MenuItem>
                    </Select>
                    {missingOptionalFields.includes('transmission') && (
                        <Typography variant="caption" color="warning.main" sx={{ mt: 0.5 }}>
                            Поле не заполнено (необязательно)
                        </Typography>
                    )}
                </FormControl>

                <TextField
                    fullWidth
                    type="number"
                    label="Пробег (км)"
                    value={params.mileage || ''}
                    onChange={(e) => updateParam('mileage', Number(e.target.value))}
                    onBlur={() => onBlur('mileage')}
                    helperText={missingOptionalFields.includes('mileage') ? 'Поле не заполнено (необязательно)' : 'Например: 50000'}
                    color={missingOptionalFields.includes('mileage') ? 'warning' : undefined}
                    sx={{ mb: 2 }}
                />

                <TextField
                    fullWidth
                    type="number"
                    label="Мощность двигателя (л.с.)"
                    value={params.enginePower || ''}
                    onChange={(e) => updateParam('enginePower', Number(e.target.value))}
                    onBlur={() => onBlur('enginePower')}
                    helperText={missingOptionalFields.includes('enginePower') ? 'Поле не заполнено (необязательно)' : 'Например: 150'}
                    color={missingOptionalFields.includes('enginePower') ? 'warning' : undefined}
                />
            </Box>
        );
    }

    if (category === 'real_estate') {
        return (
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ mb: 2, color: 'text.secondary' }}>
                    Характеристики недвижимости
                </Typography>

                <FormControl fullWidth sx={{ mb: 2 }} error={getFieldColor('type') === 'error'}>
                    <InputLabel>Тип недвижимости</InputLabel>
                    <Select
                        value={params.type || ''}
                        label="Тип недвижимости"
                        onChange={(e) => updateParam('type', e.target.value)}
                        onBlur={() => onBlur('type')}
                        color={getFieldColor('type') === 'warning' ? 'warning' : undefined}
                    >
                        <MenuItem value="flat">Квартира</MenuItem>
                        <MenuItem value="house">Дом</MenuItem>
                        <MenuItem value="room">Комната</MenuItem>
                    </Select>
                    {getHelperText('type', '') && (
                        <Typography variant="caption" color={getFieldColor('type') === 'error' ? 'error' : 'warning'} sx={{ mt: 0.5 }}>
                            {getHelperText('type', '')}
                        </Typography>
                    )}
                </FormControl>

                <TextField
                    fullWidth
                    label="Адрес"
                    value={params.address || ''}
                    onChange={(e) => updateParam('address', e.target.value)}
                    onBlur={() => onBlur('address')}
                    error={getFieldColor('address') === 'error'}
                    color={getFieldColor('address') === 'warning' ? 'warning' : undefined}
                    helperText={getHelperText('address', 'Например: Москва, ул. Тверская, д. 1')}
                    sx={{ mb: 2 }}
                    InputProps={{
                        endAdornment: params.address && (
                            <InputAdornment position="end">
                                <IconButton size="small" onClick={() => updateParam('address', '')}>
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />

                <TextField
                    fullWidth
                    type="number"
                    label="Площадь (м²)"
                    value={params.area || ''}
                    onChange={(e) => updateParam('area', Number(e.target.value))}
                    onBlur={() => onBlur('area')}
                    error={getFieldColor('area') === 'error'}
                    color={getFieldColor('area') === 'warning' ? 'warning' : undefined}
                    helperText={getHelperText('area', 'Например: 45')}
                    sx={{ mb: 2 }}
                />

                <TextField
                    fullWidth
                    type="number"
                    label="Этаж"
                    value={params.floor || ''}
                    onChange={(e) => updateParam('floor', Number(e.target.value))}
                    onBlur={() => onBlur('floor')}
                    helperText={missingOptionalFields.includes('floor') ? 'Поле не заполнено (необязательно)' : 'Например: 5'}
                    color={missingOptionalFields.includes('floor') ? 'warning' : undefined}
                />
            </Box>
        );
    }

    if (category === 'electronics') {
        return (
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ mb: 2, color: 'text.secondary' }}>
                    Характеристики электроники
                </Typography>

                <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Тип устройства</InputLabel>
                    <Select
                        value={params.type || ''}
                        label="Тип устройства"
                        onChange={(e) => updateParam('type', e.target.value)}
                        onBlur={() => onBlur('type')}
                        color={getFieldColor('type') === 'warning' ? 'warning' : undefined}
                    >
                        <MenuItem value="phone">Телефон</MenuItem>
                        <MenuItem value="laptop">Ноутбук</MenuItem>
                        <MenuItem value="misc">Другое</MenuItem>
                    </Select>
                    {missingOptionalFields.includes('type') && (
                        <Typography variant="caption" color="warning.main" sx={{ mt: 0.5 }}>
                            Поле не заполнено (необязательно)
                        </Typography>
                    )}
                </FormControl>

                <TextField
                    fullWidth
                    label="Бренд"
                    value={params.brand || ''}
                    onChange={(e) => updateParam('brand', e.target.value)}
                    onBlur={() => onBlur('brand')}
                    error={getFieldColor('brand') === 'error'}
                    color={getFieldColor('brand') === 'warning' ? 'warning' : undefined}
                    helperText={getHelperText('brand', 'Например: Apple, Samsung, Sony')}
                    sx={{ mb: 2 }}
                    InputProps={{
                        endAdornment: params.brand && (
                            <InputAdornment position="end">
                                <IconButton size="small" onClick={() => updateParam('brand', '')}>
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />

                <TextField
                    fullWidth
                    label="Модель"
                    value={params.model || ''}
                    onChange={(e) => updateParam('model', e.target.value)}
                    onBlur={() => onBlur('model')}
                    error={getFieldColor('model') === 'error'}
                    color={getFieldColor('model') === 'warning' ? 'warning' : undefined}
                    helperText={getHelperText('model', 'Например: iPhone 14, Galaxy S23')}
                    sx={{ mb: 2 }}
                    InputProps={{
                        endAdornment: params.model && (
                            <InputAdornment position="end">
                                <IconButton size="small" onClick={() => updateParam('model', '')}>
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />

                <FormControl fullWidth sx={{ mb: 2 }} error={getFieldColor('condition') === 'error'}>
                    <InputLabel>Состояние</InputLabel>
                    <Select
                        value={params.condition || ''}
                        label="Состояние"
                        onChange={(e) => updateParam('condition', e.target.value)}
                        onBlur={() => onBlur('condition')}
                        color={getFieldColor('condition') === 'warning' ? 'warning' : undefined}
                    >
                        <MenuItem value="new">Новое</MenuItem>
                        <MenuItem value="used">Б/У</MenuItem>
                    </Select>
                    {getHelperText('condition', '') && (
                        <Typography variant="caption" color={getFieldColor('condition') === 'error' ? 'error' : 'warning'} sx={{ mt: 0.5 }}>
                            {getHelperText('condition', '')}
                        </Typography>
                    )}
                </FormControl>

                <TextField
                    fullWidth
                    label="Цвет"
                    value={params.color || ''}
                    onChange={(e) => updateParam('color', e.target.value)}
                    onBlur={() => onBlur('color')}
                    helperText={missingOptionalFields.includes('color') ? 'Поле не заполнено (необязательно)' : 'Например: Черный, Белый, Серый'}
                    color={missingOptionalFields.includes('color') ? 'warning' : undefined}
                />
            </Box>
        );
    }

    return null;
};