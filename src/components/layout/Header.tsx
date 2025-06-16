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
                src="/rerecruit.jpg"
                alt="Re-Recruits"
                className="w-auto h-8 mr-4"
              />
              {currentCompany && (
                <div className="mr-4 text-lg font-semibold text-gray-900">
                  {currentCompany.name}
                </div>
              )}
              {user?.email === 'jschrimmer@gmail.com' && (
                <button
                  onClick={handleSwitchCompany}
                  className="inline-flex items-center px-3 py-1 ml-4 text-sm font-medium text-indigo-700 bg-indigo-100 border border-transparent rounded-md hover:bg-indigo-200"
                >
                  <Building2 className="w-4 h-4 mr-1" />
                  Switch Company
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center">
            <button className="p-1 text-gray-400 rounded-full hover:text-gray-500">
              <Bell className="w-6 h-6" />
            </button>

            <div className="relative ml-3">
              <div className="flex items-center">
                <span className="mr-2 text-sm font-medium text-gray-700">
                  {user?.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="p-1 text-gray-400 rounded-full hover:text-gray-500"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
