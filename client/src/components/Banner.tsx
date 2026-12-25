import { useContext, useEffect } from 'react';
import AuthContext from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useConfig } from '@/hooks/config';
import clientSideConfig from '../../config.json';

const Banner = () => {
  const { isAuthenticated, handleLogout, user } = useContext(AuthContext);
  const { fetchConfig, config, init } = useConfig();
  let defaultConfig = {};

  // pull config from server:
  useEffect(() => {
    const controller = new AbortController();
    // making an api call on every re-render/mount, not good probably?
    // should cache this and use the cache instead if it is not null
    fetchConfig();

    return () => controller.abort();
  }, [fetchConfig]);

  if (!config.bannerText) {
    defaultConfig = clientSideConfig;
  } else {
    defaultConfig = config;
  }

  const { bannerText, logoPath } = defaultConfig;

  document.title = bannerText;
  // should the <Banner /> be responsible for making the API call to get
  // the config info?

  const navigate = useNavigate();
  let logoJsx;
  let settingsButtonJsx;
  let auth;
  let userText;

  if (logoPath && logoPath != './uploads/images/undefined') {
    logoJsx = <img src={logoPath} alt="Logo" className="h-16 mr-4" />;
  } else {
    logoJsx = <img src={'/logo.png'} alt="Logo" className="h-16 mr-4" />;
  }

  if (isAuthenticated) {
    auth = 'Logout';
    settingsButtonJsx = (
      <button
        onClick={() => navigate('/settings')}
        className="text-white text-lg font-bold mx-4 hover:text-gray-300"
      >
        Settings
      </button>
    );
    userText = (
      <>
        <div className="flex">
          <p className="text-white pr-1">Logged in as:</p>
          <p className="text-green-500">{user.username}</p>
        </div>
        <div className="flex">
          <p className="text-white pr-1">role:</p>
         <p className="text-red-500">{user.role}</p>

        </div>

      </>
    );
  } else {
    auth = 'Login';
    userText = <></>;
  }

  const handleAuthClick = async () => {
    try {
      if (isAuthenticated) {
        await handleLogout({ message: 'Logged out successfully', status: 9 });
      }
      navigate('/login');
    } catch (error) {
      console.error('Error while logging out: ', error);
    }
  };

  const renderLoginButton = () => {
    if (isAuthenticated) {
      // software still needs to be init
      return (
        <button
          onClick={handleAuthClick}
          className="text-white text-lg font-bold mx-4 hover:text-gray-300"
        >
          {auth}
        </button>
      );
    } else {
      return <></>;
    }
  };

  return (
    <div className="w-full h-24 bg-black flex items-center justify-center">
      <div className="absolute left-0 mr-4 p-5">{userText}</div>
      {logoJsx}
      <h1 className="text-white text-3xl font-bold">{bannerText}</h1>
      {/* on the right hand side of the banner, add a logout button or user profile icon */}
      <div className="absolute right-0 mr-4">
        {settingsButtonJsx}
        {renderLoginButton()}
      </div>
    </div>
  );
};

export default Banner;
