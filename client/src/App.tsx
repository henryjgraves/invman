/**
 * Main App component, handles routing
 */
import { Routes, Route, useParams } from 'react-router-dom';
/**
 * Page imports
 */
import LoginPage from '@/pages/LoginPage';
import RequestPage from '@/pages/RequestPage';
import Loading from '@/pages/LoadingPage';
import Settings from '@/pages/settings';
import DashboardPage from '@/pages/DashboardPage';
import ItemPage from '@/pages/inventory/ItemPage';
import ServerOffline from '@/pages/ServerOfflinePage';
import InitializePage from '@/pages/InitializePage';
import InventoryPage from '@/pages/inventory';
import ItemHistoryPage from '@/pages/inventory/ItemHistoryPage';

/**
 * Component imports
 */
import Banner from '@/components/Banner';

/**
 * hooks
 */
import { useAuth } from '@/hooks/auth';

const App = () => {
  return (
    <>
      <div>
        <Banner />
      </div>

      <Routes>
        <Route path="/" element={<Loading />} />
        <Route path="/setup" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/items/:id" element={<ItemPage />} />
        <Route path="/items/history/:id" element={<ItemHistoryPage />} />
        <Route path="/request" element={<RequestPage />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/offline" element={<ServerOffline />} />
      </Routes>
    </>
  );
};

export default App;
