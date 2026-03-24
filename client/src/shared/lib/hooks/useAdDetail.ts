import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@app/store/hooks';
import { fetchAdById } from '@app/store/slices/adsSlice';

export const useAdDetail = () => {
    const { id } = useParams<{ id: string }>();
    const dispatch = useAppDispatch();

    const { currentAd, detailLoading, error } = useAppSelector((state) => state.ads);

    useEffect(() => {
        if (id) {
            dispatch(fetchAdById(id));
        }
    }, [id, dispatch]);

    const revisionInfo = useMemo(() => {
        if (!currentAd) {
            return { needsRevision: false, missingFields: [] as string[] };
        }

        const missing: string[] = [];

        if (!currentAd.description?.trim()) {
            missing.push('Описание');
        }

        const p = currentAd.params as Record<string, any>;

        if (currentAd.category === 'electronics') {
            if (!p.brand) missing.push('Бренд');
            if (!p.model) missing.push('Модель');
            if (!p.type) missing.push('Тип устройства');
            if (!p.condition) missing.push('Состояние');
            if (!p.color) missing.push('Цвет');
        }
        else if (currentAd.category === 'auto') {
            if (!p.brand) missing.push('Бренд');
            if (!p.model) missing.push('Модель');
            if (!p.yearOfManufacture) missing.push('Год выпуска');
            if (!p.transmission) missing.push('Коробка передач');
            if (!p.mileage) missing.push('Пробег');
            if (!p.enginePower) missing.push('Мощность двигателя');
        }
        else if (currentAd.category === 'real_estate') {
            if (!p.type) missing.push('Тип недвижимости');
            if (!p.address) missing.push('Адрес');
            if (!p.area) missing.push('Площадь');
            if (p.type === 'flat' && !p.floor) missing.push('Этаж');
        }

        return {
            needsRevision: missing.length > 0,
            missingFields: missing,
        };
    }, [currentAd]);

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleString('ru-RU', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return {
        ad: currentAd,
        loading: detailLoading,
        error,
        revisionInfo,
        formatDate,
    };
};