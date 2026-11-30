import React, { useState } from 'react';
import { BackupDestination, DestinationType } from '../types/backup';
import { X, Save, HardDrive, Cloud, Server, Globe, Check } from 'lucide-react';

interface DestinationSettingsModalProps {
  destination: BackupDestination | null;
  onClose: () => void;
  onSave: (updated: BackupDestination) => void;
}

export const DestinationSettingsModal: React.FC<DestinationSettingsModalProps> = ({
  destination,
  onClose,
  onSave,
}) => {
  if (!destination) return null;

  const [name, setName] = useState(destination.name);
  const [description, setDescription] = useState(destination.description);
  const [capacityGb, setCapacityGb] = useState(destination.capacityGb);
  const [config, setConfig] = useState({ ...destination.config });
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: BackupDestination = {
      ...destination,
      name,
      description,
      capacityGb,
      config,
    };
    onSave(updated);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            {destination.type === 'usb' && <HardDrive className="w-5 h-5 text-emerald-400" />}
            {destination.type === 'cloud' && <Cloud className="w-5 h-5 text-blue-400" />}
            {destination.type === 'nas' && <Server className="w-5 h-5 text-violet-400" />}
            {destination.type === 'ftp' && <Globe className="w-5 h-5 text-amber-400" />}
            <h3 className="font-bold text-white text-base">
              Configuration : {destination.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Nom affiché</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Capacité totale allouée (Go)
            </label>
            <input
              type="number"
              value={capacityGb}
              onChange={(e) => setCapacityGb(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Type-specific parameters */}
          {destination.type === 'usb' && (
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <span className="font-semibold text-slate-300 block">Paramètres du disque USB</span>
              <div>
                <label className="block text-slate-400 mb-1">Nom du volume (Label)</label>
                <input
                  type="text"
                  value={config.volumeLabel || ''}
                  onChange={(e) => setConfig({ ...config, volumeLabel: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Système de fichiers</label>
                <input
                  type="text"
                  value={config.fileSystem || 'exFAT'}
                  onChange={(e) => setConfig({ ...config, fileSystem: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none font-mono"
                />
              </div>
            </div>
          )}

          {destination.type === 'cloud' && (
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <span className="font-semibold text-slate-300 block">Paramètres Cloud</span>
              <div>
                <label className="block text-slate-400 mb-1">Compte ou e-mail associé</label>
                <input
                  type="text"
                  value={config.cloudAccount || ''}
                  onChange={(e) => setConfig({ ...config, cloudAccount: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Dossier / Coffre Cloud</label>
                <input
                  type="text"
                  value={config.cloudBucket || ''}
                  onChange={(e) => setConfig({ ...config, cloudBucket: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none font-mono"
                />
              </div>
            </div>
          )}

          {destination.type === 'nas' && (
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <span className="font-semibold text-slate-300 block">Paramètres Partage NAS</span>
              <div>
                <label className="block text-slate-400 mb-1">Adresse IP ou nom d'hôte local</label>
                <input
                  type="text"
                  value={config.nasIp || ''}
                  onChange={(e) => setConfig({ ...config, nasIp: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Chemin de partage SMB</label>
                <input
                  type="text"
                  value={config.nasSharePath || ''}
                  onChange={(e) => setConfig({ ...config, nasSharePath: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none font-mono"
                />
              </div>
            </div>
          )}

          {destination.type === 'ftp' && (
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <span className="font-semibold text-slate-300 block">Paramètres Serveur FTP / SFTP</span>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-slate-400 mb-1">Hôte serveur</label>
                  <input
                    type="text"
                    value={config.ftpHost || ''}
                    onChange={(e) => setConfig({ ...config, ftpHost: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Port</label>
                  <input
                    type="number"
                    value={config.ftpPort || 22}
                    onChange={(e) => setConfig({ ...config, ftpPort: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Identifiant d'accès</label>
                <input
                  type="text"
                  value={config.ftpUser || ''}
                  onChange={(e) => setConfig({ ...config, ftpUser: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none font-mono"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-400 hover:text-white transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center space-x-1.5 transition"
            >
              {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saved ? 'Enregistré !' : 'Enregistrer'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
