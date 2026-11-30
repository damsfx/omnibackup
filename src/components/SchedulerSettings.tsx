import React from 'react';
import {
  Clock,
  Calendar,
  Zap,
  Wifi,
  BatteryCharging,
  Smartphone,
  Plane,
} from 'lucide-react';
import { ScheduleConfig } from '../types/backup';

interface SchedulerSettingsProps {
  schedule: ScheduleConfig;
  onUpdateSchedule: (updated: ScheduleConfig) => void;
  secondsToNextRun: number;
  onForceRun: () => void;
  isSyncing: boolean;
}

export const SchedulerSettings: React.FC<SchedulerSettingsProps> = ({
  schedule,
  onUpdateSchedule,
  secondsToNextRun,
  onForceRun,
  isSyncing,
}) => {
  const intervals = [
    { label: 'Toutes les 15 minutes', value: 15 },
    { label: 'Toutes les heures (Recommandé)', value: 60 },
    { label: 'Toutes les 4 heures', value: 240 },
    { label: 'Quotidien (la nuit)', value: 1440 },
  ];

  const formatCountdown = (totalSec: number) => {
    if (totalSec <= 0) return 'Imminent...';
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m ${String(secs).padStart(2, '0')}s`;
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Top Mobile Status Card */}
      <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Planification Mobile Intelligente
              </h3>
              <p className="text-xs text-slate-300">
                Protège vos photos en tâche de fond sur smartphone et tablette.
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={schedule.enabled}
              onChange={(e) => onUpdateSchedule({ ...schedule, enabled: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-10 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
          </label>
        </div>

        {/* Live Countdown and Test Button */}
        <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              Prochaine synchro automatique dans
            </span>
            <span className="text-lg font-mono font-bold text-indigo-300">
              {schedule.enabled ? formatCountdown(secondsToNextRun) : 'En pause'}
            </span>
          </div>

          <button
            onClick={onForceRun}
            disabled={isSyncing}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition"
          >
            {isSyncing ? 'En cours...' : 'Lancer maintenant'}
          </button>
        </div>
      </div>

      {/* Mobile Constraints: Battery & Data Saver */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 sm:p-5 space-y-3">
        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-1.5">
          <Smartphone className="w-4 h-4 text-sky-400" />
          <span>Règles de Préservation Mobile</span>
        </h4>

        {/* Wi-Fi only */}
        <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="text-xs font-semibold text-slate-200 block">
                Wi-Fi uniquement (Économiseur 4G/5G)
              </span>
              <span className="text-[11px] text-slate-400">
                Ne consomme jamais le forfait mobile pour le Cloud et le NAS.
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={schedule.wifiOnly}
            onChange={(e) => onUpdateSchedule({ ...schedule, wifiOnly: e.target.checked })}
            className="rounded bg-slate-900 border-slate-700 text-indigo-600 h-4 w-4"
          />
        </div>

        {/* Travel Mode / Wi-Fi Queue */}
        <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Plane className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <span className="text-xs font-semibold text-slate-200 block">
                Mode Voyage (File d’attente Wi-Fi)
              </span>
              <span className="text-[11px] text-slate-400">
                Copie sur USB-C immédiatement et diffère Cloud/NAS/SFTP au retour Wi-Fi.
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={schedule.travelMode}
            onChange={(e) => onUpdateSchedule({ ...schedule, travelMode: e.target.checked })}
            className="rounded bg-slate-900 border-slate-700 text-indigo-600 h-4 w-4"
          />
        </div>

        {/* Only when charging */}
        <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <BatteryCharging className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <span className="text-xs font-semibold text-slate-200 block">
                Uniquement sur chargeur secteur
              </span>
              <span className="text-[11px] text-slate-400">
                Sauvegarde la nuit sans décharger la batterie du smartphone.
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={schedule.onlyWhenCharging}
            onChange={(e) =>
              onUpdateSchedule({ ...schedule, onlyWhenCharging: e.target.checked })
            }
            className="rounded bg-slate-900 border-slate-700 text-indigo-600 h-4 w-4"
          />
        </div>

        {/* Auto-sync on USB-C plug */}
        <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Zap className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="text-xs font-semibold text-slate-200 block">
                Synchroniser à l'insertion de la clé USB-C
              </span>
              <span className="text-[11px] text-slate-400">
                Déclenche la copie dès que la clé OTG est branchée au téléphone.
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={schedule.autoSyncOnUsbPlug}
            onChange={(e) =>
              onUpdateSchedule({ ...schedule, autoSyncOnUsbPlug: e.target.checked })
            }
            className="rounded bg-slate-900 border-slate-700 text-indigo-600 h-4 w-4"
          />
        </div>
      </div>

      {/* Interval choice */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 sm:p-5 space-y-3">
        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-1.5">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <span>Fréquence du cycle automatique</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {intervals.map((item) => (
            <label
              key={item.value}
              className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                schedule.intervalMinutes === item.value
                  ? 'bg-indigo-600/20 border-indigo-500/50 text-white'
                  : 'bg-slate-950/50 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="interval"
                  checked={schedule.intervalMinutes === item.value}
                  onChange={() => onUpdateSchedule({ ...schedule, intervalMinutes: item.value })}
                  className="text-indigo-600"
                />
                <span className="text-xs font-medium">{item.label}</span>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};
