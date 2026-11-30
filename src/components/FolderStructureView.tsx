import React, { useState } from 'react';
import {
  Folder,
  FolderOpen,
  FileImage,
  ChevronRight,
  ChevronDown,
  HardDrive,
  Smartphone,
  Tablet,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Zap,
} from 'lucide-react';
import { DestinationType, PhotoItem, UserDevice, UserProfile } from '../types/backup';

interface FolderStructureViewProps {
  users: UserProfile[];
  devices: UserDevice[];
  photos: PhotoItem[];
  destinationType?: DestinationType;
  onOpenAddDevice?: () => void;
  onOpenAddUser?: () => void;
}

export const FolderStructureView: React.FC<FolderStructureViewProps> = ({
  users,
  devices,
  photos,
  destinationType = 'usb',
  onOpenAddDevice,
  onOpenAddUser,
}) => {
  const [selectedDest, setSelectedDest] = useState<DestinationType>(destinationType);
  const [expandedUsers, setExpandedUsers] = useState<Record<string, boolean>>({
    'user-thomas': true,
    'user-sophie': true,
    'user-lucas': true,
  });
  const [expandedDevices, setExpandedDevices] = useState<Record<string, boolean>>({
    'dev-thomas-iphone': true,
    'dev-sophie-galaxy': true,
    'dev-lucas-pixel': true,
  });
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const toggleUser = (userId: string) => {
    setExpandedUsers((prev) => ({ ...prev, [userId]: !prev[userId] }));
  };

  const toggleDevice = (devId: string) => {
    setExpandedDevices((prev) => ({ ...prev, [devId]: !prev[devId] }));
  };

  const getRootPrefix = () => {
    switch (selectedDest) {
      case 'usb':
        return '/stockage/SANDISK_USBC_512G/Utilisateurs';
      case 'cloud':
        return 'cloud://mobile-photos-vault/Utilisateurs';
      case 'nas':
        return '\\\\NAS-FAMILLE\\Mobile_Photos\\Utilisateurs';
      case 'ftp':
        return '/var/mobile_backups/utilisateurs';
    }
  };

  const copyToClipboard = (path: string) => {
    navigator.clipboard?.writeText?.(path);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 2000);
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Simple Header */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-sm font-bold text-white">Contenu de la clé USB-C</h2>
          <p className="text-xs text-slate-400">
            Dossier individuel pour chaque personne et chaque appareil
          </p>
        </div>
      </div>

      {/* Interactive Folder Tree on the USB-C drive */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 sm:p-5 shadow-lg space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <HardDrive className="w-4 h-4 text-emerald-400" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Contenu de la clé USB-C
            </h4>
          </div>

          <div className="text-[11px] text-slate-400">
            {users.length} smartphones & tablettes connectés
          </div>
        </div>

        {/* Tree Root */}
        <div className="font-mono text-xs select-none space-y-2">
          <div className="flex items-center space-x-2 text-slate-300 py-1.5 px-2 rounded-lg bg-slate-950/80 border border-slate-800">
            <HardDrive className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-bold text-slate-100 truncate">{getRootPrefix()}</span>
          </div>

          {/* Users List */}
          <div className="ml-3 pl-3 border-l-2 border-slate-800 space-y-2.5">
            {users.map((user) => {
              const isUserExpanded = expandedUsers[user.id] ?? true;
              const userDevices = devices.filter((d) => d.userId === user.id);
              const userPhotos = photos.filter((p) => p.userId === user.id);
              const userTotalSize = userPhotos.reduce((acc, p) => acc + p.fileSizeMb, 0);

              return (
                <div key={user.id} className="space-y-1.5">
                  {/* User Folder Row */}
                  <div
                    onClick={() => toggleUser(user.id)}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-800/60 cursor-pointer transition"
                  >
                    <div className="flex items-center space-x-2">
                      {isUserExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      {isUserExpanded ? (
                        <FolderOpen className="w-4 h-4 text-indigo-400" />
                      ) : (
                        <Folder className="w-4 h-4 text-indigo-400" />
                      )}
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-5 h-5 rounded-full object-cover"
                      />
                      <span className="font-semibold text-white">/{user.slug}/</span>
                      <span className="font-sans text-[10px] text-slate-400">({user.name})</span>
                    </div>

                    <span className="font-sans text-[10px] text-slate-400">
                      {userPhotos.length} photos
                    </span>
                  </div>

                  {/* Devices within this User */}
                  {isUserExpanded && (
                    <div className="ml-4 pl-3 border-l-2 border-indigo-500/20 space-y-2">
                      {userDevices.map((device) => {
                        const isDevExpanded = expandedDevices[device.id] ?? false;
                        const devicePhotos = userPhotos.filter((p) => p.deviceId === device.id);

                        return (
                          <div key={device.id} className="space-y-1">
                            {/* Device Folder Row */}
                            <div
                              onClick={() => toggleDevice(device.id)}
                              className="flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-800/50 cursor-pointer transition text-[11px]"
                            >
                              <div className="flex items-center space-x-2">
                                {isDevExpanded ? (
                                  <ChevronDown className="w-3 h-3 text-slate-400" />
                                ) : (
                                  <ChevronRight className="w-3 h-3 text-slate-400" />
                                )}
                                {device.type === 'tablet' ? (
                                  <Tablet className="w-3.5 h-3.5 text-sky-400" />
                                ) : (
                                  <Smartphone className="w-3.5 h-3.5 text-sky-400" />
                                )}
                                <span className="font-medium text-slate-200">
                                  /{device.slug}/
                                </span>
                                <span className="font-sans text-[10px] text-slate-400">
                                  ({device.name})
                                </span>
                              </div>

                              <span className="text-[10px] text-slate-400 font-sans">
                                {devicePhotos.length} photos
                              </span>
                            </div>

                            {/* Photos inside this device */}
                            {isDevExpanded && (
                              <div className="ml-4 pl-3 border-l-2 border-sky-500/20 space-y-1 text-[11px]">
                                {devicePhotos.map((photo) => {
                                  const fullPath = `${getRootPrefix()}/${user.slug}/${device.slug}/2026-10/${photo.fileName}`;
                                  return (
                                    <div
                                      key={photo.id}
                                      className="flex items-center justify-between py-1 px-1.5 rounded hover:bg-slate-800/50 transition"
                                    >
                                      <div className="flex items-center space-x-1.5 min-w-0">
                                        <FileImage className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span className="text-slate-300 truncate max-w-[140px] sm:max-w-xs">
                                          {photo.fileName}
                                        </span>
                                      </div>

                                      <div className="flex items-center space-x-2 font-sans shrink-0">
                                        <span className="text-slate-400 text-[10px]">
                                          {photo.fileSizeMb} Mo
                                        </span>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            copyToClipboard(fullPath);
                                          }}
                                          className="text-slate-500 hover:text-white"
                                          title="Copier le chemin"
                                        >
                                          {copiedPath === fullPath ? (
                                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                          ) : (
                                            <Copy className="w-3 h-3" />
                                          )}
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
