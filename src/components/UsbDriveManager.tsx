import React from 'react';
import {
  HardDrive,
  Power,
  PlusCircle,
} from 'lucide-react';
import {
  BackupDestination,
  PhotoItem,
  ScheduleConfig,
  UserDevice,
  UserProfile,
} from '../types/backup';

interface UsbDriveManagerProps {
  destination: BackupDestination;
  photos: PhotoItem[];
  activeUser: UserProfile;
  activeDevice: UserDevice;
  schedule: ScheduleConfig;
  onToggleUsb: () => void;
  onSimulateNewUsb: (kind: 'uninitialized' | 'foreign') => void;
  onTriggerSync: () => void;
  isSyncing: boolean;
}

export const UsbDriveManager: React.FC<UsbDriveManagerProps> = ({
  destination,
  photos,
  activeUser,
  activeDevice,
  schedule,
  onToggleUsb,
  onSimulateNewUsb,
  onTriggerSync,
  isSyncing,
}) => {
  const includedSources = schedule.includedSources || ['Pellicule', 'Favoris'];

  // Eligible photos not yet backed up to the USB-C key
  const userPendingPhotos = photos.filter(
    (p) =>
      p.userId === activeUser.id &&
      p.deviceId === activeDevice.id &&
      includedSources.includes(p.album) &&
      !p.backedUpTo.usb
  );

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 shadow-sm space-y-3">
      {/* Clean Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center space-x-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center border transition ${
              destination.isMounted
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                : 'bg-slate-800 border-slate-700 text-slate-500'
            }`}
          >
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-semibold text-white">
                Clé USB-C
              </h3>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                  destination.isMounted
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {destination.isMounted ? 'Connectée' : 'Déconnectée'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {(destination.capacityGb - destination.usedGb).toFixed(1)} Go libres sur {destination.capacityGb} Go
            </p>
          </div>
        </div>

        {/* Plug / Unplug Button */}
        <button
          onClick={onToggleUsb}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
            destination.isMounted
              ? 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
              : 'bg-emerald-600 text-white hover:bg-emerald-500 font-semibold shadow-sm'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span>{destination.isMounted ? 'Éjecter' : 'Brancher'}</span>
        </button>
      </div>

      {/* When disconnected, allow testing inserting a new/unknown USB-C key */}
      {!destination.isMounted && (
        <div className="pt-2 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="text-slate-400">Tester une autre clé USB-C :</span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onSimulateNewUsb('uninitialized')}
              className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              <PlusCircle className="w-3 h-3 text-amber-400" />
              <span>Clé vierge</span>
            </button>
            <button
              onClick={() => onSimulateNewUsb('foreign')}
              className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              <PlusCircle className="w-3 h-3 text-indigo-400" />
              <span>Clé familiale</span>
            </button>
          </div>
        </div>
      )}

      {/* Sync trigger if pending photos */}
      {destination.isMounted && userPendingPhotos.length > 0 && (
        <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs">
          <span className="text-amber-300 text-[11px]">
            {userPendingPhotos.length} fichier(s) prêt(s) à être copié(s)
          </span>

          <button
            onClick={onTriggerSync}
            disabled={isSyncing}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition shadow-sm"
          >
            {isSyncing ? 'Copie en cours...' : 'Copier sur la clé'}
          </button>
        </div>
      )}
    </div>
  );
};
