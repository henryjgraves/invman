import { createContext, useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ServerAPI } from '../api/index.js';

const ConfigContext = createContext();

const Provider = ({ children }) => {
  const [config, setConfig] = useState({});
  const [init, setInit] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const hydrate = async () => {
      console.log('config hydrate');
      try {
        console.log('trying config');
        const res = await ServerAPI.getConfig();
        console.log(res.data);
        if (res.data.init === 'true') {
          console.log('software not init');
          setInit(res.data.init);

          navigate('/setup');
        }
      } catch (e) {
        console.error(e);
      }
    };
    hydrate();
  }, []);

  const fetchConfig = useCallback(async () => {
    const res = await ServerAPI.getConfig();
    setConfig(res.data);
  }, []);

  const configContextValue = {
    config,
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
