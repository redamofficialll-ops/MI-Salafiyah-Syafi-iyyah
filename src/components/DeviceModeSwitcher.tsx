import React from 'react';
import { Laptop, Smartphone, MonitorSmartphone } from 'lucide-react';
import { useSimm } from '../context/SimmContext';
import { DeviceViewMode } from '../utils/devicePlatform';

interface DeviceModeSwitcherProps {
  compact?: boolean;
}

export const DeviceModeSwitcher: React.FC<DeviceModeSwitcherProps> = ({ compact = false }) => {
  const { deviceMode, setDeviceMode, isDesktop, showToast } = useSimm();

  const handleSelect = (mode: DeviceViewMode) => {
    setDeviceMode(mode);
    if (mode === 'desktop') {
      showToast('Beralih ke Tampilan Laptop / Komputer (Layar Penuh & Navigasi Lengkap)');
    } else if (mode === 'mobile') {
      showToast('Beralih ke Tampilan Aplikasi HP (Android & iOS Ramah Sentuh)');
    } else {
      showToast('Mode Otomatis: Tampilan akan menyesuaikan layar perangkat');
    }
  };

  if (compact) {
    return (
      <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
        <button
          type="button"
          onClick={() => handleSelect('desktop')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            deviceMode === 'desktop' || (deviceMode === 'auto' && isDesktop)
              ? 'bg-[#123B66] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
          title="Tampilan Khusus Laptop & Komputer"
        >
          <Laptop className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Laptop / PC</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('mobile')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            deviceMode === 'mobile' || (deviceMode === 'auto' && !isDesktop)
              ? 'bg-[#123B66] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
          title="Tampilan Khusus HP Android & iOS"
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">HP (Android/iOS)</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('auto')}
          className={`px-2 py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
            deviceMode === 'auto'
              ? 'bg-sky-100 text-sky-800'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/60'
          }`}
          title="Mode Deteksi Otomatis Sesuai Layar"
        >
          <MonitorSmartphone className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>
    );
  }

  return (
    <div className="no-print bg-[#091D33] text-slate-200 border-b border-[#143254] px-4 py-2">
      <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">Pratinjau Perangkat:</span>
          <span className="text-[11px] font-semibold text-sky-300">
            {isDesktop ? 'Mode Komputer / Laptop Aktif' : 'Mode HP Android / iOS Aktif'}
          </span>
          <span className="hidden md:inline text-slate-500">·</span>
          <span className="hidden md:inline text-[11px] text-slate-400">
            Pilih tampilan di bawah untuk menguji layout laptop atau smartphone kapan saja
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-[#0F2948] p-1 rounded-xl border border-sky-950">
          <button
            type="button"
            onClick={() => handleSelect('desktop')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              deviceMode === 'desktop' || (deviceMode === 'auto' && isDesktop)
                ? 'bg-sky-500 text-white shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>Laptop / Komputer</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect('mobile')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              deviceMode === 'mobile' || (deviceMode === 'auto' && !isDesktop)
                ? 'bg-sky-500 text-white shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>HP Android / iOS</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect('auto')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] transition-all cursor-pointer ${
              deviceMode === 'auto'
                ? 'bg-white/15 text-white font-semibold'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
            title="Deteksi Ukuran Layar Otomatis"
          >
            <MonitorSmartphone className="w-3 h-3" />
            <span className="hidden sm:inline">Otomatis</span>
          </button>
        </div>
      </div>
    </div>
  );
};
