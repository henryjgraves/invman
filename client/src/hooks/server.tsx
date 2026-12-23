import ServerContext from '@/context/ServerContext';
import { useContext } from 'react';

const useServer = () => {
  return useContext(ServerContext);
};

export { useServer };
