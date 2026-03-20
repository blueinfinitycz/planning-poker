import type { IUser } from '../interfaces/interfaces';

const SESSION_KEY = 'poker_session';

interface ISession {
  user: IUser;
  roomId: string;
  token: string;
}

// Generuj unikátní token
const generateToken = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
};

// Generuj unikátní user ID (aby každý tab měl jiného uživatele)
const generateUserId = (): number => {
  return Math.floor(Math.random() * 100000);
};

// Ulož session do sessionStorage (unikátní per tab!)
export const saveSession = (user: IUser, roomId: string): ISession => {
  const session: ISession = {
    user: { ...user, id: user.id ?? generateUserId() },
    roomId,
    token: generateToken(),
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
};

// Načti session
export const getSession = (): ISession | null => {
  const data = sessionStorage.getItem(SESSION_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

// Smaž session (logout)
export const clearSession = (): void => {
  sessionStorage.removeItem(SESSION_KEY);
};

// Existuje session?
export const hasSession = (): boolean => {
  return sessionStorage.getItem(SESSION_KEY) !== null;
};
