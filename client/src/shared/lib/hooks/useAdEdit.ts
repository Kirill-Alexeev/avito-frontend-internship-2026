import { useState, useEffect, useRef } from 'react';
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
    const [saveError, setSaveError] = useState<string | null>(null);
    const [isLocalSaving, setIsLocalSaving] = useState(false);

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

    const priceButtonRef = useRef<HTMLButtonElement>(null);
    const descButtonRef = useRef<HTMLButtonElement>(null);

    const isSaving = isSavingFromStore || isLocalSaving;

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

        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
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
        if (saveError) {
            setSaveError(null);
        }
    };

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.title.trim()) {
            newErrors.title = 'Название обязательно';
        } else if (formData.title.length < 3) {
            newErrors.title = 'Название должно содержать минимум 3 символа';
        } else if (formData.title.length > 100) {
            newErrors.title = 'Название не должно превышать 100 символов';
        }

        if (!formData.price || formData.price <= 0) {
            newErrors.price = 'Цена должна быть больше 0';
        } else if (formData.price > 100000000) {
            newErrors.price = 'Цена не должна превышать 100 000 000 ₽';
        }

        if (!formData.category) {
            newErrors.category = 'Категория обязательна';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validate()) return;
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

            setTimeout(() => {
                navigate(`/ads/${id}`, { replace: true });
            }, 100);

        } catch (err: any) {
            console.error('Ошибка сохранения:', err);
            setSaveError(err.message || err.payload || 'Не удалось сохранить объявление. Попробуйте позже.');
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
        isSaving,
        saveError,
        aiLoading,
        updateField,
        updateParam,
        handleSave,
        handleCancel,
        suggestPrice,
        suggestDescription,
        isLoading: detailLoading && !currentAd,
        priceTooltip,
        descTooltip,
        applySuggestedPrice,
        applySuggestedDescription,
        closePriceTooltip,
        closeDescTooltip,
        priceButtonRef,
        descButtonRef,
    };
};