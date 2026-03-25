import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@app/store/hooks';
import { fetchAdById, updateAd } from '@app/store/slices/adsSlice';
import { generateDescription, suggestMarketPrice } from '@shared/lib/ai/aiService';

const STORAGE_KEY = 'ad-edit-draft';

export type FormData = {
    category: 'auto' | 'real_estate' | 'electronics';
    title: string;
    price: number;
    description?: string;
    params: Record<string, any>;
};

const getRequiredParams = (category: string): string[] => {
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

export const useAdEdit = (id: string) => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const { currentAd, detailLoading, saving: isSavingFromStore, error } = useAppSelector((state) => state.ads);

    const [formData, setFormData] = useState<FormData>({
        category: 'electronics',
        title: '',
        price: 0,
        description: '',
        params: {},
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [saveError, setSaveError] = useState<string | null>(null);
    const [isLocalSaving, setIsLocalSaving] = useState(false);
    const [showSuccessNotification, setShowSuccessNotification] = useState(false);

    const [aiLoading, setAiLoading] = useState({ price: false, description: false });
    const [priceTooltip, setPriceTooltip] = useState<{
        open: boolean;
        anchorEl: HTMLElement | null;
        content: string;
        isError: boolean;
        suggestedPrice?: number;
    }>({
        open: false,
        anchorEl: null,
        content: '',
        isError: false,
    });

    const [descTooltip, setDescTooltip] = useState<{
        open: boolean;
        anchorEl: HTMLElement | null;
        content: string;
        isError: boolean;
        suggestedDescription?: string;
    }>({
        open: false,
        anchorEl: null,
        content: '',
        isError: false,
    });

    const isSaving = isSavingFromStore || isLocalSaving;

    const getMissingOptionalFields = (): string[] => {
        const missing: string[] = [];
        const requiredParams = getRequiredParams(formData.category);

        Object.entries(formData.params).forEach(([key, value]) => {
            if (!requiredParams.includes(key) && (!value || value === '' || value === undefined)) {
                missing.push(key);
            }
        });

        if (!formData.description || formData.description.trim() === '') {
            missing.push('description');
        }

        return missing;
    };

    const isFieldRequired = (fieldName: string): boolean => {
        const requiredFields = ['title', 'price', 'category'];
        if (requiredFields.includes(fieldName)) return true;

        const requiredParams = getRequiredParams(formData.category);
        if (requiredParams.includes(fieldName)) return true;

        return false;
    };

    const validateField = (field: string, value: any): string => {
        if (isFieldRequired(field)) {
            if (!value || (typeof value === 'string' && !value.trim())) {
                return 'Это поле обязательно для заполнения';
            }

            if (field === 'title' && value.length < 3) {
                return 'Название должно содержать минимум 3 символа';
            }
            if (field === 'title' && value.length > 100) {
                return 'Название не должно превышать 100 символов';
            }
            if (field === 'price' && (value <= 0 || isNaN(value))) {
                return 'Цена должна быть больше 0';
            }
            if (field === 'price' && value > 100000000) {
                return 'Цена не должна превышать 100 000 000 ₽';
            }
        }

        return '';
    };

    const validateAll = (): boolean => {
        const newErrors: Record<string, string> = {};

        const requiredFields = ['title', 'price', 'category'];
        requiredFields.forEach(field => {
            const error = validateField(field, formData[field as keyof FormData]);
            if (error) newErrors[field] = error;
        });

        const requiredParams = getRequiredParams(formData.category);
        requiredParams.forEach(param => {
            const error = validateField(param, formData.params[param]);
            if (error) newErrors[param] = error;
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const canSave = (): boolean => {
        if (!formData.title?.trim()) return false;
        if (!formData.price || formData.price <= 0) return false;
        if (!formData.category) return false;

        const requiredParams = getRequiredParams(formData.category);
        for (const param of requiredParams) {
            const value = formData.params[param];
            if (!value || (typeof value === 'string' && !value.trim())) {
                return false;
            }
        }

        return true;
    };

    const handleBlur = (field: string) => {
        setTouched(prev => ({ ...prev, [field]: true }));

        let value: any;
        if (field in formData) {
            value = formData[field as keyof FormData];
        } else {
            value = formData.params[field];
        }

        const error = validateField(field, value);
        if (error) {
            setErrors(prev => ({ ...prev, [field]: error }));
        } else {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    useEffect(() => {
        if (id && !currentAd) {
            dispatch(fetchAdById(id));
        }
    }, [id, dispatch, currentAd]);

    useEffect(() => {
        if (currentAd) {
            const savedDraft = localStorage.getItem(`${STORAGE_KEY}-${id}`);
            if (savedDraft) {
                try {
                    const draft = JSON.parse(savedDraft);
                    setFormData({
                        ...draft,
                        price: Math.round(Number(draft.price)),
                    });
                } catch (e) {
                    console.error('Failed to parse draft:', e);
                    setFormData({
                        category: currentAd.category,
                        title: currentAd.title,
                        price: Math.round(Number(currentAd.price)),
                        description: currentAd.description || '',
                        params: currentAd.params || {},
                    });
                }
            } else {
                setFormData({
                    category: currentAd.category,
                    title: currentAd.title,
                    price: Math.round(Number(currentAd.price)),
                    description: currentAd.description || '',
                    params: currentAd.params || {},
                });
            }
        }
    }, [currentAd, id]);

    useEffect(() => {
        if (id && formData.title) {
            localStorage.setItem(`${STORAGE_KEY}-${id}`, JSON.stringify(formData));
        }
    }, [formData, id]);

    useEffect(() => {
        if (error) {
            setSaveError(error);
            const timer = setTimeout(() => setSaveError(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    const updateField = (field: keyof FormData, value: any) => {
        if (field === 'price') {
            const intValue = Math.floor(Number(value));
            const cleanValue = isNaN(intValue) ? 0 : intValue;
            setFormData(prev => ({ ...prev, [field]: cleanValue }));
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }

        setTouched(prev => ({ ...prev, [field]: true }));

        const error = validateField(field as string, value);
        if (error) {
            setErrors(prev => ({ ...prev, [field]: error }));
        } else {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }

        if (saveError) {
            setSaveError(null);
        }
    };

    const updateParam = (key: string, value: any) => {
        setFormData(prev => ({
            ...prev,
            params: { ...prev.params, [key]: value }
        }));

        setTouched(prev => ({ ...prev, [key]: true }));

        const error = validateField(key, value);
        if (error) {
            setErrors(prev => ({ ...prev, [key]: error }));
        } else {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[key];
                return newErrors;
            });
        }

        if (saveError) {
            setSaveError(null);
        }
    };

    const handleSave = async () => {
        if (!validateAll()) {
            const allFields = ['title', 'price', 'category', ...getRequiredParams(formData.category)];
            const touchedFields: Record<string, boolean> = {};
            allFields.forEach(field => { touchedFields[field] = true; });
            setTouched(touchedFields);
            return;
        }

        if (isSaving) return;

        setIsLocalSaving(true);
        setSaveError(null);

        try {
            const updateData = {
                title: formData.title.trim(),
                price: Math.round(Number(formData.price)),
                category: formData.category,
                description: formData.description?.trim() || '',
                params: formData.params,
            };

            await dispatch(updateAd({ id, data: updateData })).unwrap();

            localStorage.removeItem(`${STORAGE_KEY}-${id}`);

            setShowSuccessNotification(true);
            setTimeout(() => setShowSuccessNotification(false), 3000);

            setTimeout(() => {
                navigate(`/ads/${id}`, { replace: true });
            }, 500);

        } catch (err: any) {
            console.error('Ошибка сохранения:', err);
            setSaveError(err.message || err.payload || 'При попытке сохранить изменения произошла ошибка. Попробуйте ещё раз или зайдите позже.');
        } finally {
            setIsLocalSaving(false);
        }
    };

    const handleCancel = () => {
        const hasChanges = JSON.stringify(formData) !== JSON.stringify({
            category: currentAd?.category,
            title: currentAd?.title,
            price: currentAd?.price,
            description: currentAd?.description || '',
            params: currentAd?.params,
        });

        if (hasChanges) {
            const confirm = window.confirm('У вас есть несохраненные изменения. Вы уверены, что хотите выйти?');
            if (!confirm) return;
        }

        localStorage.removeItem(`${STORAGE_KEY}-${id}`);
        navigate(`/ads/${id}`);
    };

    const suggestPrice = async (event: React.MouseEvent<HTMLElement>) => {
        const button = event.currentTarget;
        setAiLoading(prev => ({ ...prev, price: true }));

        try {
            const suggestedPrice = await suggestMarketPrice({
                title: formData.title,
                category: formData.category,
                description: formData.description,
                params: formData.params,
                currentPrice: formData.price,
            });

            const formattedPrice = suggestedPrice.toLocaleString('ru-RU');

            setPriceTooltip({
                open: true,
                anchorEl: button,
                content: `AI предлагает цену: ${formattedPrice} ₽`,
                isError: false,
                suggestedPrice: suggestedPrice,
            });
        } catch (error: any) {
            setPriceTooltip({
                open: true,
                anchorEl: button,
                content: error.message || 'Произошла ошибка при запросе к AI. Попробуйте повторить запрос позже.',
                isError: true,
            });
        } finally {
            setAiLoading(prev => ({ ...prev, price: false }));
        }
    };

    const applySuggestedPrice = () => {
        if (priceTooltip.suggestedPrice) {
            updateField('price', priceTooltip.suggestedPrice);
        }
        setPriceTooltip(prev => ({ ...prev, open: false, anchorEl: null }));
    };

    const closePriceTooltip = () => {
        setPriceTooltip(prev => ({ ...prev, open: false, anchorEl: null }));
    };

    const suggestDescription = async (event: React.MouseEvent<HTMLElement>) => {
        const button = event.currentTarget;
        setAiLoading(prev => ({ ...prev, description: true }));

        try {
            const improvedDescription = await generateDescription({
                title: formData.title,
                category: formData.category,
                currentDescription: formData.description,
                params: formData.params,
                price: formData.price,
            });

            setDescTooltip({
                open: true,
                anchorEl: button,
                content: improvedDescription,
                isError: false,
                suggestedDescription: improvedDescription,
            });
        } catch (error: any) {
            setDescTooltip({
                open: true,
                anchorEl: button,
                content: error.message || 'Произошла ошибка при запросе к AI. Попробуйте повторить запрос позже.',
                isError: true,
            });
        } finally {
            setAiLoading(prev => ({ ...prev, description: false }));
        }
    };

    const applySuggestedDescription = () => {
        if (descTooltip.suggestedDescription) {
            updateField('description', descTooltip.suggestedDescription);
        }
        setDescTooltip(prev => ({ ...prev, open: false, anchorEl: null }));
    };

    const closeDescTooltip = () => {
        setDescTooltip(prev => ({ ...prev, open: false, anchorEl: null }));
    };

    return {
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
        isLoading: detailLoading && !currentAd,
        canSave: canSave(),
        missingOptionalFields: getMissingOptionalFields(),
        priceTooltip,
        descTooltip,
        applySuggestedPrice,
        applySuggestedDescription,
        closePriceTooltip,
        closeDescTooltip,
    };
};