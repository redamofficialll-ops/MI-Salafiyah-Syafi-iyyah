import React from 'react';

type BadgeTone = 'emerald' | 'amber' | 'rose' | 'slate' | 'navy';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
}

const TONE_MAP: Record<BadgeTone, string> = {
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  rose: 'bg-rose-50 text-rose-800 border-rose-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  navy: 'bg-slate-900 text-white border-slate-900',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label, tone = 'slate' }) => {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border whitespace-nowrap shrink-0 ${TONE_MAP[tone]}`}
    >
      {label}
    </span>
  );
};

export function getToneForAbsensi(status: string): BadgeTone {
  switch (status) {
    case 'Hadir':
      return 'emerald';
    case 'Terlambat':
    case 'Izin':
    case 'Sakit':
      return 'amber';
    case 'Alpha':
      return 'rose';
    default:
      return 'slate';
  }
}

export function getToneForPpdb(status: string): BadgeTone {
  switch (status) {
    case 'Diterima':
    case 'Sudah Masuk Kelas':
      return 'emerald';
    case 'Menunggu Verifikasi':
    case 'Berkas Lengkap':
      return 'amber';
    case 'Ditolak':
      return 'rose';
    default:
      return 'slate';
  }
}
