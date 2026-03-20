import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Paper,
  Avatar,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  FormHelperText,
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { login } from '../../store/slices/authSlice';
import { saveSession } from '../../utils/session';
import { ROLE, type Role } from '../../interfaces/interfaces';

interface ILoginForm {
  name: string;
  role: string;
  roomId: string;
}

const schema = yup.object().shape({
  name: yup.string().required('Name is required').min(2, 'Minimum 2 characters'),
  role: yup.string().required('Role is required'),
  roomId: yup.string().required('Room ID is required').min(1, 'Room ID is required'),
});

const ROLES = [
  { value: ROLE.SCRUM_MASTER, label: '👑 Scrum Master (moderator, no voting)' },
  { value: ROLE.FRONTEND_DEVELOPER, label: '💻 Frontend Developer' },
  { value: ROLE.BACKEND_DEVELOPER, label: '⚙️ Backend Developer' },
  { value: ROLE.QA_ENGINEER, label: '🧪 QA Engineer' },
  { value: ROLE.TESTER, label: '🔍 Tester' },
  { value: ROLE.DESIGNER, label: '🎨 Designer' },
  { value: ROLE.PRODUCT_OWNER, label: '📋 Product Owner' },
  { value: ROLE.STAKEHOLDER, label: '🏢 Stakeholder' },
];

const LoginStage = () => {
  const dispatch = useDispatch();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ILoginForm>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      role: ROLE.FRONTEND_DEVELOPER,
      roomId: 'room-1',
    },
  });

  const onSubmit = (data: ILoginForm) => {
    const userId = Math.floor(Math.random() * 100000);

    const user = {
      id: userId,
      name: data.name,
      role: data.role as Role,
    };

    // Ulož session do sessionStorage (unikátní per tab)
    saveSession(user, data.roomId);

    // Dispatch login do Reduxu s user daty
    dispatch(login({ user, roomId: data.roomId }));
  };

  return (
    // <Container maxWidth="sm">
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 8,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 5,
          borderRadius: '24px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
          border: '1px solid #DFE1E6',
          width: '100%',
          maxWidth: 450,
        }}
      >
        {/* LOGO */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
          <Avatar
            sx={{
              width: 72,
              height: 72,
              bgcolor: '#0052CC',
              fontSize: '2rem',
              mb: 2,
              boxShadow: '0 8px 24px rgba(0,82,204,0.3)',
            }}
          >
            🃏
          </Avatar>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 900,
              color: '#172B4D',
              textAlign: 'center',
            }}
          >
            Planning Poker
          </Typography>
          <Typography
            sx={{
              color: '#6B778C',
              fontSize: '0.9rem',
              mt: 0.5,
              textAlign: 'center',
            }}
          >
            Join a room and start estimating
          </Typography>
        </Box>

        {/* FORMULÁŘ */}
        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}
        >
          {/* JMÉNO */}
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Your Name"
                placeholder="e.g. John Doe"
                fullWidth
                error={!!errors.name}
                helperText={errors.name?.message}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                  },
                }}
              />
            )}
          />

          {/* ROLE */}
          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.role}>
                <InputLabel>Your Role</InputLabel>
                <Select
                  {...field}
                  label="Your Role"
                  sx={{
                    borderRadius: '12px',
                  }}
                >
                  {ROLES.map((role) => (
                    <MenuItem key={role.value} value={role.value}>
                      {role.label}
                    </MenuItem>
                  ))}
                </Select>
                {errors.role && <FormHelperText>{errors.role.message}</FormHelperText>}
              </FormControl>
            )}
          />

          {/* ROOM ID */}
          <Controller
            name="roomId"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Room ID"
                placeholder="e.g. room-1"
                fullWidth
                error={!!errors.roomId}
                helperText={errors.roomId?.message || 'Everyone in the same room will see each other'}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                  },
                }}
              />
            )}
          />

          {/* SUBMIT */}
          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            sx={{
              mt: 1,
              py: 1.5,
              borderRadius: '12px',
              fontWeight: 800,
              fontSize: '1rem',
              textTransform: 'none',
              bgcolor: '#0052CC',
              boxShadow: '0 4px 16px rgba(0,82,204,0.3)',
              '&:hover': {
                bgcolor: '#0747A6',
                boxShadow: '0 6px 20px rgba(0,82,204,0.4)',
              },
            }}
          >
            Join Room 🚀
          </Button>
        </Box>
      </Paper>
    </Box>
    // </Container>
  );
};

export default LoginStage;
