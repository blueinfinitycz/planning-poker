import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from './store';
import { PokerStage, LoginStage } from './components/';

import { Box } from '@mui/material';

function App() {
  const { isLoggedIn, user, roomId } = useSelector((state: RootState) => state.auth);

  const content = React.useMemo(() => {
    if (!isLoggedIn || !user || !roomId) {
      return <LoginStage />;
    }

    const taskName = 'Task 123 - Implement user authentication';

    return <PokerStage taskName={taskName} user={user} roomId={roomId} />;
  }, [isLoggedIn, user, roomId]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#f0f0f0',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        margin: '0 auto',
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1200,
          p: '20px',
          bgcolor: '#f0f0f0',
          border: '1px solid #ccc',
          borderRadius: '5px',
          margin: '0 auto',
        }}
      >
        {content}
      </Box>
    </Box>
  );
}

export default App;
