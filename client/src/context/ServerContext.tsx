import { useContext, createContext } from 'react';
import type { ReactNode } from 'react';

import ServerAPI from '@/api';

interface ServerContextType {
  healthcheck(): Promise<boolean>;
}

const healthcheck = async (): Promise<boolean> => {
  try {
    return (await ServerAPI.healthcheck()).data;
  } catch (error) {
    console.error('Error while performing server healthcheck: ', error);
  }

  return false;
};

const ServerContext: React.Context<ServerContextType> = createContext({
  healthcheck,
});

interface ProviderProps {
  children: ReactNode;
}

const Provider = ({ children }: ProviderProps) => {
  const serverContext = {
    healthcheck,
  };

  return (
    <ServerContext.Provider value={serverContext}>
      {children}
    </ServerContext.Provider>
  );
};

export default ServerContext;
export { Provider as ServerProvider };
