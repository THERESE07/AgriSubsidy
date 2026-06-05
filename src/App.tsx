import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserApproval from './pages/admin/UserApproval';
import CooperativeManagement from './pages/admin/CooperativeManagement';
import InputCatalog from './pages/admin/InputCatalog';
import {
  SubsidyAllocation, AnalyticsReports, InventoryWarehouse, FieldDataCollection,
  ExportReports, SecurityMonitoring, SystemSettings,
  ReturnsComplaints, DistributionReceipt, DistributionSchedule
} from './pages/admin/AdminPages';

import FarmerLayout from './pages/farmer/FarmerLayout';
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import FarmerInputs from './pages/farmer/FarmerInputs';
import FarmerSubsidies from './pages/farmer/FarmerSubsidies';
import SecurityPage from './pages/farmer/SecurityPage';
import NotificationsPage from './pages/farmer/NotificationsPage';
import ProfilePage from './pages/farmer/ProfilePage';

import CoopLayout from './pages/cooperative/CoopLayout';
import CoopDashboard from './pages/cooperative/CoopDashboard';
import BeneficiaryDatabase from './pages/cooperative/BeneficiaryDatabase';
import InputDistribution from './pages/cooperative/InputDistribution';
import ReportsPage from './pages/cooperative/ReportsPage';
import CoopProfile from './pages/cooperative/CoopProfile';
import AdminBeneficiaryDatabase from './pages/admin/AdminBeneficiaryDatabase';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30000, refetchOnWindowFocus: false } } });

const Loader = () => <div className="min-h-screen flex items-center justify-center bg-green-50"><div className="text-center"><div className="w-16 h-16 bg-agri-green rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 2a10 10 0 0 1 10 10c0 5.52-4.48 10-10 10S2 17.52 2 12"/><path d="M12 6v6l4 2"/></svg></div><p className="text-agri-green font-semibold">AgriSubsidy System</p><p className="text-gray-400 text-sm">AGRIFOP · Kigali, Rwanda</p></div></div>;

const RoleRedirect: React.FC = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace/>;
  if (user.role === 'farmer') return <Navigate to="/farmer" replace/>;
  if (user.role === 'cooperative') return <Navigate to="/cooperative" replace/>;
  return <Navigate to="/admin" replace/>;
};

const Guard: React.FC<{children:React.ReactNode;roles?:string[]}> = ({children,roles}) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <Loader/>;
  if (!user) return <Navigate to="/login" replace/>;
  if (roles && !roles.includes(user.role)) return <RoleRedirect/>;
  return <>{children}</>;
};

const PublicOnly: React.FC<{children:React.ReactNode}> = ({children}) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <Loader/>;
  if (user) return <RoleRedirect/>;
  return <>{children}</>;
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage/>}/>
            <Route path="/login" element={<PublicOnly><LoginPage/></PublicOnly>}/>
            <Route path="/register" element={<PublicOnly><RegisterPage/></PublicOnly>}/>
            <Route path="/home" element={<Guard><RoleRedirect/></Guard>}/>

            <Route path="/admin" element={<Guard roles={['admin']}><AdminLayout/></Guard>}>
              <Route index element={<AdminDashboard/>}/>
              <Route path="user-approval" element={<UserApproval/>}/>
              <Route path="cooperative-management" element={<CooperativeManagement/>}/>
              <Route path="beneficiary-database" element={<AdminBeneficiaryDatabase/>}/>
              <Route path="input-catalog" element={<InputCatalog/>}/>
              <Route path="input-distribution" element={<InputDistribution/>}/>
              <Route path="distribution-schedule" element={<DistributionSchedule/>}/>
              <Route path="distribution-receipt" element={<DistributionReceipt/>}/>
              <Route path="returns-complaints" element={<ReturnsComplaints/>}/>
              <Route path="inventory-warehouse" element={<InventoryWarehouse/>}/>
              <Route path="subsidy-allocation" element={<SubsidyAllocation/>}/>
              <Route path="analytics-reports" element={<AnalyticsReports/>}/>
              <Route path="field-data-collection" element={<FieldDataCollection/>}/>
              <Route path="export-reports" element={<ExportReports/>}/>
              <Route path="security-monitoring" element={<SecurityMonitoring/>}/>
              <Route path="system-settings" element={<SystemSettings/>}/>
            </Route>

            <Route path="/farmer" element={<Guard roles={['farmer']}><FarmerLayout/></Guard>}>
              <Route index element={<FarmerDashboard/>}/>
              <Route path="inputs" element={<FarmerInputs/>}/>
              <Route path="subsidies" element={<FarmerSubsidies/>}/>
              <Route path="security" element={<SecurityPage/>}/>
              <Route path="notifications" element={<NotificationsPage/>}/>
              <Route path="profile" element={<ProfilePage/>}/>
            </Route>

            <Route path="/cooperative" element={<Guard roles={['cooperative']}><CoopLayout/></Guard>}>
              <Route index element={<CoopDashboard/>}/>
              <Route path="farmers" element={<BeneficiaryDatabase/>}/>
              <Route path="inputs" element={<InputDistribution/>}/>
              <Route path="reports" element={<ReportsPage/>}/>
              <Route path="security" element={<SecurityPage/>}/>
              <Route path="notifications" element={<NotificationsPage/>}/>
              <Route path="profile" element={<CoopProfile/>}/>
            </Route>

            <Route path="*" element={<Navigate to="/" replace/>}/>
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" toastOptions={{ success:{style:{background:'#2d6a4f',color:'#fff'}}, error:{style:{background:'#dc2626',color:'#fff'}}, duration:4000 }}/>
      </AuthProvider>
    </QueryClientProvider>
  );
}
