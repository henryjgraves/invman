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
      try {
        const result = await ServerAPI.initialized();
        const initialized = result.data.initialized;
        setInit(initialized);
        console.log('init val: ', initialized);
        if (!initialized) {
          navigate('/setup');
        }
      } catch (e) {
        console.error(e);
        console.log('error initializing');
        navigate('/offline');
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
