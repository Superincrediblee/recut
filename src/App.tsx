import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { PublicLayout } from './components/layout/PublicLayout';
import { Home } from './pages/public/Home';
import { Product } from './pages/public/Product';
import { PEPA } from './pages/public/PEPA';
import { Contact } from './pages/public/Contact';
import { Dashboard } from './pages/Dashboard';
import { Employees } from './pages/Employees';
import { EmployeeDetail } from './pages/EmployeeDetail';
import { EmployeeProfile } from './pages/EmployeeProfile';
import { Alerts } from './pages/Alerts';
import { Settings } from './pages/Settings';
import { ManageAccess } from './pages/ManageAccess';
import { HolisticDashboard } from './pages/HolisticDashboard';
import { CompanyManagement } from './pages/CompanyManagement';
import { Login } from './pages/Login';
import { ResetPassword } from './pages/ResetPassword';
import { AuthProvider, RequireAuth, RequireMasterAdmin } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import { CompanyProvider } from './contexts/CompanyContext';

function App() {
  return (
    <AuthProvider>
      <Router>
        <CompanyProvider>
          <DataProvider>
            <Routes>
              {/* Public routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/product" element={<Product />} />
                <Route path="/pepa" element={<PEPA />} />
                <Route path="/contact" element={<Contact />} />
              </Route>

              {/* Auth routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Master admin routes */}
              <Route element={<RequireMasterAdmin><Layout /></RequireMasterAdmin>}>
                <Route path="/companies" element={<CompanyManagement />} />
              </Route>

              {/* Protected routes */}
              <Route element={<RequireAuth><Layout /></RequireAuth>}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/employees" element={<Employees />} />
                <Route path="/employees/:id" element={<EmployeeDetail />} />
                <Route path="/employee/:id" element={<EmployeeProfile />} />
                <Route path="/alerts" element={<Alerts />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/manage-access" element={<ManageAccess />} />
                <Route path="/holistic-dashboard" element={<HolisticDashboard />} />
              </Route>
            </Routes>
          </DataProvider>
        </CompanyProvider>
      </Router>
    </AuthProvider>
  );
}

export default App;