// src/pages/ads-list/AdsListPage.tsx
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@app/store/hooks';
import {
    fetchAds,
    setPage,
    setLayout,
    setSort,
    setSearchQuery
} from '@app/store/slices/adsSlice';

import { AdCard } from '@widgets/ads/AdCard';
import { FiltersSidebar } from '@widgets/ads/FiltersSidebar';

import {
    Box,
    Typography,
    Grid,
    Pagination,
    TextField,
    InputAdornment,
    ToggleButtonGroup,
    ToggleButton,
    FormControl,
    Select,
    MenuItem,
    CircularProgress,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import ViewListIcon from '@mui/icons-material/ViewList';

export const AdsListPage = () => {
    const dispatch = useAppDispatch();
    const {
        items,
        total,
        loading,
        error,
        page,
        limit,
        layout,
        searchQuery,
        selectedCategories,
        onlyNeedsRevision,
        sortColumn,
        sortDirection,
    } = useAppSelector((state) => state.ads);

    useEffect(() => {
        dispatch(fetchAds());
    }, [
        dispatch,
        searchQuery,
        selectedCategories,
        onlyNeedsRevision,
        sortColumn,
        sortDirection,
        page,
    ]);

    const totalPages = Math.ceil(total / limit);

    const handleSortChange = (e: any) => {
        const val = e.target.value;
        if (val === 'newest') dispatch(setSort({ column: 'createdAt', direction: 'desc' }));
        if (val === 'oldest') dispatch(setSort({ column: 'createdAt', direction: 'asc' }));
        if (val === 'title-asc') dispatch(setSort({ column: 'title', direction: 'asc' }));
        if (val === 'title-desc') dispatch(setSort({ column: 'title', direction: 'desc' }));
    };

    return (
        <Box sx={{ bgcolor: '#f8f9fa', minHeight: '100vh', pb: 8 }}>
            <Box sx={{ maxWidth: 1480, mx: 'auto', px: 3, pt: 4 }}>
                <Box mb={1}>
                    <Typography variant="h4" fontWeight={600} color="#1f1f1f">
                        Мои объявления
                    </Typography>
                    <Typography variant="body1" color="#666">
                        {total} объявлений
                    </Typography>
                </Box>

                <Box
                    sx={{
                        bgcolor: 'white',
                        borderRadius: '12px',
                        p: 2,
                        mb: 4,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                    }}
                >
                    <TextField
                        fullWidth
                        placeholder="Найти объявление..."
                        value={searchQuery}
                        onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon sx={{ color: '#999' }} />
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                bgcolor: '#f8f9fa',
                                borderRadius: '8px',
                            },
                        }}
                    />

                    <ToggleButtonGroup
                        value={layout}
                        exclusive
                        onChange={(_, newLayout) => newLayout && dispatch(setLayout(newLayout))}
                        sx={{ bgcolor: '#f8f9fa', borderRadius: '8px', p: '2px' }}
                    >
                        <ToggleButton value="grid" sx={{ border: 'none', borderRadius: '6px' }}>
                            <ViewModuleIcon />
                        </ToggleButton>
                        <ToggleButton value="list" sx={{ border: 'none', borderRadius: '6px' }}>
                            <ViewListIcon />
                        </ToggleButton>
                    </ToggleButtonGroup>

                    <FormControl sx={{ minWidth: 260 }} size="small">
                        <Select
                            value={
                                sortColumn === 'createdAt' && sortDirection === 'desc'
                                    ? 'newest'
                                    : sortColumn === 'createdAt' && sortDirection === 'asc'
                                        ? 'oldest'
                                        : sortColumn === 'title' && sortDirection === 'asc'
                                            ? 'title-asc'
                                            : 'title-desc'
                            }
                            onChange={handleSortChange}
                            sx={{ bgcolor: 'white', borderRadius: '8px' }}
                        >
                            <MenuItem value="newest">По новизне (сначала новые)</MenuItem>
                            <MenuItem value="oldest">По новизне (сначала старые)</MenuItem>
                            <MenuItem value="title-asc">По названию (А → Я)</MenuItem>
                            <MenuItem value="title-desc">По названию (Я → А)</MenuItem>
                        </Select>
                    </FormControl>
                </Box>

                <Box display="flex" gap={4}>
                    <Box sx={{ width: 280, flexShrink: 0 }}>
                        <FiltersSidebar />
                    </Box>

                    <Box flexGrow={1}>
                        {loading ? (
                            <Box display="flex" justifyContent="center" py={12}>
                                <CircularProgress />
                            </Box>
                        ) : error ? (
                            <Typography color="error" align="center" py={8}>
                                Ошибка: {error}
                            </Typography>
                        ) : items.length === 0 ? (
                            <Typography align="center" py={10} color="#666">
                                Объявлений не найдено
                            </Typography>
                        ) : (
                            <>
                                <Grid container spacing={3}>
                                    {items.map((ad) => (
                                        <Grid
                                            key={ad.id}
                                            size={{
                                                xs: 12,
                                                sm: 6,
                                                md: layout === 'grid' ? 4 : 12,
                                                lg: layout === 'grid' ? 2.4 : 12,
                                            }}
                                        >
                                            <AdCard ad={ad} variant={layout} />
                                        </Grid>
                                    ))}
                                </Grid>

                                {totalPages > 1 && (
                                    <Box display="flex" justifyContent="center" mt={7}>
                                        <Pagination
                                            count={totalPages}
                                            page={page}
                                            onChange={(_, v) => dispatch(setPage(v))}
                                            color="primary"
                                            size="large"
                                            shape="rounded"
                                        />
                                    </Box>
                                )}
                            </>
                        )}
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};