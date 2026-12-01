import React from 'react';
import { RotateCcw } from 'lucide-react';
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
  const { activeRole, setActiveRole, resetDemoData, supabaseReady } = useSimm();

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

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden xl:inline text-xs text-slate-400 whitespace-nowrap">
            {supabaseReady ? 'Terhubung ke Supabase' : 'Mode Data Lokal Aktif'}
          </span>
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
