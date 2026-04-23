import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import IncidentDetail from './pages/IncidentDetail';
import VolunteersPage from './pages/VolunteersPage';
import SimulatorPage from './pages/SimulatorPage';

export default function App() {
  return (
    <div className="min-h-screen bg-bgPrimary text-textPrimary">
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/incidents/:id" element={<IncidentDetail />} />
        <Route path="/volunteers" element={<VolunteersPage />} />
        <Route path="/simulator" element={<SimulatorPage />} />
      </Routes>
    </div>
  );
}
