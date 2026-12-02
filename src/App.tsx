/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SidebarNavigation } from './components/SidebarNavigation';
import { SupabaseConnectionModal } from './components/SupabaseConnectionModal';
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

const SimmWorkspace: React.FC = () => {
  const {
    activeRole,
    currentUser,
    toastMessage,
    openSupabaseModal,
    setOpenSupabaseModal,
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

        <SupabaseConnectionModal
          isOpen={openSupabaseModal}
          onClose={() => setOpenSupabaseModal(false)}
        />
      </div>
    </SidebarNavigation>
  );
};

export default function App() {
  return (
    <SimmProvider>
      <SimmWorkspace />
    </SimmProvider>
  );
}
