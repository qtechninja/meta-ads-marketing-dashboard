import { Routes, Route } from 'react-router-dom';
import { ToastProvider } from './components/ui/Toast';
import DashboardPage from './pages/DashboardPage';
import CampaignsPage from './pages/CampaignsPage';
import AdSetsPage from './pages/AdSetsPage';

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/campaigns" element={<CampaignsPage />} />
        <Route path="/campaigns/:id/adsets" element={<AdSetsPage />} />
      </Routes>
    </ToastProvider>
  );
}
