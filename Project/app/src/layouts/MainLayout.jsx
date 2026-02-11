import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '@/components/Header.jsx';
import { Toaster } from '@/components/ui/toaster.jsx';

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        <Outlet />
      </main>
      <Toaster />
    </div>
  );
};

export default MainLayout;