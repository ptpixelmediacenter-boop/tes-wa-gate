import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden bg-dark text-white p-4 flex items-center justify-between sticky top-0 z-20 shadow-md">
        <div className="flex items-center gap-2">
            <span className="font-bold text-lg text-white">Ayasya<span className="text-primary">WAGW</span></span>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 bg-gray-800 rounded-lg text-gray-200 hover:text-white"
        >
          <Menu size={24} />
        </button>
      </div>

      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      {/* Main Content Area */}
      {/* lg:ml-64 ensures space for sidebar on desktop. On mobile, it's 0. */}
      <main className="flex-1 w-full lg:ml-64 p-4 lg:p-8 overflow-y-auto h-[calc(100vh-64px)] lg:h-screen">
        <div className="max-w-7xl mx-auto pb-20 lg:pb-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;