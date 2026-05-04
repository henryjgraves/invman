import AuthContext from '../context/AuthContext.jsx';
import { useContext } from 'react';

const useAuth = () => {
    return useContext(AuthContext);
}

export { useAuth };