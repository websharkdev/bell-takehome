import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

const API_BASE_URL = 'http://localhost:3000/api';

function App() {
  const { data: storeName, status, error} = useQuery({ queryKey: ['get-store-name'], queryFn: () => fetch(`${API_BASE_URL}/store-name`).then((res) => res.json()) })

  const getStoreName = useMemo(() => {
    if (status === 'pending') return 'Loading...';
    if (status === 'error') return `Error: ${error.message}`;
    return storeName.name; 
  }, [status])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="h1">
            {getStoreName}
          </Typography>
        </Toolbar>
      </AppBar>

      <Container component="main" sx={{ flex: 1, py: 4 }}>
        <Typography variant="body1" color="text.secondary">
          Product Library will go here
        </Typography>
      </Container>
    </Box>
  );
}

export default App;
