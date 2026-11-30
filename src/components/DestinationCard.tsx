import React from 'react';
import {
  HardDrive,
  Cloud,
  Server,
  Globe,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { BackupDestination, DestinationType } from '../types/backup';

interface DestinationCardProps {
  destination: BackupDestination;
  onSync: (destType: DestinationType) => void;
  onOpenSettings: (dest: BackupDestination) => void;
  isSyncing: boolean;
  unbackedCountForDest: number;
  isWifiQueued?: boolean;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  destination,
  onSync,
  isSyncing,
  unbackedCountForDest,
  isWifiQueued = false,
}) => {
  const getIcon = () => {
    switch (destination.type) {
      case 'usb':
        return <HardDrive className="w-5 h-5 text-emerald-400" />;
      case 'cloud':
        return <Cloud className="w-5 h-5 text-blue-400" />;
      case 'nas':
        return <Server className="w-5 h-5 text-violet-400" />;
      case 'ftp':
        return <Globe className="w-5 h-5 text-amber-400" />;
    }
  };

  const percentUsed = Math.round((destination.usedGb / destination.capacityGb) * 100);

  const formatLastBackup = (dateStr: string | null) => {
    if (!dateStr) return 'Jamais';
    const d = new Date(dateStr);
    return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const isDisabled = isSyncing || (destination.type === 'usb' && !destination.isMounted);

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between shadow-sm hover:border-slate-700 transition">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center">
              {getIcon()}
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-xs sm:text-sm">
                {destination.name}
              </h3>
              <p className="text-[11px] text-slate-400">
                {(destination.capacityGb - destination.usedGb).toFixed(1)} Go libres sur {destination.capacityGb} Go
              </p>
            </div>
          </div>

          {isWifiQueued && unbackedCountForDest > 0 ? (
            <span
              className="flex items-center space-x-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-medium"
              title="En attente du retour en Wi-Fi"
            >
              <WifiOff className="w-3 h-3" />
              <span>File Wi-Fi</span>
            </span>
          ) : destination.type === 'usb' ? (
            <span
              className={`w-2 h-2 rounded-full ${
                destination.isMounted ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' : 'bg-slate-600'
              }`}
              title={destination.isMounted ? 'Connecté' : 'Déconnecté'}
            />
          ) : (
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
          )}
        </div>

        <div className="mt-3.5">
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                destination.type === 'usb'
                  ? 'bg-emerald-500'
                  : destination.type === 'cloud'
                  ? 'bg-blue-500'
                  : destination.type === 'nas'
                  ? 'bg-violet-500'
                  : 'bg-amber-500'
              }`}
              style={{ width: `${percentUsed}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-3.5 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-xs">
        <span className="text-[11px] text-slate-400">
          Synchro : {formatLastBackup(destination.lastBackupDate)}
        </span>

        <button
          onClick={() => onSync(destination.type)}
          disabled={isDisabled}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            isDisabled
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
              : isWifiQueued && unbackedCountForDest > 0
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25'
              : unbackedCountForDest > 0
              ? 'bg-indigo-600 text-white hover:bg-indigo-500 font-semibold shadow-sm'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
        >
          {isSyncing ? <RefreshCw className="w-3 h-3 animate-spin inline mr-1" /> : null}
          {isWifiQueued && unbackedCountForDest > 0
            ? `En attente (${unbackedCountForDest})`
            : unbackedCountForDest > 0
            ? `Sauvegarder (${unbackedCountForDest})`
            : 'Synchroniser'}
        </button>
      </div>
    </div>
  );
};
