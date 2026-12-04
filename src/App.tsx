/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SidebarNavigation } from './components/SidebarNavigation';
import { SimmProvider, useSimm } from './context/SimmContext';
import { GuruMapelPortal } from './portals/GuruMapelPortal';
import { GuruPiketPortal } from './portals/GuruPiketPortal';
import { KepalaSekolahPortal } from './portals/KepalaSekolahPortal';
import { OrangTuaPortal } from './portals/OrangTuaPortal';
import { PpdbPortal } from './portals/PpdbPortal';
import { LoginPortal } from './portals/LoginPortal';
import { PublicWebsitePortal } from './portals/PublicWebsitePortal';
import { SiswaPortal } from './portals/SiswaPortal';
import { TataUsahaPortal } from './portals/TataUsahaPortal';
import { WaliKelasPortal } from './portals/WaliKelasPortal';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kendala saat menampilkan halaman.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-lg p-6 text-center space-y-4">
            <h1 className="text-lg font-bold text-[#0F172A]">Terjadi Gangguan Tampilan</h1>
            <p className="text-sm text-slate-600 leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#123B66] hover:bg-[#0D2B4B] text-white text-sm font-semibold cursor-pointer"
            >
              Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const SimmWorkspace: React.FC = () => {
  const {
    activeRole,
    currentUser,
    toastMessage,
  } = useSimm();

  const renderActivePortal = () => {
    if (activeRole === 'publik') return <PublicWebsitePortal />;
    if (activeRole === 'login') return <LoginPortal />;
    if (activeRole === 'ppdb') return <PpdbPortal />;

    if (!currentUser) {
      return <LoginPortal />;
    }

    switch (activeRole) {
      case 'kepala_sekolah':
        return <KepalaSekolahPortal />;
      case 'tata_usaha':
        return <TataUsahaPortal />;
      case 'guru_piket':
        return <GuruPiketPortal />;
      case 'wali_kelas':
        return <WaliKelasPortal />;
      case 'guru_mapel':
        return <GuruMapelPortal />;
      case 'orang_tua':
        return <OrangTuaPortal />;
      case 'siswa':
        return <SiswaPortal />;
    }
  };

  return (
    <SidebarNavigation>
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
        <main>{renderActivePortal()}</main>

        {toastMessage && (
          <div
            role="status"
            className="no-print fixed bottom-20 lg:bottom-5 left-4 right-4 lg:left-auto lg:right-5 z-50 max-w-md mx-auto lg:mx-0 bg-[#0F172A] text-white px-4 py-3 rounded-2xl lg:rounded-xl shadow-lg border border-slate-700 flex items-start gap-2.5 text-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-[#0EA5E9] shrink-0 mt-0.5" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </SidebarNavigation>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <SimmProvider>
        <SimmWorkspace />
      </SimmProvider>
    </AppErrorBoundary>
  );
}
