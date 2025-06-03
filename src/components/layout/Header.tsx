import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Bell, LogOut, Building2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCompany } from '../../contexts/CompanyContext';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { currentCompany, setCurrentCompanyId } = useCompany();

  const handleLogout = async () => {
    try {
      if (setCurrentCompanyId) {
        await setCurrentCompanyId(null);
      }
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleSwitchCompany = () => {
    navigate('/companies');
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center flex-1">
            <div className="flex items-center">
              <img
                src="/rerecruit-logo.png"
                alt="Re-Recruit Logo"
                className="h-8 w-auto mr-4"
              />
              {currentCompany && (
                <div className="text-lg font-semibold text-gray-900 mr-4">
                  {currentCompany.name}
                </div>
              )}
              {user?.email === 'jschrimmer@gmail.com' && (
                <button
                  onClick={handleSwitchCompany}
                  className="ml-4 inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200"
                >
                  <Building2 className="h-4 w-4 mr-1" />
                  Switch Company
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center">
            <button className="p-1 rounded-full text-gray-400 hover:text-gray-500">
              <Bell className="h-6 w-6" />
            </button>

            <div className="ml-3 relative">
              <div className="flex items-center">
                <span className="text-sm font-medium text-gray-700 mr-2">
                  {user?.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="p-1 rounded-full text-gray-400 hover:text-gray-500"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};