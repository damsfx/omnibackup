import React, { useState } from 'react';
import { UserProfile, UserDevice } from '../types/backup';
import { User, Smartphone, Camera, X, Plus, ShieldCheck } from 'lucide-react';

interface UserDeviceModalProps {
  isOpen: boolean;
  mode: 'user' | 'device';
  onClose: () => void;
  users: UserProfile[];
  activeUserId: string;
  onAddUser: (user: UserProfile) => void;
  onAddDevice: (device: UserDevice) => void;
}

export const UserDeviceModal: React.FC<UserDeviceModalProps> = ({
  isOpen,
  mode,
  onClose,
  users,
  activeUserId,
  onAddUser,
  onAddDevice,
}) => {
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('Membre');
  const [deviceName, setDeviceName] = useState('');
  const [deviceType, setDeviceType] = useState<UserDevice['type']>('smartphone');
  const [deviceModel, setDeviceModel] = useState('');
  const [targetUserId, setTargetUserId] = useState(activeUserId);

  if (!isOpen) return null;

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) return;

    const slug = userName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
    const newUser: UserProfile = {
      id: 'user-' + Date.now(),
      name: userName,
      role: userRole,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      color: 'cyan',
      slug: slug || 'nouvel-utilisateur',
      totalPhotos: 0,
      totalSizeMb: 0,
    };

    onAddUser(newUser);
    onClose();
  };

  const handleCreateDevice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deviceName.trim()) return;

    const slug = deviceName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
    const newDevice: UserDevice = {
      id: 'dev-' + Date.now(),
      userId: targetUserId,
      name: deviceName,
      type: deviceType,
      model: deviceModel || deviceName,
      slug: slug || 'appareil',
      iconName: deviceType === 'tablet' ? 'Tablet' : 'Smartphone',
      os: 'Dernière version',
      lastConnected: 'À l’instant',
      autoSyncOnPlug: true,
      totalPhotos: 0,
      storageMb: 0,
    };

    onAddDevice(newDevice);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            {mode === 'user' ? (
              <User className="w-5 h-5 text-indigo-400" />
            ) : (
              <Smartphone className="w-5 h-5 text-sky-400" />
            )}
            <h3 className="font-bold text-white text-base">
              {mode === 'user' ? 'Ajouter un utilisateur' : 'Associer un nouvel appareil'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === 'user' ? (
          <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Nom complet ou surnom
              </label>
              <input
                type="text"
                required
                placeholder="Ex : Camille, Grand-mère, Famille..."
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Rôle</label>
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="Administrateur">Administrateur</option>
                <option value="Membre">Membre de la famille</option>
                <option value="Invité">Invité temporaire</option>
              </select>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <span className="font-semibold text-indigo-300 block">Dossier créé sur le support USB :</span>
              <span className="font-mono text-emerald-400">
                /Utilisateurs/{userName ? userName.toLowerCase().replace(/[^a-z0-9]/g, '-') : '[nom]'}/
              </span>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition"
              >
                Créer l'utilisateur
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleCreateDevice} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Utilisateur propriétaire
              </label>
              <select
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Nom de l'appareil</label>
              <input
                type="text"
                required
                placeholder="Ex : iPhone 16 Pro, Sony A7 IV, DJI Osmo..."
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Type d'équipement</label>
              <select
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value as UserDevice['type'])}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="smartphone">Smartphone (iPhone, Samsung Galaxy, Pixel...)</option>
                <option value="tablet">Tablette (iPad, Galaxy Tab...)</option>
              </select>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition"
              >
                Enregistrer l'appareil
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
