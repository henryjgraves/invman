import { createContext, useState, useRef, useEffect } from 'react';
import ServerAPI from '../api';
import { useNavigate } from 'react-router-dom';
import { useConfig } from '@/hooks/config';

const AuthContext = createContext();

const Provider = ({ children }) => {
  const [user, setUser] = useState({});
  const [loginStatus, setLoginStatus] = useState({});
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();
  const { init } = useConfig();

  const authenticationCheck = useRef(false);

  useEffect(() => {
    if (authenticationCheck.current) return;

    const controller = new AbortController();
    const hydrate = async () => {
      let authenticated = false;
      let user = '';

      try {
        const res = await ServerAPI.authCheck();
        user = res.data.user;
        authenticated = res.data.authenticated;
      } catch (error) {
        console.error(
          'Error while hydrating auth, not authenticated!: ',
          error,
        );
      }

      if (!authenticated) {
        setUser({});
        setLoginStatus({ message: '', status: -1 });
        setIsAuthenticated(false);
        navigate('/login');
      } else if (authenticated && !init) {
        console.log('edge case!');
        setUser({});
        setLoginStatus({ message: '', status: -1 });
        setIsAuthenticated(false);
      } else {
        setUser(user);
        setLoginStatus({ message: 'Success', status: 1 });
        setIsAuthenticated(true);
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

  const getUser = () => {
    return user;
  };

  let authContextValue = {
    handleLogin,
    handleLogout,
    getUser,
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
