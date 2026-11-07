import { createContext, useState, useCallback, useEffect } from "react";
import { ServerAPI } from "../utility/DatabaseAPI";

const AuthContext = createContext();

const Provider = ({ children }) => {
  const [user, setUser] = useState({});
  const [loginStatus, setLoginStatus] = useState({});
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState("/login");
  useEffect(() => {
    console.log("auth context mount");
    const hydrate = async () => {
      try {
        const res = await ServerAPI.authCheck();
        console.log(res);
        setUser(res.data.user);
        setLoginStatus({ message: res.data.authenticated, status: 1 });
        setIsAuthenticated(res.data.authenticated);
      } catch (error) {
        console.error(error);
        setUser({});
      } finally {
        console.log(console); // lol
      }
    };
    hydrate();
  }, []);

  const handleLogin = async (username, password) => {
    if (!username || !password) {
      setLoginStatus({
        message: "Please enter both username and password.",
        status: -1,
      });
      return false;
    }

    const credentials = {
      username,
      password,
    };

    const response = await ServerAPI.login(credentials);
    const token = response.data.token;

    // get a returned token and set state accordingly
    if (token) {
      setUser(response.data);
      setLoginStatus({ message: "Login successful!", status: 1 });
      setIsAuthenticated(true);
      // console.log(token)
      // store token in a browser cookie? What is best practice here
      return true;
    } else {
      setLoginStatus({ message: "Invalid username or password.", status: -1 });
      return false;
    }
  };

  const handleLogout = async (logoutStatus) => {
    const response = await ServerAPI.logout();
    if (response) {
      setUser("");
      setLoginStatus(logoutStatus);
      setIsAuthenticated(false);
      setCurrentPage("/login");
      console.log("logged out");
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
