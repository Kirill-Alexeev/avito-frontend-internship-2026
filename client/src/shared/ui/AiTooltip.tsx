import { Popover, Box, Typography, Button, Stack, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SmartToyIcon from '@mui/icons-material/SmartToy';

interface AiTooltipProps {
    open: boolean;
    anchorEl: HTMLElement | null;
    onClose: () => void;
    onApply?: () => void;
    title: string;
    content: string | React.ReactNode;
    showApply?: boolean;
    isError?: boolean;
    loading?: boolean;
}

export const AiTooltip = ({
    open,
    anchorEl,
    onClose,
    onApply,
    title,
    content,
    showApply = true,
    isError = false,
    loading = false,
}: AiTooltipProps) => {
    return (
        <Popover
            open={open}
            anchorEl={anchorEl}
            onClose={onClose}
            anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
            }}
            transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
            }}
            PaperProps={{
                sx: {
                    maxWidth: 320,
                    p: 2,
                    bgcolor: isError ? '#fff3f0' : '#ffffff',
                    border: isError ? '1px solid #ff4d4f' : '1px solid #e0e0e0',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                },
            }}
        >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <SmartToyIcon sx={{ color: isError ? '#ff4d4f' : '#00a650', fontSize: 20 }} />
                    <Typography variant="subtitle2" fontWeight={600}>
                        {title}
                    </Typography>
                </Box>
                <IconButton size="small" onClick={onClose}>
                    <CloseIcon fontSize="small" />
                </IconButton>
            </Box>

            <Typography variant="body2" sx={{ mb: 2, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {content}
            </Typography>

            {showApply && onApply && !isError && (
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                    <Button size="small" variant="outlined" onClick={onClose}>
                        Закрыть
                    </Button>
                    <Button
                        size="small"
                        variant="contained"
                        onClick={() => {
                            onApply();
                            onClose();
                        }}
                        disabled={loading}
                        sx={{ bgcolor: '#00a650', '&:hover': { bgcolor: '#008c42' } }}
                    >
                        Применить
                    </Button>
                </Stack>
            )}

            {isError && (
                <Button size="small" variant="outlined" onClick={onClose} fullWidth>
                    Закрыть
                </Button>
            )}
        </Popover>
    );
};