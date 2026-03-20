import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { type IUser } from '../../interfaces/interfaces';

interface AuthState {
  isLoggedIn: boolean;
  user: IUser | null;
  roomId: string | null;
}

const initialState: AuthState = {
  isLoggedIn: false,
  user: null,
  roomId: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<{ user: IUser; roomId: string }>) => {
      state.isLoggedIn = true;
      state.user = action.payload.user;
      state.roomId = action.payload.roomId;
    },
    logout: (state) => {
      state.isLoggedIn = false;
      state.user = null;
      state.roomId = null;
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
