import { createContext, useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ServerAPI from '../api/index.js';
import { useServer } from '@/hooks/server';

const ConfigContext = createContext();

const Provider = ({ children }) => {
  const [config, setConfig] = useState({});
  const navigate = useNavigate();
  const { offline } = useServer();

  useEffect(() => {
    const controller = new AbortController();
    const hydrate = async () => {
      try {
        const res = await ServerAPI.getConfig();
        setConfig(res.data);
      } catch (error) {
        console.error('Error while retreiving config from server: ', error);
        // navigate('/offline');
        offline();
      }
    };
    hydrate();
    return () => controller.abort();
  }, []);

  const fetchConfig = useCallback(async () => {
    const res = await ServerAPI.getConfig();
    setConfig(res.data);
  }, []);

  const configContextValue = {
    config,
    setConfig,
    fetchConfig,
  };

  return (
    <ConfigContext.Provider value={configContextValue}>
      {children}
    </ConfigContext.Provider>
  );
};

export default ConfigContext;
export { Provider as ConfigProvider };
