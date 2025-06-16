import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useCompany } from '../../contexts/CompanyContext';
import { useAuth } from '../../contexts/AuthContext';

export const Layout: React.FC = () => {
  const { currentCompany, isLoading: companyLoading, error } = useCompany();
  const { user, isLoading: authLoading } = useAuth();
  const location = useLocation();

  // // Show loading state while checking authentication and company
  // if (authLoading || companyLoading) {
  //   return (
  //     <div className="flex items-center justify-center h-screen">
  //       <div className="w-12 h-12 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
  //       <span className="ml-3 text-gray-600">Loading your dashboard...</span>
  //     </div>
  //   );
  // }

  // Don't check for company context for master admin
  if (user?.email === 'jschrimmer@gmail.com') {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <Header />
          <main className="flex-1 p-4 overflow-x-hidden overflow-y-auto bg-gray-50 md:p-6">
            <Outlet />
          </main>
          <footer className="px-6 py-4 text-sm text-center text-gray-500 bg-white border-t border-gray-200">
            &copy; {new Date().getFullYear()} Re-Recruit. All rights reserved.
            Patents Pending.
          </footer>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <div className="max-w-md p-4 mb-4 border-l-4 border-red-400 bg-red-50">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="w-5 h-5 text-red-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">Error: {error}</p>
              <p className="mt-2 text-sm text-red-700">
                Please try refreshing the page or contact support.
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 mt-4 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Refresh Page
        </button>
      </div>
    );
  }

  // Redirect to companies page if no company is selected
  if (!currentCompany) {
    return <Navigate to="/companies" state={{ from: location }} replace />;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header />
        <main className="flex-1 p-4 overflow-x-hidden overflow-y-auto bg-gray-50 md:p-6">
          <Outlet />
        </main>
        <footer className="px-6 py-4 text-sm text-center text-gray-500 bg-white border-t border-gray-200">
          &copy; {new Date().getFullYear()} Re-Recruit. All rights reserved.
          Patents Pending.
        </footer>
      </div>
    </div>
  );
};
