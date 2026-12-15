import { createContext, useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ServerAPI from '../api/index.js';

const ConfigContext = createContext();

const Provider = ({ children }) => {
  const [config, setConfig] = useState({});
  const [init, setInit] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    const hydrate = async () => {
      console.log('config hydrate');
      try {
        const result = await ServerAPI.initialized();
        const initialized = result.data.initialized;
        setInit(initialized);
        if (!initialized) {
          console.log('software not init');
          navigate('/setup');
        }
      } catch (e) {
        console.error(e);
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
    init,
    setInit,
  };

  return (
    <ConfigContext.Provider value={configContextValue}>
      {children}
    </ConfigContext.Provider>
  );
};

export default ConfigContext;
export { Provider as ConfigProvider };
