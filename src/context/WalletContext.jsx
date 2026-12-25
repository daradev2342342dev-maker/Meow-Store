import React, { createContext, useContext, useState } from 'react';
import { useAuth } from './AuthContext';
import { AddBalanceModal } from '../components/AddBalanceModal';
import { useKhqrAvailability } from '../services/useKhqrAvailability';

const WalletContext = createContext(null);
export const useWallet = () => useContext(WalletContext);

function WalletDialog({ open, close }) {
  const { available, notice } = useKhqrAvailability();
  return <AddBalanceModal available={available} notice={notice} isOpen={open} onClose={close} />;
}

export function WalletProvider({ children }) {
  const { user } = useAuth();
  const [owner, setOwner] = useState(null);
  const [open, setOpen] = useState(false);
  return (
    <WalletContext.Provider value={() => { setOwner(user?.id); setOpen(true); }}>
      {children}
      {user && owner === user.id && <WalletDialog key={user.id} open={open} close={() => setOpen(false)} />}
    </WalletContext.Provider>
  );
}
