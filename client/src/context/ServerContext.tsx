import { useContext, createContext } from 'react';
import type { ReactNode } from 'react';

import { useNavigate } from 'react-router-dom';

import ServerAPI from '@/api';

interface ProviderProps {
  children: ReactNode;
}

const ServerContext = createContext();

const Provider = ({ children }: ProviderProps) => {
  const navigate = useNavigate();

  const healthcheck = async (): Promise<boolean> => {
    try {
      return (await ServerAPI.healthcheck()).data;
    } catch (error) {
      console.error('Error while performing server healthcheck: ', error);
    }

    return false;
  };

  const offline = async () => {
    if (!(await healthcheck())) {
      navigate('/offline');
    }
  };

  const serverContext = {
    healthcheck,
    offline,
  };

  return (
    <ServerContext.Provider value={serverContext}>
      {children}
    </ServerContext.Provider>
  );
};

export default ServerContext;
export { Provider as ServerProvider };
