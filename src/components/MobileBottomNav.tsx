import React from 'react';
import {
  LayoutDashboard,
  Images,
  FolderTree,
  Settings,
} from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: 'dashboard' | 'photos' | 'tree' | 'scheduler' | 'logs';
  setActiveTab: (tab: 'dashboard' | 'photos' | 'tree' | 'scheduler' | 'logs') => void;
  onOpenDrawer: (tab?: 'account' | 'destinations' | 'schedule') => void;
  unbackedCount: number;
  usbMounted: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  onOpenDrawer,
  unbackedCount,
  usbMounted,
}) => {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 pb-[env(safe-area-inset-bottom,12px)] transition-all">
      <div className="max-w-md mx-auto px-4 flex items-center justify-around h-14">
        {/* Tab 1: Accueil */}
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition ${
            activeTab === 'dashboard'
              ? 'text-indigo-400 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="relative">
            <LayoutDashboard className="w-5 h-5" />
            {usbMounted && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
            )}
          </div>
          <span className="text-[11px] mt-0.5">Accueil</span>
        </button>

        {/* Tab 2: Photos */}
        <button
          onClick={() => setActiveTab('photos')}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition ${
            activeTab === 'photos'
              ? 'text-indigo-400 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="relative">
            <Images className="w-5 h-5" />
            {unbackedCount > 0 && (
              <span className="absolute -top-1 -right-2 px-1 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[9px] font-bold">
                {unbackedCount}
              </span>
            )}
          </div>
          <span className="text-[11px] mt-0.5">Photos</span>
        </button>

        {/* Tab 3: Clé USB */}
        <button
          onClick={() => setActiveTab('tree')}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition ${
            activeTab === 'tree'
              ? 'text-indigo-400 font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FolderTree className="w-5 h-5" />
          <span className="text-[11px] mt-0.5">Clé USB</span>
        </button>

        {/* Tab 4: Réglages */}
        <button
          onClick={() => onOpenDrawer('account')}
          className="flex-1 flex flex-col items-center justify-center py-1 text-slate-400 hover:text-indigo-400 transition"
        >
          <Settings className="w-5 h-5" />
          <span className="text-[11px] mt-0.5">Réglages</span>
        </button>
      </div>
    </nav>
  );
};
