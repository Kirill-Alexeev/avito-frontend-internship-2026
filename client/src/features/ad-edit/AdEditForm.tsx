import {
    TextField,
    Button,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Box,
    Stack,
    Typography,
    Alert,
    CircularProgress,
} from '@mui/material';
import { DynamicParamsFields } from './DynamicParamsFields';
import { LoadingButton } from '@mui/lab';

type FormData = {
    category: 'auto' | 'real_estate' | 'electronics';
    title: string;
    price: number;
    description?: string;
    params: Record<string, any>;
};

type Props = {
    formData: FormData;
    errors: Record<string, string>;
    isSaving: boolean;
    saveError?: string | null;
    aiLoading: { price: boolean; description: boolean };
    updateField: (key: keyof FormData, value: any) => void;
    updateParam: (key: string, value: any) => void;
    handleSave: () => void;
    handleCancel: () => void;
    suggestPrice: () => void;
    suggestDescription: () => void;
};

export const AdEditForm = ({
    formData,
    errors,
    isSaving,
    saveError,
    aiLoading,
    updateField,
    updateParam,
    handleSave,
    handleCancel,
    suggestPrice,
    suggestDescription,
}: Props) => {
    const descriptionLength = (formData.description || '').length;
    const maxDescriptionLength = 2000;

    return (
        <Box>
            {/* Отображение ошибки сохранения */}
            {saveError && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => { }}>
                    {saveError}
                </Alert>
            )}

            {/* Основные поля */}
            <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Категория *</InputLabel>
                <Select
                    value={formData.category}
                    label="Категория *"
                    onChange={(e) => updateField('category', e.target.value as FormData['category'])}
                    error={!!errors.category}
                >
                    <MenuItem value="electronics">Электроника</MenuItem>
                    <MenuItem value="auto">Транспорт</MenuItem>
                    <MenuItem value="real_estate">Недвижимость</MenuItem>
                </Select>
                {errors.category && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                        {errors.category}
                    </Typography>
                )}
            </FormControl>

            <TextField
                fullWidth
                label="Название *"
                value={formData.title}
                onChange={(e) => updateField('title', e.target.value)}
                error={!!errors.title}
                helperText={errors.title || 'Минимум 3 символа, максимум 100'}
                sx={{ mb: 3 }}
            />

            <TextField
                fullWidth
                label="Цена *"
                type="number"
                value={formData.price}
                onChange={(e) => updateField('price', Number(e.target.value))}
                error={!!errors.price}
                helperText={errors.price || 'Введите цену в рублях'}
                sx={{ mb: 3 }}
                InputProps={{
                    endAdornment: (
                        <LoadingButton
                            loading={aiLoading.price}
                            onClick={suggestPrice}
                            size="small"
                            sx={{ minWidth: '120px' }}
                        >
                            Узнать цену
                        </LoadingButton>
                    ),
                }}
            />

            {/* Динамические поля характеристик */}
            {formData.category && (
                <DynamicParamsFields
                    category={formData.category}
                    params={formData.params}
                    updateParam={updateParam}
                />
            )}

            {/* Поле описания с AI-кнопкой и счетчиком символов */}
            <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                        Описание {descriptionLength}/{maxDescriptionLength}
                    </Typography>
                    <LoadingButton
                        loading={aiLoading.description}
                        onClick={suggestDescription}
                        size="small"
                    >
                        Придумать описание
                    </LoadingButton>
                </Box>
                <TextField
                    fullWidth
                    multiline
                    rows={6}
                    placeholder="Опишите товар или услугу..."
                    value={formData.description || ''}
                    onChange={(e) => updateField('description', e.target.value)}
                    error={descriptionLength > maxDescriptionLength}
                    helperText={
                        descriptionLength > maxDescriptionLength
                            ? `Превышен лимит символов (${descriptionLength}/${maxDescriptionLength})`
                            : 'Расскажите подробнее о вашем товаре'
                    }
                />
            </Box>

            {/* Кнопки действий */}
            <Stack direction="row" spacing={2}>
                <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={isSaving || descriptionLength > maxDescriptionLength}
                    startIcon={isSaving ? <CircularProgress size={20} /> : null}
                >
                    {isSaving ? 'Сохранение...' : 'Сохранить'}
                </Button>
                <Button variant="outlined" onClick={handleCancel}>
                    Отменить
                </Button>
            </Stack>
        </Box>
    );
};