import { Routes, Route, useParams } from 'react-router-dom';
import LoginPage from '@/pages/LoginPage.jsx';
import Banner from '@/components/Banner';
import Dashboard from '@/pages/DashboardPage.jsx';
import Inventory from '@/pages/inventory/InventoryView';
import ItemPage from '@/pages/inventory/ItemPage.tsx';
import Request from '@/pages/RequestPage.jsx';
import Settings from '@/pages/SettingsPage';
import ItemHistoryPage from '@/pages/inventory/ItemHistoryPage.jsx';
import InitializePage from '@/pages/InitializePage';
import ServerOffline from '@/pages/ServerOffline';
import Loading from '@/pages/LoadingPage';

const App = () => {
  return (
    <>
      <div>
        <Banner />
      </div>

      <Routes>
        <Route path="/" element={<Loading />} />
        <Route path="/setup" element={<InitializePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/items/:id" element={<ItemPage />} />
        <Route path="/items/history/:id" element={<ItemHistoryPage />} />
        <Route path="/request" element={<Request />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/offline" element={<ServerOffline />} />
      </Routes>
    </>
  );
};

export default App;
