import { Routes, Route, useParams } from 'react-router-dom';
import LoginBox from './components/LoginBox.jsx'
import Banner from './components/Banner.jsx'
import Dashboard from './pages/DashboardPage.jsx'
import Inventory from './pages/InventoryPage.jsx'
import ItemView from './pages/ItemPage.jsx';
import Request from './pages/RequestPage.jsx';
import Profile from './pages/ProfilePage.jsx';
import ItemHistoryPage from './pages/ItemHistoryPage.jsx';

const App = () => {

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
                <Route path="/items/history/:id" element={<ItemHistoryPage id={useParams().id} />} />
                <Route path="/request" element={<Request />} />
                <Route path="/profile" element={<Profile />} />
            </Routes>
        </>
    )
}

export default App
