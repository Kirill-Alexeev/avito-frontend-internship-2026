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
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { DynamicParamsFields } from './DynamicParamsFields';
import { AiTooltip } from '@shared/ui/AiTooltip';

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
    suggestPrice: (event: React.MouseEvent<HTMLElement>) => void;
    suggestDescription: (event: React.MouseEvent<HTMLElement>) => void;
    priceTooltip: {
        open: boolean;
        anchorEl: HTMLElement | null;
        content: string;
        isError: boolean;
    };
    descTooltip: {
        open: boolean;
        anchorEl: HTMLElement | null;
        content: string;
        isError: boolean;
    };
    applySuggestedPrice: () => void;
    applySuggestedDescription: () => void;
    closePriceTooltip: () => void;
    closeDescTooltip: () => void;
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
    priceTooltip,
    descTooltip,
    applySuggestedPrice,
    applySuggestedDescription,
    closePriceTooltip,
    closeDescTooltip,
}: Props) => {
    const descriptionLength = (formData.description || '').length;
    const maxDescriptionLength = 2000;

    return (
        <Box>
            {saveError && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => { }}>
                    {saveError}
                </Alert>
            )}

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

            {formData.category && (
                <DynamicParamsFields
                    category={formData.category}
                    params={formData.params}
                    updateParam={updateParam}
                />
            )}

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

            <Stack direction="row" spacing={2}>
                <LoadingButton
                    variant="contained"
                    onClick={handleSave}
                    loading={isSaving}
                    disabled={descriptionLength > maxDescriptionLength}
                >
                    Сохранить
                </LoadingButton>
                <Button variant="outlined" onClick={handleCancel}>
                    Отменить
                </Button>
            </Stack>

            <AiTooltip
                open={priceTooltip.open}
                anchorEl={priceTooltip.anchorEl}
                onClose={closePriceTooltip}
                onApply={applySuggestedPrice}
                title="Рыночная цена"
                content={priceTooltip.content}
                showApply={!priceTooltip.isError}
                isError={priceTooltip.isError}
            />

            <AiTooltip
                open={descTooltip.open}
                anchorEl={descTooltip.anchorEl}
                onClose={closeDescTooltip}
                onApply={applySuggestedDescription}
                title="Улучшенное описание"
                content={descTooltip.content}
                showApply={!descTooltip.isError}
                isError={descTooltip.isError}
            />
        </Box>
    );
};