// src/app/store/slices/adsSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '@shared/api/client';
import type { AdWithNeedsRevision } from '@entities/ad';

export interface AdsState {
    items: AdWithNeedsRevision[];
    currentAd: AdWithNeedsRevision | null;
    total: number;
    loading: boolean;
    detailLoading: boolean;
    saving: boolean;
    error: string | null;

    searchQuery: string;
    selectedCategories: string[];
    onlyNeedsRevision: boolean;
    sortColumn: 'createdAt' | 'title';
    sortDirection: 'asc' | 'desc';
    layout: 'grid' | 'list';
    page: number;
    limit: number;
}

const initialState: AdsState = {
    items: [],
    currentAd: null,
    total: 0,
    loading: false,
    detailLoading: false,
    saving: false,
    error: null,

    searchQuery: '',
    selectedCategories: [],
    onlyNeedsRevision: false,
    sortColumn: 'createdAt',
    sortDirection: 'desc',
    layout: 'grid',
    page: 1,
    limit: 10,
};

export const fetchAds = createAsyncThunk(
    'ads/fetchAds',
    async (_, { getState }) => {
        const state = getState() as { ads: AdsState };
        const { searchQuery, selectedCategories, onlyNeedsRevision, sortColumn, sortDirection, page, limit } = state.ads;

        const params = new URLSearchParams();
        if (searchQuery) params.append('q', searchQuery);
        if (selectedCategories.length > 0) params.append('categories', selectedCategories.join(','));
        if (onlyNeedsRevision) params.append('needsRevision', 'true');

        params.append('sortColumn', sortColumn);
        params.append('sortDirection', sortDirection);
        params.append('limit', limit.toString());
        params.append('skip', ((page - 1) * limit).toString());

        const response = await apiClient.get(`/items?${params.toString()}`);
        return response.data;
    }
);

export const fetchAdById = createAsyncThunk(
    'ads/fetchAdById',
    async (id: string | number) => {
        const response = await apiClient.get(`/items/${id}`);
        return response.data;
    }
);

export const updateAd = createAsyncThunk(
    'ads/updateAd',
    async ({ id, data }: { id: string; data: any }, { rejectWithValue, dispatch }) => {
        try {
            const updateData = {
                title: data.title,
                price: data.price,
                category: data.category,
                description: data.description || '',
                params: data.params || {},
                updatedAt: new Date().toISOString(),
            };

            const response = await apiClient.put(`/items/${id}`, updateData);

            console.log('Update response:', response.data);

            // Формируем полный объект объявления
            const updatedAd = {
                ...(response.data.data || response.data),
                params: response.data.params || data.params || {},
                updatedAt: response.data.updatedAt || new Date().toISOString(),
            };

            // Обновляем в store
            dispatch(setCurrentAd(updatedAd));

            // Обновляем в списке, если есть
            dispatch(updateAdInList(updatedAd));

            return updatedAd;
        } catch (error: any) {
            console.error('Update error:', error);
            return rejectWithValue(
                error.response?.data?.error ||
                error.response?.data?.message ||
                'Ошибка сохранения объявления'
            );
        }
    }
);

const adsSlice = createSlice({
    name: 'ads',
    initialState,
    reducers: {
        setSearchQuery: (state, action: PayloadAction<string>) => {
            state.searchQuery = action.payload;
            state.page = 1;
        },
        setSelectedCategories: (state, action: PayloadAction<string[]>) => {
            state.selectedCategories = action.payload;
            state.page = 1;
        },
        toggleOnlyNeedsRevision: (state) => {
            state.onlyNeedsRevision = !state.onlyNeedsRevision;
            state.page = 1;
        },
        setSort: (state, action: PayloadAction<{ column: 'createdAt' | 'title'; direction: 'asc' | 'desc' }>) => {
            state.sortColumn = action.payload.column;
            state.sortDirection = action.payload.direction;
            state.page = 1;
        },
        setLayout: (state, action: PayloadAction<'grid' | 'list'>) => {
            state.layout = action.payload;
        },
        setPage: (state, action: PayloadAction<number>) => {
            state.page = action.payload;
        },
        resetFilters: (state) => {
            state.searchQuery = '';
            state.selectedCategories = [];
            state.onlyNeedsRevision = false;
            state.sortColumn = 'createdAt';
            state.sortDirection = 'desc';
            state.page = 1;
        },
        clearCurrentAd: (state) => {
            state.currentAd = null;
        },
        setCurrentAd: (state, action: PayloadAction<AdWithNeedsRevision>) => {
            state.currentAd = {
                ...action.payload,
                params: action.payload.params || {},
            };
        },
        // Добавляем reducer для обновления в списке
        updateAdInList: (state, action: PayloadAction<AdWithNeedsRevision>) => {
            const index = state.items.findIndex(item => item.id === action.payload.id);
            if (index !== -1) {
                state.items[index] = {
                    ...action.payload,
                    params: action.payload.params || {},
                };
            }
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAds.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAds.fulfilled, (state, action) => {
                state.loading = false;
                if (action.payload && Array.isArray(action.payload.items)) {
                    state.items = action.payload.items.map((item: { params: any; }) => ({
                        ...item,
                        params: item.params || {},
                    }));
                    state.total = action.payload.total || 0;
                } else if (Array.isArray(action.payload)) {
                    state.items = action.payload.map(item => ({
                        ...item,
                        params: item.params || {},
                    }));
                    state.total = action.payload.length;
                } else {
                    console.error('Unexpected fetchAds response structure:', action.payload);
                    state.items = [];
                    state.total = 0;
                }
            })
            .addCase(fetchAds.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Ошибка загрузки объявлений';
            })
            .addCase(fetchAdById.pending, (state) => {
                state.detailLoading = true;
                state.error = null;
            })
            .addCase(fetchAdById.fulfilled, (state, action) => {
                state.detailLoading = false;
                state.currentAd = {
                    ...action.payload,
                    params: action.payload.params || {},
                };
            })
            .addCase(fetchAdById.rejected, (state, action) => {
                state.detailLoading = false;
                state.error = action.error.message || 'Объявление не найдено';
            })
            .addCase(updateAd.pending, (state) => {
                state.saving = true;
                state.error = null;
            })
            .addCase(updateAd.fulfilled, (state, action) => {
                state.saving = false;
                state.currentAd = {
                    ...action.payload,
                    params: action.payload.params || {},
                };
                const index = state.items.findIndex(item => item.id === action.payload.id);
                if (index !== -1) {
                    state.items[index] = {
                        ...action.payload,
                        params: action.payload.params || {},
                    };
                }
            })
            .addCase(updateAd.rejected, (state, action) => {
                state.saving = false;
                state.error = action.payload as string;
            });
    },
});

export const {
    setSearchQuery,
    setSelectedCategories,
    toggleOnlyNeedsRevision,
    setSort,
    setLayout,
    setPage,
    resetFilters,
    clearCurrentAd,
    setCurrentAd,
    updateAdInList, // Экспортируем новый reducer
} = adsSlice.actions;

export default adsSlice.reducer;