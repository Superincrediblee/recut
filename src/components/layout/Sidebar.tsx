import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  BarChart3,
  Users,
  BellRing,
  Settings,
  Shield,
  Globe,
  Building2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const Sidebar: React.FC = () => {
  const { user } = useAuth();

  const navItems = user?.isMasterAdmin
    ? [{ name: 'Companies', path: '/companies', icon: <Building2 size={20} /> }]
    : [
        {
          name: 'Dashboard',
          path: '/dashboard',
          icon: <BarChart3 size={20} />,
        },
        { name: 'Employees', path: '/employees', icon: <Users size={20} /> },
        { name: 'Alerts', path: '/alerts', icon: <BellRing size={20} /> },
        {
          name: 'Holistic Approach',
          path: '/holistic-dashboard',
          icon: <Globe size={20} />,
        },
        { name: 'Settings', path: '/settings', icon: <Settings size={20} /> },
        {
          name: 'Manage Access',
          path: '/manage-access',
          icon: <Shield size={20} />,
        },
      ];

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col">
      <div className="flex flex-col flex-1 min-h-0 bg-white border-r border-gray-200">
        <div className="flex items-center flex-shrink-0 h-16 px-4 border-b border-gray-200">
          <img src="/rerecruit.jpg" alt="Re-Recruits." className="w-auto h-8" />
          <span className="ml-2 text-xl font-semibold text-gray-800">
            PEAR Dashboard
          </span>
        </div>
        <div className="flex flex-col flex-1 pt-5 pb-4 overflow-y-auto">
          <nav className="flex-1 px-2 space-y-1 bg-white">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                <div className="flex-shrink-0 mr-3">{item.icon}</div>
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex flex-shrink-0 p-4 border-t border-gray-200">
          <button className="flex-shrink-0 block w-full group">
            <div className="flex items-center">
              <div>
                <img
                  className="inline-block rounded-full h-9 w-9"
                  src="https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
                  alt="Profile"
                />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                  {user?.name}
                </p>
                <p className="text-xs font-medium text-gray-500 group-hover:text-gray-700">
                  {user?.role}
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </aside>
  );
};
