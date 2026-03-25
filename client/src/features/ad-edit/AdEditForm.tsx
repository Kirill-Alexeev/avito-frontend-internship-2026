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
    Snackbar,
    InputAdornment,
    IconButton,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import CloseIcon from '@mui/icons-material/Close';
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
    touched: Record<string, boolean>;
    isSaving: boolean;
    saveError?: string | null;
    showSuccessNotification: boolean;
    aiLoading: { price: boolean; description: boolean };
    updateField: (key: keyof FormData, value: any) => void;
    updateParam: (key: string, value: any) => void;
    handleBlur: (field: string) => void;
    handleSave: () => void;
    handleCancel: () => void;
    suggestPrice: (event: React.MouseEvent<HTMLElement>) => void;
    suggestDescription: (event: React.MouseEvent<HTMLElement>) => void;
    canSave: boolean;
    missingOptionalFields: string[];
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
    touched,
    isSaving,
    saveError,
    showSuccessNotification,
    aiLoading,
    updateField,
    updateParam,
    handleBlur,
    handleSave,
    handleCancel,
    suggestPrice,
    suggestDescription,
    canSave,
    missingOptionalFields,
    priceTooltip,
    descTooltip,
    applySuggestedPrice,
    applySuggestedDescription,
    closePriceTooltip,
    closeDescTooltip,
}: Props) => {
    const descriptionLength = (formData.description || '').length;
    const maxDescriptionLength = 2000;

    const isFieldRequired = (fieldName: string): boolean => {
        const requiredFields = ['title', 'price', 'category'];
        if (requiredFields.includes(fieldName)) return true;
        
        const requiredParams = {
            auto: ['brand', 'model', 'yearOfManufacture'],
            real_estate: ['type', 'address', 'area'],
            electronics: ['brand', 'model', 'condition'],
        };
        
        const required = requiredParams[formData.category as keyof typeof requiredParams] || [];
        return required.includes(fieldName);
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

    return (
        <Box>
            <Snackbar
                open={!!saveError}
                autoHideDuration={6000}
                onClose={() => {}}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert severity="error" sx={{ width: '100%' }}>
                    {saveError}
                </Alert>
            </Snackbar>

            <Snackbar
                open={showSuccessNotification}
                autoHideDuration={3000}
                onClose={() => {}}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert severity="success" sx={{ width: '100%' }}>
                    Изменения сохранены
                </Alert>
            </Snackbar>

            {missingOptionalFields.length > 0 && (
                <Alert severity="warning" sx={{ mb: 3 }}>
                    <Typography variant="body2">
                        Некоторые необязательные поля не заполнены. Вы можете сохранить объявление в таком виде.
                    </Typography>
                </Alert>
            )}

            <FormControl fullWidth sx={{ mb: 3 }} error={!!errors.category && touched.category}>
                <InputLabel>
                    Категория <span style={{ color: '#d32f2f' }}>*</span>
                </InputLabel>
                <Select
                    value={formData.category}
                    label="Категория *"
                    onChange={(e) => updateField('category', e.target.value as FormData['category'])}
                    onBlur={() => handleBlur('category')}
                >
                    <MenuItem value="electronics">Электроника</MenuItem>
                    <MenuItem value="auto">Транспорт</MenuItem>
                    <MenuItem value="real_estate">Недвижимость</MenuItem>
                </Select>
                {errors.category && touched.category && (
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
                onBlur={() => handleBlur('title')}
                error={!!errors.title && touched.title}
                color={getFieldColor('title')}
                helperText={getHelperText('title', 'Минимум 3 символа, максимум 100')}
                sx={{ mb: 3 }}
                InputProps={{
                    endAdornment: formData.title && (
                        <InputAdornment position="end">
                            <IconButton size="small" onClick={() => updateField('title', '')}>
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        </InputAdornment>
                    ),
                }}
            />

            <TextField
                fullWidth
                label="Цена *"
                type="number"
                value={formData.price}
                onChange={(e) => updateField('price', Number(e.target.value))}
                onBlur={() => handleBlur('price')}
                error={!!errors.price && touched.price}
                color={getFieldColor('price')}
                helperText={getHelperText('price', 'Введите цену в рублях')}
                sx={{ mb: 3 }}
                InputProps={{
                    endAdornment: (
                        <>
                            {formData.price > 0 && (
                                <InputAdornment position="end">
                                    <IconButton size="small" onClick={() => updateField('price', 0)}>
                                        <CloseIcon fontSize="small" />
                                    </IconButton>
                                </InputAdornment>
                            )}
                            <LoadingButton
                                loading={aiLoading.price}
                                onClick={suggestPrice}
                                size="small"
                                sx={{ minWidth: '120px', ml: 1 }}
                            >
                                Узнать цену
                            </LoadingButton>
                        </>
                    ),
                }}
            />

            {formData.category && (
                <DynamicParamsFields
                    category={formData.category}
                    params={formData.params}
                    updateParam={updateParam}
                    errors={errors}
                    touched={touched}
                    onBlur={handleBlur}
                    missingOptionalFields={missingOptionalFields}
                />
            )}

            <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                        Описание {descriptionLength}/{maxDescriptionLength}
                        {missingOptionalFields.includes('description') && (
                            <span style={{ color: '#ed6c02', marginLeft: 8 }}>(Не заполнено)</span>
                        )}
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
                    onBlur={() => handleBlur('description')}
                    error={descriptionLength > maxDescriptionLength}
                    color={!formData.description && missingOptionalFields.includes('description') ? 'warning' : undefined}
                    helperText={
                        descriptionLength > maxDescriptionLength
                            ? `Превышен лимит символов (${descriptionLength}/${maxDescriptionLength})`
                            : !formData.description && missingOptionalFields.includes('description')
                            ? 'Поле не заполнено (необязательно)'
                            : 'Расскажите подробнее о вашем товаре'
                    }
                />
            </Box>

            <Stack direction="row" spacing={2}>
                <LoadingButton
                    variant="contained"
                    onClick={handleSave}
                    loading={isSaving}
                    disabled={!canSave}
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