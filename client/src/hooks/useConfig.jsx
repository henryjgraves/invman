import ConfigContext from '../context/ConfigContext.jsx';
import { useContext } from 'react';

const useConfig = () => {
    return useContext(ConfigContext);
}

export { useConfig };