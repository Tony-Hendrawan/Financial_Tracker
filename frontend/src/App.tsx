import { useCallback, useEffect, useState } from 'react';
import {
  clearAuthSession,
  getProfile,
  getStoredToken,
  getStoredUser,
  saveAuthSession,
  setUnauthorizedHandler,
} from './api/client';
import { AuthPage } from './components/AuthPage';
import { Dashboard } from './components/Dashboard';
import type { User } from './types';

export function App() {
  const [user, setUser] = useState<User | null>(() => {
    const token = getStoredToken();
    const storedUser = getStoredUser();
    return token && storedUser ? storedUser : null;
  });

  const handleLogout = useCallback(() => {
    clearAuthSession();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(handleLogout);

    if (getStoredToken()) {
      getProfile()
        .then((res) => setUser(res.user))
        .catch(() => {
          // Handled by unauthorizedHandler if 401
        });
    }
  }, [handleLogout]);

  const handleAuthSuccess = (token: string, loggedInUser: User) => {
    saveAuthSession(token, loggedInUser);
    setUser(loggedInUser);
  };

  if (!user) {
    return <AuthPage onSuccess={handleAuthSuccess} />;
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
}

export default App;
