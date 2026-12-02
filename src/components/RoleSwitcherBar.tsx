import React from 'react';
import { RotateCcw, Database, FileSpreadsheet } from 'lucide-react';
import { useSimm } from '../context/SimmContext';
import { RoleId } from '../types/simm';

const ROLE_OPTIONS: { id: RoleId; label: string }[] = [
  { id: 'publik', label: '1. Website Publik & PPDB' },
  { id: 'kepala_sekolah', label: '2. Kepala Sekolah' },
  { id: 'tata_usaha', label: '3. Tata Usaha' },
  { id: 'guru_piket', label: '4. Guru Piket' },
  { id: 'wali_kelas', label: '5. Wali Kelas' },
  { id: 'guru_mapel', label: '6. Guru Mapel' },
  { id: 'orang_tua', label: '7. Orang Tua' },
  { id: 'siswa', label: '8. Siswa' },
];

export const RoleSwitcherBar: React.FC = () => {
  const {
    activeRole,
    setActiveRole,
    resetDemoData,
    supabaseReady,
    sheetsConnected,
    openDatabaseModal,
  } = useSimm();

  return (
    <div className="no-print bg-[#0F172A] text-white border-b border-slate-800">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 max-w-full">
          <span className="text-xs font-semibold text-slate-300 whitespace-nowrap shrink-0 mr-1">
            Peran Demo:
          </span>
          <div className="flex items-center gap-1.5">
            {ROLE_OPTIONS.map((role) => {
              const active = activeRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setActiveRole(role.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0EA5E9] text-white shadow-sm'
                      : 'bg-slate-800/80 text-slate-200 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {role.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openDatabaseModal('sheets')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              sheetsConnected
                ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900'
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 hover:text-white'
            }`}
            title="Database Utama: Google Spreadsheet (Tanpa Login Google)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">
              {sheetsConnected ? 'Sheets: Terhubung' : 'Hubungkan Sheets'}
            </span>
            <span
              className={`w-2 h-2 rounded-full ${
                sheetsConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => openDatabaseModal('config')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              supabaseReady
                ? 'bg-sky-900/70 border-sky-500/40 text-sky-200 hover:bg-sky-800/80'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
            title="Backup Database ke Supabase"
          >
            <Database className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Backup Supabase</span>
          </button>

          <button
            type="button"
            onClick={resetDemoData}
            title="Kembalikan seluruh data contoh ke kondisi awal"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Atur Ulang Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};
