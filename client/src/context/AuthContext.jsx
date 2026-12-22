import { createContext, useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import ServerAPI from '@/api';
import { useServer } from '@/hooks/server';

const AuthContext = createContext();

const Provider = ({ children }) => {
  const [user, setUser] = useState({});
  const [loginStatus, setLoginStatus] = useState({});
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();
  const { offline } = useServer();

  const authenticationCheck = useRef(false);

  useEffect(() => {
    if (authenticationCheck.current) return;
    const controller = new AbortController();

    const hydrate = async () => {
      setUser({});
      setLoginStatus({ message: '', status: -1 });
      setIsAuthenticated(false);

      try {
        const authCheck = await ServerAPI.authCheck();
        const user = authCheck.data.user;
        const authenticated = authCheck.data.authenticated;
        const initCheck = await ServerAPI.initialized();
        const init = initCheck.data.initialized;

        if (!init) {
          navigate('/setup');
          return;
        }

        if (!authenticated) {
          setUser({});
          setLoginStatus({ message: '', status: -1 });
          setIsAuthenticated(false);
          navigate('/login');
          return;
        }

        if (authenticated && init) {
          setUser(user);
          setLoginStatus({ message: 'Success', status: 1 });
          setIsAuthenticated(true);
          return;
        }
      } catch (error) {
        console.error('Error while performing authentication check: ', error);
        offline();
      }

      authenticationCheck.current = true;
    };
    hydrate();
    return () => controller.abort();
  }, [navigate, ServerAPI, isAuthenticated]);

  const handleLogin = async (username, password) => {
    if (!username || !password) {
      setLoginStatus({
        message: 'Please enter both username and password.',
        status: -1,
      });
      return false;
    }

    const credentials = {
      username,
      password,
    };

    const response = await ServerAPI.login(credentials);
    const token = response?.data.token;

    // get a returned token and set state accordingly
    if (token) {
      setUser(response.data);
      setLoginStatus({ message: 'Login successful!', status: 1 });
      setIsAuthenticated(true);
      return true;
    } else {
      setLoginStatus({ message: 'Invalid username or password.', status: -1 });
      return false;
    }
  };

  const handleLogout = async (logoutStatus) => {
    const response = await ServerAPI.logout();
    if (response) {
      setUser('');
      setLoginStatus(logoutStatus);
      setIsAuthenticated(false);
    }
  };

  const isAdmin = async () => {
    try {
      const res = await ServerAPI.checkIsAdmin();
    } catch (error) {
      console.error('Error checking for admin status: ', error);
    }
  };

  let authContextValue = {
    handleLogin,
    handleLogout,
    user,
    loginStatus,
    isAuthenticated,
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
export { Provider as AuthProvider };
