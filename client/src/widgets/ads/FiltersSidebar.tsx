import { useState } from 'react';
import {
    Box,
    Typography,
    Divider,
    FormControlLabel,
    Checkbox,
    Switch,
    Collapse,
    IconButton,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { Button } from '@shared/ui/Button';
import { useAppDispatch, useAppSelector } from '@app/store/hooks';
import {
    setSelectedCategories,
    toggleOnlyNeedsRevision,
    resetFilters,
} from '@app/store/slices/adsSlice';
import { CATEGORIES } from '@shared/config/constants';

export const FiltersSidebar = () => {
    const dispatch = useAppDispatch();
    const { selectedCategories, onlyNeedsRevision } = useAppSelector((state) => state.ads);

    const [categoryOpen, setCategoryOpen] = useState(true);

    const handleCategoryChange = (category: string) => {
        const newSelected = selectedCategories.includes(category)
            ? selectedCategories.filter((c) => c !== category)
            : [...selectedCategories, category];
        dispatch(setSelectedCategories(newSelected));
    };

    return (
        <Box sx={{ bgcolor: 'white', borderRadius: '12px', p: 3, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <Typography variant="h6" fontWeight={600} mb={3}>
                Фильтры
            </Typography>

            <Box>
                <Box display="flex" alignItems="center" justifyContent="space-between" onClick={() => setCategoryOpen(!categoryOpen)} sx={{ cursor: 'pointer' }}>
                    <Typography variant="subtitle1" fontWeight={500}>Категория</Typography>
                    <IconButton size="small">
                        {categoryOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    </IconButton>
                </Box>

                <Collapse in={categoryOpen}>
                    <Box mt={1}>
                        {CATEGORIES.map((cat) => (
                            <FormControlLabel
                                key={cat.value}
                                control={
                                    <Checkbox
                                        checked={selectedCategories.includes(cat.value)}
                                        onChange={() => handleCategoryChange(cat.value)}
                                        size="small"
                                    />
                                }
                                label={cat.label}
                                sx={{ display: 'block', mb: 0.5 }}
                            />
                        ))}
                    </Box>
                </Collapse>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Box display="flex" alignItems="center" justifyContent="space-between">
                <Typography variant="body1">Только требующие доработок</Typography>
                <Switch
                    checked={onlyNeedsRevision}
                    onChange={() => dispatch(toggleOnlyNeedsRevision())}
                    color="primary"
                />
            </Box>

            <Divider sx={{ my: 3 }} />

            <Button fullWidth onClick={() => dispatch(resetFilters())} variant="outlined" color="inherit">
                Сбросить фильтры
            </Button>
        </Box>
    );
};