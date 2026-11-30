import React, { useEffect, useState } from 'react';
import {
  X,
  User,
  Users,
  Smartphone,
  Tablet,
  Camera,
  Plus,
  HardDrive,
  Cloud,
  Server,
  Globe,
  Clock,
  ShieldCheck,
  Check,
  Save,
  Wifi,
  Bell,
  Trash2,
  ChevronDown,
  ChevronRight,
  Sliders,
  ExternalLink,
} from 'lucide-react';
import {
  BackupDestination,
  DestinationType,
  MobilePhotoSource,
  ScheduleConfig,
  UserDevice,
  UserProfile,
} from '../types/backup';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserProfile[];
  devices: UserDevice[];
  destinations: BackupDestination[];
  schedule: ScheduleConfig;
  activeUserId: string;
  onSelectUser: (userId: string) => void;
  onAddUser: (user: UserProfile) => void;
  onAddDevice: (device: UserDevice) => void;
  onUpdateDestination: (dest: BackupDestination) => void;
  onUpdateSchedule: (schedule: ScheduleConfig) => void;
  onForgetUsbVault?: (uuid: string) => void;
  initialTab?: 'account' | 'destinations' | 'schedule';
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  onClose,
  users,
  devices,
  destinations,
  schedule,
  activeUserId,
  onSelectUser,
  onAddUser,
  onAddDevice,
  onUpdateDestination,
  onUpdateSchedule,
  onForgetUsbVault,
  initialTab = 'account',
}) => {
  const [activeDrawerTab, setActiveDrawerTab] = useState<'account' | 'destinations' | 'schedule'>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveDrawerTab(initialTab);
    }
  }, [isOpen, initialTab]);
  const [openDestAccordion, setOpenDestAccordion] = useState<DestinationType | null>('usb');

  // New user form state
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState('Membre');

  // New device form state
  const [showAddDevice, setShowAddDevice] = useState(false);
  const [newDevName, setNewDevName] = useState('');
  const [newDevType, setNewDevType] = useState<UserDevice['type']>('smartphone');

  // Notification of saved changes
  const [savedBadge, setSavedBadge] = useState<string | null>(null);

  if (!isOpen) return null;

  const activeUser = users.find((u) => u.id === activeUserId) || users[0];
  const userDevices = devices.filter((d) => d.userId === activeUserId);

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim()) return;

    const slug = newUserName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
    const created: UserProfile = {
      id: 'user-' + Date.now(),
      name: newUserName,
      role: newUserRole,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      color: 'cyan',
      slug: slug || 'utilisateur',
      totalPhotos: 0,
      totalSizeMb: 0,
    };

    onAddUser(created);
    setNewUserName('');
    setShowAddUser(false);
    triggerSaved('Utilisateur créé avec son dossier dédié');
  };

  const handleCreateDevice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDevName.trim()) return;

    const slug = newDevName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
    const created: UserDevice = {
      id: 'dev-' + Date.now(),
      userId: activeUserId,
      name: newDevName,
      type: newDevType,
      model: newDevName,
      slug: slug || 'appareil',
      iconName: newDevType === 'tablet' ? 'Tablet' : 'Smartphone',
      os: 'Dernière version',
      lastConnected: 'À l’instant',
      autoSyncOnPlug: true,
      totalPhotos: 0,
      storageMb: 0,
    };

    onAddDevice(created);
    setNewDevName('');
    setShowAddDevice(false);
    triggerSaved('Nouvel appareil associé');
  };

  const triggerSaved = (msg: string) => {
    setSavedBadge(msg);
    setTimeout(() => setSavedBadge(null), 2500);
  };

  const updateDestinationConfig = (
    dest: BackupDestination,
    field: string,
    value: any
  ) => {
    const updated: BackupDestination = {
      ...dest,
      config: {
        ...dest.config,
        [field]: value,
      },
    };
    onUpdateDestination(updated);
    triggerSaved(`Paramètres ${dest.name} mis à jour`);
  };

  const updateDestinationCapacity = (dest: BackupDestination, cap: number) => {
    const updated: BackupDestination = {
      ...dest,
      capacityGb: cap,
    };
    onUpdateDestination(updated);
    triggerSaved('Capacité mise à jour');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      {/* Slide-out Drawer Panel */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-slate-900 border-l border-slate-800 text-slate-100 flex flex-col shadow-2xl">
          {/* Drawer Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
            <div>
              <h2 className="text-base font-bold text-white">Gestion & Paramètres</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Comptes, appareils et configuration des destinations
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Feedback Toast */}
          {savedBadge && (
            <div className="mx-4 mt-3 p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center space-x-2 animate-fade-in">
              <Check className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{savedBadge}</span>
            </div>
          )}

          {/* Drawer Tabs */}
          <div className="flex border-b border-slate-800 bg-slate-950/40 px-4 text-xs font-medium">
            <button
              onClick={() => setActiveDrawerTab('account')}
              className={`py-3 px-3 border-b-2 transition ${
                activeDrawerTab === 'account'
                  ? 'border-indigo-500 text-indigo-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              👤 Profils & Appareils
            </button>
            <button
              onClick={() => setActiveDrawerTab('destinations')}
              className={`py-3 px-3 border-b-2 transition ${
                activeDrawerTab === 'destinations'
                  ? 'border-indigo-500 text-indigo-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              ⚙️ Destinations (4)
            </button>
            <button
              onClick={() => setActiveDrawerTab('schedule')}
              className={`py-3 px-3 border-b-2 transition ${
                activeDrawerTab === 'schedule'
                  ? 'border-indigo-500 text-indigo-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              ⏱ Automatisation
            </button>
          </div>

          {/* Drawer Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {/* TAB 1: USERS & DEVICES */}
            {activeDrawerTab === 'account' && (
              <div className="space-y-6">
                {/* Active User Card */}
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                    Profil en cours d'utilisation
                  </span>
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img
                        src={activeUser.avatar}
                        alt={activeUser.name}
                        className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-500"
                      />
                      <div>
                        <h3 className="font-bold text-white text-sm">{activeUser.name}</h3>
                        <p className="text-xs text-slate-400">{activeUser.role}</p>
                        <p className="font-mono text-[11px] text-emerald-400 mt-0.5">
                          /Utilisateurs/{activeUser.slug}/
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Switch User */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Tous les Utilisateurs du Support
                    </span>
                    <button
                      onClick={() => setShowAddUser(!showAddUser)}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Ajouter</span>
                    </button>
                  </div>

                  {/* Add User inline form */}
                  {showAddUser && (
                    <form
                      onSubmit={handleCreateUser}
                      className="p-3.5 mb-3 rounded-xl bg-slate-950 border border-indigo-500/40 space-y-2.5 text-xs"
                    >
                      <div>
                        <label className="text-slate-300 block mb-1">Nom / Prénom</label>
                        <input
                          type="text"
                          required
                          placeholder="Ex : Julie, Camille..."
                          value={newUserName}
                          onChange={(e) => setNewUserName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                        />
                      </div>
                      <div className="flex justify-end space-x-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setShowAddUser(false)}
                          className="px-2.5 py-1 text-slate-400 hover:text-white"
                        >
                          Annuler
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold"
                        >
                          Créer
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Users List */}
                  <div className="space-y-2">
                    {users.map((u) => {
                      const isCur = u.id === activeUserId;
                      return (
                        <div
                          key={u.id}
                          onClick={() => onSelectUser(u.id)}
                          className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                            isCur
                              ? 'bg-indigo-950/40 border-indigo-500/60 text-white'
                              : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <img
                              src={u.avatar}
                              alt={u.name}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                            <div>
                              <span className="font-semibold text-xs block">{u.name}</span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                /{u.slug}/
                              </span>
                            </div>
                          </div>

                          {isCur ? (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 font-semibold">
                              Actif
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-500 hover:text-slate-300">
                              Basculer
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Devices for Active User */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Appareils de {activeUser.name}
                    </span>
                    <button
                      onClick={() => setShowAddDevice(!showAddDevice)}
                      className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center space-x-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Ajouter un appareil</span>
                    </button>
                  </div>

                  {showAddDevice && (
                    <form
                      onSubmit={handleCreateDevice}
                      className="p-3.5 mb-3 rounded-xl bg-slate-950 border border-sky-500/40 space-y-2.5 text-xs"
                    >
                      <div>
                        <label className="text-slate-300 block mb-1">Nom de l'appareil</label>
                        <input
                          type="text"
                          required
                          placeholder="Ex : iPhone 16, Sony A7C, DJI Pocket..."
                          value={newDevName}
                          onChange={(e) => setNewDevName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                        />
                      </div>
                      <div>
                        <label className="text-slate-300 block mb-1">Type</label>
                        <select
                          value={newDevType}
                          onChange={(e) => setNewDevType(e.target.value as any)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                        >
                          <option value="smartphone">Smartphone (iPhone, Galaxy, Pixel...)</option>
                          <option value="tablet">Tablette (iPad, Galaxy Tab...)</option>
                        </select>
                      </div>
                      <div className="flex justify-end space-x-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setShowAddDevice(false)}
                          className="px-2.5 py-1 text-slate-400 hover:text-white"
                        >
                          Annuler
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-semibold"
                        >
                          Enregistrer
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2">
                    {userDevices.map((dev) => (
                      <div
                        key={dev.id}
                        className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-2.5">
                          {dev.type === 'tablet' ? (
                            <Tablet className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Smartphone className="w-4 h-4 text-sky-400" />
                          )}
                          <div>
                            <span className="font-semibold text-xs text-slate-200 block">
                              {dev.name}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              /{dev.slug}/
                            </span>
                          </div>
                        </div>

                        <span className="text-[10px] text-slate-500 font-mono">
                          {dev.totalPhotos} photos
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CENTRALIZED DESTINATIONS SETTINGS */}
            {activeDrawerTab === 'destinations' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Configurez ici l'ensemble de vos 4 destinations sans dispersion d'engrenages dans l'interface.
                </p>

                {destinations.map((dest) => {
                  const isOpen = openDestAccordion === dest.type;
                  return (
                    <div
                      key={dest.id}
                      className="rounded-2xl border border-slate-800 bg-slate-950/60 overflow-hidden"
                    >
                      <button
                        onClick={() => setOpenDestAccordion(isOpen ? null : dest.type)}
                        className="w-full p-4 flex items-center justify-between hover:bg-slate-800/40 transition text-left"
                      >
                        <div className="flex items-center space-x-3">
                          {dest.type === 'usb' && <HardDrive className="w-5 h-5 text-emerald-400" />}
                          {dest.type === 'cloud' && <Cloud className="w-5 h-5 text-blue-400" />}
                          {dest.type === 'nas' && <Server className="w-5 h-5 text-violet-400" />}
                          {dest.type === 'ftp' && <Globe className="w-5 h-5 text-amber-400" />}
                          <div>
                            <h4 className="font-semibold text-xs text-slate-100">{dest.name}</h4>
                            <span className="text-[10px] text-slate-400">
                              {dest.usedGb} Go / {dest.capacityGb} Go alloués
                            </span>
                          </div>
                        </div>
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="p-4 pt-1 border-t border-slate-800/80 space-y-3 text-xs">
                          {/* Capacity */}
                          <div>
                            <label className="text-slate-400 block mb-1">Capacité allouée (Go)</label>
                            <input
                              type="number"
                              value={dest.capacityGb}
                              onChange={(e) => updateDestinationCapacity(dest, Number(e.target.value))}
                              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
                            />
                          </div>

                          {/* Specifics */}
                          {dest.type === 'usb' && (
                            <>
                              <div>
                                <label className="text-slate-400 block mb-1">Label du Volume</label>
                                <input
                                  type="text"
                                  value={dest.config.volumeLabel || ''}
                                  onChange={(e) => updateDestinationConfig(dest, 'volumeLabel', e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
                                />
                              </div>
                              <div>
                                <label className="text-slate-400 block mb-1">Système de fichiers</label>
                                <input
                                  type="text"
                                  value={dest.config.fileSystem || 'exFAT'}
                                  onChange={(e) => updateDestinationConfig(dest, 'fileSystem', e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
                                />
                              </div>
                              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-slate-400">Authentification support :</span>
                                  <span className="text-emerald-400 font-semibold">Vérifiée</span>
                                </div>
                                <div className="text-[10px] text-slate-500 font-mono break-all">
                                  UUID : {dest.config.vaultUuid || 'vault-9b1e-4c7b-8d2f-92a'}
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  Fichier manifeste : {dest.config.manifestPath || '/.omnibackup/vault.json'}
                                </div>
                                {onForgetUsbVault && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onForgetUsbVault(dest.config.vaultUuid || 'vault-9b1e-4c7b-8d2f-92a');
                                      triggerSaved('Clé dissociée de cet appareil');
                                    }}
                                    className="w-full mt-1 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/40 border border-rose-500/30 text-rose-300 font-medium transition"
                                  >
                                    Dissocier cette clé (oublier)
                                  </button>
                                )}
                              </div>
                            </>
                          )}

                          {dest.type === 'cloud' && (
                            <>
                              <div>
                                <label className="text-slate-400 block mb-1">Compte ou e-mail</label>
                                <input
                                  type="text"
                                  value={dest.config.cloudAccount || ''}
                                  onChange={(e) => updateDestinationConfig(dest, 'cloudAccount', e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                                />
                              </div>
                              <div>
                                <label className="text-slate-400 block mb-1">Coffre / Bucket</label>
                                <input
                                  type="text"
                                  value={dest.config.cloudBucket || ''}
                                  onChange={(e) => updateDestinationConfig(dest, 'cloudBucket', e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
                                />
                              </div>
                            </>
                          )}

                          {dest.type === 'nas' && (
                            <>
                              <div>
                                <label className="text-slate-400 block mb-1">Adresse IP NAS</label>
                                <input
                                  type="text"
                                  value={dest.config.nasIp || ''}
                                  onChange={(e) => updateDestinationConfig(dest, 'nasIp', e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
                                />
                              </div>
                              <div>
                                <label className="text-slate-400 block mb-1">Chemin SMB</label>
                                <input
                                  type="text"
                                  value={dest.config.nasSharePath || ''}
                                  onChange={(e) => updateDestinationConfig(dest, 'nasSharePath', e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
                                />
                              </div>
                            </>
                          )}

                          {dest.type === 'ftp' && (
                            <>
                              <div className="grid grid-cols-3 gap-2">
                                <div className="col-span-2">
                                  <label className="text-slate-400 block mb-1">Serveur Hôte</label>
                                  <input
                                    type="text"
                                    value={dest.config.ftpHost || ''}
                                    onChange={(e) => updateDestinationConfig(dest, 'ftpHost', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
                                  />
                                </div>
                                <div>
                                  <label className="text-slate-400 block mb-1">Port</label>
                                  <input
                                    type="number"
                                    value={dest.config.ftpPort || 22}
                                    onChange={(e) => updateDestinationConfig(dest, 'ftpPort', Number(e.target.value))}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="text-slate-400 block mb-1">Utilisateur SFTP</label>
                                <input
                                  type="text"
                                  value={dest.config.ftpUser || ''}
                                  onChange={(e) => updateDestinationConfig(dest, 'ftpUser', e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
                                />
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 3: SCHEDULE & PREFERENCES */}
            {activeDrawerTab === 'schedule' && (
              <div className="space-y-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-200 block">
                      Planification automatique
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Exécute la sauvegarde en tâche de fond
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={schedule.enabled}
                    onChange={(e) => {
                      onUpdateSchedule({ ...schedule, enabled: e.target.checked });
                      triggerSaved('Planification mise à jour');
                    }}
                    className="rounded bg-slate-900 border-slate-700 text-indigo-600 h-4 w-4"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <label className="font-semibold text-slate-200 block">
                    Intervalle de répétition
                  </label>
                  <select
                    value={schedule.intervalMinutes}
                    onChange={(e) => {
                      onUpdateSchedule({
                        ...schedule,
                        intervalMinutes: Number(e.target.value),
                      });
                      triggerSaved('Fréquence modifiée');
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                  >
                    <option value={15}>Toutes les 15 minutes</option>
                    <option value={60}>Toutes les 60 minutes (1 heure)</option>
                    <option value={240}>Toutes les 4 heures</option>
                    <option value={720}>Toutes les 12 heures</option>
                    <option value={1440}>Quotidien (24 heures)</option>
                  </select>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-200 block">
                      Détection automatique USB
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Synchronise dès l'insertion du support externe
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={schedule.autoSyncOnUsbPlug}
                    onChange={(e) => {
                      onUpdateSchedule({ ...schedule, autoSyncOnUsbPlug: e.target.checked });
                      triggerSaved('Détection USB mise à jour');
                    }}
                    className="rounded bg-slate-900 border-slate-700 text-indigo-600 h-4 w-4"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-200 block">
                      Mode Voyage (File d’attente Wi-Fi)
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Sauvegarde sur USB-C et diffère Cloud/NAS/FTP au retour Wi-Fi
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={schedule.travelMode}
                    onChange={(e) => {
                      onUpdateSchedule({ ...schedule, travelMode: e.target.checked });
                      triggerSaved('Mode Voyage mis à jour');
                    }}
                    className="rounded bg-slate-900 border-slate-700 text-indigo-600 h-4 w-4"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-200 block">
                      Vérification checksum SHA-256
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Garantit la déduplication et la reprise sur coupure
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={schedule.verifyChecksums}
                    onChange={(e) => {
                      onUpdateSchedule({ ...schedule, verifyChecksums: e.target.checked });
                      triggerSaved('Intégrité SHA-256 mise à jour');
                    }}
                    className="rounded bg-slate-900 border-slate-700 text-indigo-600 h-4 w-4"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <span className="font-semibold text-slate-200 block">
                    Sources mobiles sauvegardées
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(['Pellicule', 'Favoris', 'Captures', 'WhatsApp', 'Téléchargements'] as MobilePhotoSource[]).map((src) => {
                      const included = (schedule.includedSources || ['Pellicule', 'Favoris']).includes(src);
                      return (
                        <button
                          key={src}
                          type="button"
                          onClick={() => {
                            const cur = schedule.includedSources || ['Pellicule', 'Favoris'];
                            const next = included
                              ? cur.length > 1
                                ? cur.filter((s) => s !== src)
                                : cur
                              : [...cur, src];
                            onUpdateSchedule({ ...schedule, includedSources: next });
                            triggerSaved('Sources mobiles mises à jour');
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                            included
                              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                              : 'bg-slate-900 border-slate-800 text-slate-500'
                          }`}
                        >
                          {included ? '✓ ' : ''}{src}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Drawer Footer */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex justify-between items-center text-xs text-slate-500">
            <span>OmniBackup v1.2</span>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
