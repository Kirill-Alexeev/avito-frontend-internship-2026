import { Container, Typography, Box } from '@mui/material'

export const AdDetailPage = () => {
    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '60vh',
                    bgcolor: 'secondary.light',
                    borderRadius: 2,
                    p: 4,
                }}
            >
                <Typography variant="h4" component="h1" align="center" color="secondary.contrastText">
                    Это страница объявления
                </Typography>
            </Box>
        </Container>
    )
}