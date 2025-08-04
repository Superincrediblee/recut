import React, { useState, useRef, useEffect } from 'react';
import { Link, Outlet } from 'react-router-dom';

export const PublicLayout: React.FC = () => {
  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const timeoutRef = useRef<number>();
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }
    setIsProductsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = window.setTimeout(() => {
      setIsProductsOpen(false);
    }, 200);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <nav className="bg-white border-b border-gray-200">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <Link to="/" className="flex items-center flex-shrink-0">
                <img
                  className="w-auto h-8"
                  src="/rerecruit.jpg"
                  alt="Re-Recruit."
                />
              </Link>
              <div className="hidden sm:ml-8 sm:flex sm:items-center sm:space-x-8">
                <div
                  ref={containerRef}
                  className="relative"
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                >
                  <button className="border-transparent text-gray-700 hover:text-[#0099FF] hover:border-[#0099FF] inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200">
                    Products
                  </button>
                  {isProductsOpen && (
                    <div
                      className="absolute left-1/2 z-[1000] mt-1 w-64 -translate-x-1/2 pointer-events-auto"
                      style={{
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                      }}
                    >
                      {/* Invisible extender to prevent hover gap */}
                      <div className="absolute inset-x-0 h-4 -top-4" />

                      <div className="overflow-hidden bg-white rounded-lg">
                        <div className="p-4 space-y-2">
                          <Link
                            to="/product"
                            className="block p-3 transition-colors duration-150 rounded-lg hover:bg-gray-50 group"
                            onClick={() => setIsProductsOpen(false)}
                          >
                            <p className="text-base font-medium text-gray-900 group-hover:font-semibold">
                              PEAR
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                              Pro-active Employee Analytical Retention
                            </p>
                          </Link>
                          <Link
                            to="/pepa"
                            className="block p-3 transition-colors duration-150 rounded-lg hover:bg-gray-50 group"
                            onClick={() => setIsProductsOpen(false)}
                          >
                            <p className="text-base font-medium text-gray-900 group-hover:font-semibold">
                              PEPA
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                              Pro-active Employee Promotion and Advancement
                            </p>
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <Link
                  to="/contact"
                  className="border-transparent text-gray-700 hover:text-[#0099FF] hover:border-[#0099FF] inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200"
                >
                  Contact
                </Link>
              </div>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:items-center">
              <Link
                to="/login"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-gradient-to-r from-[#0099FF] to-[#003366] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0099FF] transition-all duration-200"
              >
                Logins
              </Link>
            </div>
            <div className="flex items-center sm:hidden">
              <button
                type="button"
                className="inline-flex items-center justify-center p-2 text-gray-400 rounded-md hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                <span className="sr-only">Open main menu</span>
                {isMobileMenuOpen ? (
                  <svg
                    className="w-6 h-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-6 h-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="sm:hidden">
            <div className="pt-2 pb-3 space-y-1">
              <div className="relative">
                <button
                  onClick={() => setIsProductsOpen(!isProductsOpen)}
                  className="w-full flex items-center justify-between px-4 py-3 text-base font-medium text-gray-700 hover:text-[#0099FF] hover:bg-gray-50"
                >
                  Products
                </button>
                {isProductsOpen && (
                  <div className="px-4 py-2 bg-gray-50">
                    <Link
                      to="/product"
                      className="block py-3 text-base font-medium text-gray-700 hover:text-[#0099FF]"
                      onClick={() => {
                        setIsProductsOpen(false);
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      PEAR
                    </Link>
                    <Link
                      to="/pepa"
                      className="block py-3 text-base font-medium text-gray-700 hover:text-[#0099FF]"
                      onClick={() => {
                        setIsProductsOpen(false);
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      PEPA
                    </Link>
                  </div>
                )}
              </div>
              <Link
                to="/contact"
                className="block px-4 py-3 text-base font-medium text-gray-700 hover:text-[#0099FF] hover:bg-gray-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Contact
              </Link>
              <Link
                to="/login"
                className="block px-4 py-3 text-base font-medium text-gray-700 hover:text-[#0099FF] hover:bg-gray-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Login
              </Link>
            </div>
          </div>
        )}
      </nav>

      <main>
        <Outlet />
      </main>

      <footer className="bg-gradient-to-b from-white to-blue-50">
        <div className="px-4 py-12 mx-auto max-w-7xl sm:px-6 md:flex md:items-center md:justify-between lg:px-8">
          <div className="flex justify-center space-x-6 md:order-2">
            <a
              href="https://calendly.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#003366] hover:text-[#0099FF] transition-colors duration-200"
            >
              Schedule a Demo
            </a>
            <a
              href="mailto:contactus@rerecruit.co"
              className="text-[#003366] hover:text-[#0099FF] transition-colors duration-200"
            >
              Email us at contactus@rerecruit.co
            </a>
          </div>
          <div className="mt-8 md:mt-0 md:order-1">
            <p className="text-base text-center text-gray-600">
              &copy; {new Date().getFullYear()} Re-Recruit. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
