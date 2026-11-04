import { createContext, useState, useCallback } from 'react';
import { DatabaseAPI as database } from '../utility/DatabaseAPI.js'

const ConfigContext = createContext();

const Provider = ({ children }) => {
    const [config, setConfig] = useState({})

    const fetchConfig = useCallback(async () => {
        console.log("fetching config")
        const res = await database.getConfig();
        setConfig(res.data);
    }, []);

    const configContextValue = {
        config,
        fetchConfig
    }

    return (
        <ConfigContext.Provider value={configContextValue}>
            {children}
        </ConfigContext.Provider>
    );
}

export default ConfigContext;
export { Provider as ConfigProvider };