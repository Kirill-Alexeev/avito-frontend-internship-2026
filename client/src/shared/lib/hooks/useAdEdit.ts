// src/features/ad-edit/model/useAdEdit.ts
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@app/store/hooks';
import { fetchAdById, updateAd } from '@app/store/slices/adsSlice';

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

    // Используем состояние сохранения из store или локальное
    const isSaving = isSavingFromStore || isLocalSaving;

    // Загрузка объявления
    useEffect(() => {
        if (id && !currentAd) {
            dispatch(fetchAdById(id));
        }
    }, [id, dispatch, currentAd]);

    // Заполнение формы при загрузке объявления + восстановление черновика
    useEffect(() => {
        if (currentAd) {
            const savedDraft = localStorage.getItem(`${STORAGE_KEY}-${id}`);
            if (savedDraft) {
                try {
                    const draft = JSON.parse(savedDraft);
                    setFormData(draft);
                } catch (e) {
                    console.error('Failed to parse draft:', e);
                    setFormData({
                        category: currentAd.category,
                        title: currentAd.title,
                        price: currentAd.price,
                        description: currentAd.description || '',
                        params: { ...currentAd.params },
                    });
                }
            } else {
                setFormData({
                    category: currentAd.category,
                    title: currentAd.title,
                    price: currentAd.price,
                    description: currentAd.description || '',
                    params: { ...currentAd.params },
                });
            }
        }
    }, [currentAd, id]);

    // Сохранение черновика при изменении формы
    useEffect(() => {
        if (id && formData.title) {
            localStorage.setItem(`${STORAGE_KEY}-${id}`, JSON.stringify(formData));
        }
    }, [formData, id]);

    // Отслеживаем ошибки из store
    useEffect(() => {
        if (error) {
            setSaveError(error);
            // Очищаем ошибку через 5 секунд
            const timer = setTimeout(() => setSaveError(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    const updateField = (field: keyof FormData, value: any) => {
        // Для поля price обрабатываем особо
        if (field === 'price') {
            // Преобразуем в целое число, удаляя все дробные части
            const intValue = Math.floor(Number(value));
            // Проверяем, что это число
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

    // Валидация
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

    // Сохранение
    const handleSave = async () => {
        // Проверяем валидацию
        if (!validate()) {
            return;
        }

        // Проверяем, не идет ли уже сохранение
        if (isSaving) {
            return;
        }

        setIsLocalSaving(true);
        setSaveError(null);

        try {
            // Подготавливаем данные для отправки
            const updateData = {
                title: formData.title.trim(),
                price: Number(formData.price),
                category: formData.category,
                description: formData.description?.trim() || '',
                params: formData.params,
            };

            // Отправляем запрос на обновление
            const result = await dispatch(updateAd({ id, data: updateData })).unwrap();

            console.log('Update successful:', result);

            // Удаляем черновик
            localStorage.removeItem(`${STORAGE_KEY}-${id}`);

            // Показываем уведомление об успехе (можно добавить toast)
            // dispatch(showNotification({ message: 'Объявление успешно сохранено', type: 'success' }));

            // Переходим на страницу объявления
            navigate(`/ads/${id}`, { replace: true });

        } catch (err: any) {
            console.error('Ошибка сохранения:', err);
            setSaveError(err.message || 'Не удалось сохранить объявление. Попробуйте позже.');

            // Показываем ошибку пользователю
            // dispatch(showNotification({ message: saveError, type: 'error' }));
        } finally {
            setIsLocalSaving(false);
        }
    };

    const handleCancel = () => {
        // Спрашиваем подтверждение, если есть несохраненные изменения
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

        // Удаляем черновик
        localStorage.removeItem(`${STORAGE_KEY}-${id}`);

        // Возвращаемся на страницу объявления
        navigate(`/ads/${id}`);
    };

    // AI: Узнать рыночную цену (заглушка)
    const suggestPrice = async () => {
        // Реализация AI запроса
    };

    // AI: Улучшить описание (заглушка)
    const suggestDescription = async () => {
        // Реализация AI запроса
    };

    return {
        formData,
        errors,
        isSaving,
        saveError,
        aiLoading: { price: false, description: false },
        updateField,
        updateParam,
        handleSave,
        handleCancel,
        suggestPrice,
        suggestDescription,
        isLoading: detailLoading && !currentAd,
    };
};