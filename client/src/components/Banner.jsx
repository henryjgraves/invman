import { useContext, useEffect } from 'react';
import AuthContext from '@/context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { useConfig } from '@/hooks/useConfig.jsx'

const Banner = () => {
    const { isAuthenticated, handleLogout, user } = useContext(AuthContext);
    const { fetchConfig, config, init } = useConfig();
    let defaultConfig = {}

    // pull config from server:
    useEffect(() => {
        // making an api call on every re-render/mount, not good probably?
        // should cache this and use the cache instead if it is not null
        fetchConfig()
    }, [fetchConfig]);

    if (!config.bannerText) {
        defaultConfig = {
            bannerText: "Inventory Manager",
            logoPath: ""
        }
    } else {
        defaultConfig = config;
    }
    const { bannerText, logoPath } = defaultConfig;
    // should the <Banner /> be responsible for making the API call to get
    // the config info?

    const navigate = useNavigate();
    let logoJsx;
    let profileButtonJsx;
    let auth;
    let userText;

    if (logoPath) {
        logoJsx = <img src={logoPath} alt="Logo" className="h-16 mr-4" />
    }
    else {
        logoJsx = <></>
    }

    if (isAuthenticated) {
        auth = "Logout"
        profileButtonJsx = <button onClick={() => navigate('/profile')} className="text-white text-lg font-bold mx-4 hover:text-gray-300">Profile</button>
        userText = <><p className="text-white">Logged in as: </p>
            <p className="text-green-500">{user.username}</p>
            <p className="text-red-500">{user.role}</p></>
    }
    else {
        auth = "Login"
        userText = <></>
    }

    const handleAuthClick = () => {
        if (isAuthenticated) {
            handleLogout({ message: "Logged out successfully", status: 9 });
        }
        navigate('/login');
    }

    const renderLoginButton = () => {
        if (init !== "true") {
            // software still needs to be init
            return (
                <button onClick={handleAuthClick} className="text-white text-lg font-bold mx-4 hover:text-gray-300">{auth}</button>
            )
        } else {
            return <></>
        }
    }

    return (
        <div className="w-full h-24 bg-black flex items-center justify-center">
            <div className="absolute left-0 mr-4 p-5">{userText}</div>
            {logoJsx}
            <h1 className="text-white text-3xl font-bold">{bannerText}</h1>
            {/* on the right hand side of the banner, add a logout button or user profile icon */}
            <div className="absolute right-0 mr-4">
                {profileButtonJsx}
                {renderLoginButton()}
            </div>
        </div>
    )

}

export default Banner;