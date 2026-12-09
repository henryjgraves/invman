import { createContext, useState, useCallback, useEffect } from 'react';
import { ServerAPI } from '../api';
import { useNavigate } from 'react-router-dom';
import { useConfig } from '../hooks/useConfig';

const AuthContext = createContext();

const Provider = ({ children }) => {
  const [user, setUser] = useState({});
  const [loginStatus, setLoginStatus] = useState({});
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState('/login');
  const navigate = useNavigate();
  const { init } = useConfig();
  useEffect(() => {
    const hydrate = async () => {
      console.log('auth hydrate');
      if (init === 'true') {
        console.log('from auth: need to init first');
        navigate('/setup');
        return;
      }
      try {
        const res = await ServerAPI.authCheck();
        setUser(res.data.user);
        setLoginStatus({ message: res.data.authenticated, status: 1 });
        setIsAuthenticated(res.data.authenticated);
      } catch (e) {
        setUser({});
        setLoginStatus({ message: '' });
        setIsAuthenticated(false);
        navigate('/login');
      }
    };
    hydrate();
  }, [navigate, currentPage]);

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

  const applyPage = useCallback((page) => {
    setCurrentPage(page);
  }, []);

  let authContextValue = {
    handleLogin,
    handleLogout,
    getUser,
    setCurrentPage,
    applyPage,
    currentPage,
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
