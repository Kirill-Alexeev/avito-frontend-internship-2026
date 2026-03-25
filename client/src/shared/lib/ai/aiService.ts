export interface GenerateDescriptionParams {
    title: string;
    category: string;
    currentDescription?: string;
    params: Record<string, any>;
    price: number;
}

export interface SuggestPriceParams {
    title: string;
    category: string;
    description?: string;
    params: Record<string, any>;
    currentPrice?: number;
}

const OLLAMA_BASE_URL = import.meta.env.VITE_OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_API_URL = `${OLLAMA_BASE_URL}/api/generate`;
const MODEL = import.meta.env.VITE_AI_MODEL || 'llama3';

const callOllama = async (prompt: string): Promise<string> => {
    try {
        const checkResponse = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
        if (!checkResponse.ok) {
            throw new Error(`Ollama сервер недоступен. Статус: ${checkResponse.status}`);
        }

        const response = await fetch(OLLAMA_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: MODEL,
                prompt: prompt,
                stream: false,
                options: {
                    temperature: 0.7,
                    num_predict: 500,
                },
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Ollama API error response:', errorText);
            throw new Error(`Ollama API error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        return data.response;
    } catch (error) {
        console.error('Ollama call failed:', error);
        throw new Error('Не удалось подключиться к AI. Проверьте, запущен ли Ollama (ollama serve)');
    }
};

const formatParamsForPrompt = (params: Record<string, any>): string => {
    const paramStrings: string[] = [];

    for (const [key, value] of Object.entries(params)) {
        if (value && value !== '') {
            const label = getParamLabel(key);
            paramStrings.push(`${label}: ${value}`);
        }
    }

    return paramStrings.length > 0 ? paramStrings.join(', ') : 'не указаны';
};

const getParamLabel = (key: string): string => {
    const labels: Record<string, string> = {
        brand: 'Бренд',
        model: 'Модель',
        yearOfManufacture: 'Год выпуска',
        transmission: 'Коробка передач',
        mileage: 'Пробег',
        enginePower: 'Мощность',
        type: 'Тип',
        address: 'Адрес',
        area: 'Площадь',
        floor: 'Этаж',
        condition: 'Состояние',
        color: 'Цвет',
    };
    return labels[key] || key;
};

export const generateDescription = async (params: GenerateDescriptionParams): Promise<string> => {
    const { title, category, currentDescription, params: itemParams, price } = params;

    const formattedParams = formatParamsForPrompt(itemParams);
    const categoryName = getCategoryName(category);

    const prompt = `Ты - профессиональный копирайтер на Avito. Напиши привлекательное, детальное и продающее описание для объявления.

Категория: ${categoryName}
Название: ${title}
Цена: ${price} ₽
Характеристики: ${formattedParams}
${currentDescription ? `Текущее описание: ${currentDescription}` : ''}

Требования к описанию:
1. Будь детальным и информативным
2. Используй привлекательный, но профессиональный тон
3. Выдели ключевые преимущества товара
4. Не используй маркетинговые клише ("уникальный", "эксклюзивный" и т.д.)
5. Описание должно быть от 3 до 5 предложений
6. Не используй Markdown или спецсимволы

Напиши только описание, без лишних комментариев и пояснений.
Отвечай на русском языке`;

    try {
        const response = await callOllama(prompt);
        // Очищаем ответ от возможных кавычек и лишних пробелов
        return response.trim().replace(/^["']|["']$/g, '');
    } catch (error) {
        console.error('Description generation failed:', error);
        throw error;
    }
};

export const suggestMarketPrice = async (params: SuggestPriceParams): Promise<number> => {
    const { title, category, description, params: itemParams, currentPrice } = params;

    const formattedParams = formatParamsForPrompt(itemParams);
    const categoryName = getCategoryName(category);

    const prompt = `Ты - эксперт по оценке товаров на вторичном рынке. Определи рыночную цену для товара.

Категория: ${categoryName}
Название: ${title}
${description ? `Описание: ${description}` : ''}
Характеристики: ${formattedParams}
${currentPrice ? `Текущая цена: ${currentPrice} ₽` : ''}

Проанализируй рынок и верни ТОЛЬКО число (цену в рублях) без лишнего текста, комментариев и форматирования.
Цена должна быть реалистичной для вторичного рынка в России.

Например:
- Если товар в отличном состоянии: верни адекватную рыночную цену
- Если товар требует ремонта: верни цену ниже рыночной
- Учти все характеристики

Ответь только числом.`;

    try {
        const response = await callOllama(prompt);
        // Извлекаем число из ответа
        const match = response.match(/\d+/);
        if (match) {
            const price = parseInt(match[0], 10);
            if (!isNaN(price) && price > 0) {
                return price;
            }
        }
        throw new Error('Не удалось получить корректную цену от AI');
    } catch (error) {
        console.error('Price suggestion failed:', error);
        throw error;
    }
};

const getCategoryName = (category: string): string => {
    const names: Record<string, string> = {
        auto: 'Транспорт',
        real_estate: 'Недвижимость',
        electronics: 'Электроника',
    };
    return names[category] || category;
};