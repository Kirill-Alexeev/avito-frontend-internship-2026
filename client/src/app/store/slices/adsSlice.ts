import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '@shared/api/client';
import type { AdWithNeedsRevision } from '@entities/ad';

export interface AdsState {
    items: AdWithNeedsRevision[];
    total: number;
    loading: boolean;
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
    total: 0,
    loading: false,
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
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAds.pending, (state) => { state.loading = true; state.error = null; })
            .addCase(fetchAds.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.items;
                state.total = action.payload.total;
            })
            .addCase(fetchAds.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Ошибка загрузки объявлений';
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
} = adsSlice.actions;

export default adsSlice.reducer;