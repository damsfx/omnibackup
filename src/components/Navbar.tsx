import React from 'react';
import {
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { UserProfile } from '../types/backup';

interface NavbarProps {
  users: UserProfile[];
  activeUserId: string;
  usbMounted: boolean;
  isSyncing: boolean;
  onTriggerGlobalSync: () => void;
  unbackedCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  users,
  activeUserId,
  usbMounted,
  isSyncing,
  onTriggerGlobalSync,
  unbackedCount,
}) => {
  const activeUser = users.find((u) => u.id === activeUserId) || users[0];

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white pt-[env(safe-area-inset-top,0px)]">
      <div className="max-w-md md:max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Clean Logo & Name */}
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-bold text-sm text-white tracking-tight">OmniBackup</span>
            <span className="text-[11px] text-slate-400 block -mt-0.5">{activeUser.name}</span>
          </div>
        </div>

        {/* Single Clear Action Button: Sauvegarder (without duplicate menu buttons) */}
        <button
          onClick={onTriggerGlobalSync}
          disabled={isSyncing}
          className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white transition ${
            isSyncing
              ? 'bg-indigo-600/70 cursor-wait'
              : unbackedCount > 0
              ? 'bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/30'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>
            {isSyncing ? 'Sauvegarde...' : unbackedCount > 0 ? `Sauvegarder (${unbackedCount})` : 'Tout sauvegarder'}
          </span>
        </button>
      </div>
    </header>
  );
};
