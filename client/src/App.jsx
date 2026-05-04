import { useEffect } from 'react'
import { Routes, Route, useParams, useNavigate } from 'react-router-dom';
import LoginBox from './components/LoginBox.jsx'
import Banner from './components/Banner.jsx'
import Dashboard from './pages/DashboardPage.jsx'
import Inventory from './pages/InventoryPage.jsx'
import ItemView from './pages/ItemPage.jsx';
import Request from './pages/RequestPage.jsx';
import Profile from './pages/ProfilePage.jsx';
import { useAuth } from './hooks/useAuth.jsx';

const App = () => {
    const { isAuthenticated, currentPage } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!isAuthenticated) {
            if (currentPage !== '/request')
                navigate("/login");
        } else {
            // not authenticated, ask server if my session is valid

        }
    }, [isAuthenticated, navigate, currentPage]);

    return (
        <>
            <div>
                <Banner />
            </div >

            <Routes>
                <Route path="/" element={<LoginBox />} />
                <Route path="/login" element={<LoginBox />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/items/:id" element={<ItemView id={useParams().id} />} />
                <Route path="/request" element={<Request />} />
                <Route path="/profile" element={<Profile />} />
            </Routes>
        </>
    )
}

export default App
