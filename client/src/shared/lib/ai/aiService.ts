// src/shared/lib/ai/aiService.ts
import { apiClient } from '@shared/api/client';

type GenerateDescriptionParams = {
    title: string;
    category: string;
    currentDescription?: string;
    params: Record<string, any>;
    price: number;
};

type SuggestPriceParams = {
    title: string;
    category: string;
    description?: string;
    params: Record<string, any>;
};

export const generateDescription = async (params: GenerateDescriptionParams): Promise<string> => {
    try {
        const response = await apiClient.post('/ai/generate-description', params);
        return response.data.description;
    } catch (error) {
        console.error('AI description generation failed:', error);
        throw new Error('Failed to generate description');
    }
};

export const suggestMarketPrice = async (params: SuggestPriceParams): Promise<number> => {
    try {
        const response = await apiClient.post('/ai/suggest-price', params);
        return response.data.price;
    } catch (error) {
        console.error('AI price suggestion failed:', error);
        throw new Error('Failed to suggest price');
    }
};