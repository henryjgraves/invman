import ConfigContext from '@/context/ConfigContext';
import { useContext } from 'react';

const useConfig = () => {
  return useContext(ConfigContext);
};

export { useConfig };
