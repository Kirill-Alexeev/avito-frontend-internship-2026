import { Container, Typography, Box } from '@mui/material'

export const AdsListPage = () => {
    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '60vh',
                    bgcolor: 'primary.light',
                    borderRadius: 2,
                    p: 4,
                }}
            >
                <Typography variant="h4" component="h1" align="center" color="primary.contrastText">
                    Это страница списка объявлений
                </Typography>
            </Box>
        </Container>
    )
}