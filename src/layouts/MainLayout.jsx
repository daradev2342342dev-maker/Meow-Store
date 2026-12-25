import { WalletProvider } from '../context/WalletContext';
import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { InstallAppModal } from '../components/InstallAppModal';
import { InstallPromptBanner } from '../components/InstallPromptBanner';

export const MainLayout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-[#9d174d] bg-gradient-to-b from-[#db2777] via-[#be185d] to-[#831843]">
      <WalletProvider>
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
      </WalletProvider>
      <Footer />
      {/* Cross-Platform App Install Modal & Banner */}
      <InstallAppModal />
      <InstallPromptBanner />
    </div>
  );
};
