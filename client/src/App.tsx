/**
 * Main App component, handles routing
 */
import { Routes, Route, useParams } from 'react-router-dom';
/**
 * Page imports
 */
import LoginPage from '@/pages/LoginPage';
import RequestPage from '@/pages/RequestPage';
import LoadingPage from '@/pages/LoadingPage';
import Settings from '@/pages/settings';
import DashboardPage from '@/pages/DashboardPage';
import ItemView from './pages/inventory/ItemView';
import ServerOffline from '@/pages/ServerOfflinePage';
import SetupPage from '@/pages/SetupPage';
import InventoryPage from '@/pages/inventory';
import ItemHistoryPage from '@/pages/inventory/ItemHistoryPage';
import ItemHistoryView from '@/pages/inventory/ItemHistoryView';

/**
 * Component imports
 */
import Banner from '@/components/Banner';

const App = () => {
  return (
    <>
      <div>
        <Banner />
      </div>

      <Routes>
        <Route path="/" element={<LoadingPage />} />
        <Route path="/setup" element={<SetupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/items/:id" element={<ItemView />} />
        <Route path="/items/:id/history" element={<ItemHistoryView />} />
        <Route path="/request" element={<RequestPage />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/offline" element={<ServerOffline />} />
      </Routes>
    </>
  );
};

export default App;
