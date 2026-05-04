import { useContext } from 'react';
import AuthContext from '../context/AuthContext.jsx';

import Banner from '../components/Banner.jsx'
import Navigator from '../components/Navigator.jsx'

const Profile = () => {
    const { getUser } = useContext(AuthContext);

    return (
        <>
            <Navigator />
            <div className="w-full h-screen flex items-center justify-center">
                <div className="w-96 p-6 bg-white rounded-lg shadow-md">
                    <h2 className="text-2xl font-bold mb-4">Profile Page for {getUser().username}</h2>
                    <p className="text-lg mb-4">This is the profile page. More features coming soon!</p>
                </div>
            </div>
        </>
    );
}

export default Profile;