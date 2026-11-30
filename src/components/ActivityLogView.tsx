import React, { useState } from 'react';
import { BackupLogEntry, DestinationType } from '../types/backup';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Info,
  HardDrive,
  Cloud,
  Server,
  Globe,
  Trash2,
  Download,
  Filter,
  Search,
} from 'lucide-react';
import { BackupService } from '../services/backupEngine';

interface ActivityLogViewProps {
  logs: BackupLogEntry[];
  onLogsCleared: () => void;
}

export const ActivityLogView: React.FC<ActivityLogViewProps> = ({ logs, onLogsCleared }) => {
  const [filterDest, setFilterDest] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filtered = logs.filter((log) => {
    if (filterDest !== 'all' && log.destination !== filterDest) return false;
    if (filterStatus !== 'all' && log.status !== filterStatus) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchMsg = log.message.toLowerCase().includes(q);
      const matchDetails = log.details?.toLowerCase().includes(q) || false;
      const matchUser = log.userName.toLowerCase().includes(q);
      if (!matchMsg && !matchDetails && !matchUser) return false;
    }
    return true;
  });

  const exportLogsAsText = () => {
    const content = logs
      .map(
        (l) =>
          `[${l.timestamp}] [${l.destination.toUpperCase()}] [${l.userName} > ${l.deviceName}] [${l.status.toUpperCase()}]: ${l.message} ${
            l.details ? `(${l.details})` : ''
          }`
      )
      .join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `omnibackup_audit_log_${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getStatusIcon = (status: BackupLogEntry['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />;
      case 'error':
        return <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-sky-400 shrink-0" />;
    }
  };

  const getDestIcon = (dest: DestinationType) => {
    switch (dest) {
      case 'usb':
        return <HardDrive className="w-3.5 h-3.5 text-emerald-400" />;
      case 'cloud':
        return <Cloud className="w-3.5 h-3.5 text-blue-400" />;
      case 'nas':
        return <Server className="w-3.5 h-3.5 text-violet-400" />;
      case 'ftp':
        return <Globe className="w-3.5 h-3.5 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters & Actions Bar */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Destination Selector */}
          <select
            value={filterDest}
            onChange={(e) => setFilterDest(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none"
          >
            <option value="all">Toutes les destinations</option>
            <option value="usb">Support USB</option>
            <option value="cloud">Cloud</option>
            <option value="nas">NAS Réseau</option>
            <option value="ftp">FTP</option>
          </select>

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none"
          >
            <option value="all">Tous les états</option>
            <option value="success">Succès uniquement</option>
            <option value="info">Informations</option>
            <option value="warning">Avertissements</option>
          </select>

          {/* Search box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Rechercher fichier, utilisateur..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-xl pl-8 pr-3 py-1.5 focus:outline-none placeholder-slate-500 w-48 sm:w-64"
            />
          </div>
        </div>

        {/* Right buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={exportLogsAsText}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exporter audit .txt</span>
          </button>
          <button
            onClick={() => {
              BackupService.clearLogs();
              onLogsCleared();
            }}
            className="p-1.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
            title="Effacer le journal"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Logs Table / Feed */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs">
            Aucun événement ne correspond aux filtres sélectionnés.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80 font-mono text-xs">
            {filtered.map((log) => {
              const timeStr = new Date(log.timestamp).toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              });

              return (
                <div
                  key={log.id}
                  className="p-3.5 hover:bg-slate-800/50 transition flex items-start space-x-3"
                >
                  <div className="mt-0.5">{getStatusIcon(log.status)}</div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-slate-400 text-[11px]">{timeStr}</span>
                      <span className="flex items-center space-x-1 px-1.5 py-0.2 rounded bg-slate-800 text-[10px] text-slate-300">
                        {getDestIcon(log.destination)}
                        <span className="uppercase">{log.destination}</span>
                      </span>
                      <span className="text-indigo-400 font-sans text-xs font-semibold">
                        {log.userName}
                      </span>
                      <span className="text-slate-500 text-[10px]">({log.deviceName})</span>
                    </div>

                    <p className="text-slate-200 text-xs font-sans font-medium">{log.message}</p>
                    {log.details && (
                      <p className="text-slate-400 text-[11px] mt-0.5 break-all">{log.details}</p>
                    )}
                  </div>

                  {log.bytesTransferredMb && (
                    <div className="text-right shrink-0">
                      <span className="text-[11px] text-emerald-400 font-bold block">
                        +{log.bytesTransferredMb} Mo
                      </span>
                      {log.durationMs && (
                        <span className="text-[10px] text-slate-500">
                          {(log.durationMs / 1000).toFixed(1)}s
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
