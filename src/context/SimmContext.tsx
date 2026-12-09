import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  INITIAL_ABSENSI,
  INITIAL_ACCOUNTS,
  INITIAL_AGENDA,
  INITIAL_BERITA,
  INITIAL_BUKU_TAMU,
  INITIAL_CATATAN_RAPOR,
  INITIAL_DOKUMEN,
  INITIAL_FAQ,
  INITIAL_FASILITAS,
  INITIAL_GALERI,
  INITIAL_GURU_PENGGANTI,
  INITIAL_INFO_LAINNYA_CONFIG,
  INITIAL_JADWAL,
  INITIAL_JURNAL,
  INITIAL_KARYA,
  INITIAL_KAS,
  INITIAL_KELAS,
  INITIAL_MAPEL,
  INITIAL_NILAI,
  INITIAL_PIKET_LOGS,
  INITIAL_PILAR_PROGRAM,
  INITIAL_PPDB_GELOMBANG,
  INITIAL_PPDB_PENDAFTAR,
  INITIAL_PRESTASI,
  INITIAL_PROFILES,
  INITIAL_SEKOLAH_INFO,
  INITIAL_SISWA,
  INITIAL_TAHUN_AJARAN,
  TODAY_ISO,
} from '../data/seedData';
import {
  DeviceViewMode,
  getSavedDeviceViewMode,
  resolveIsDesktop,
  saveDeviceViewMode,
} from '../utils/devicePlatform';
import {
  AbsensiHarian,
  AgendaAkademik,
  AppUserAccount,
  AuthSession,
  BeritaSekolah,
  BukuTamu,
  CatatanRapor,
  DokumenKategoriKey,
  DokumenUnduhanItem,
  EkskulSiswa,
  FaqItem,
  FasilitasItem,
  GaleriItem,
  GuruPengganti,
  HariSekolah,
  InfoLainnyaConfig,
  JadwalPelajaran,
  JurnalMengajar,
  KaryaSiswaItem,
  KasAdministrasi,
  Kelas,
  MataPelajaran,
  NilaiSiswa,
  PiketLogSiswa,
  PpdbGelombang,
  PpdbPendaftar,
  PpdbStatus,
  PrestasiItem,
  ProfileGtk,
  ProgramPilarItem,
  RoleId,
  AdminMenuKey,
  SekolahInfo,
  Siswa,
  StatusAbsensi,
  TahunAjaran,
} from '../types/simm';
import { buatDeskripsiCapaian, hitungNilaiAkhir, hitungPredikat } from '../utils/helpers';
import {
  getInMemoryGoogleSheetsToken,
  initGoogleSheetsAuthListener,
  signInWithGoogleSheets,
  signOutGoogleSheets,
  writeAllPpdbToSpreadsheet,
} from '../lib/ppdbGoogleSheets';

export interface PpdbSheetsConfigState {
  spreadsheetId: string;
  spreadsheetTitle: string;
  sheetName: string;
  gelombangSheetName: string;
  autoSyncEnabled: boolean;
  lastSyncedAt?: string;
  appsScriptUrl?: string;
  appsScriptAutoSync?: boolean;
  lastAppsScriptSyncAt?: string;
  lastAppsScriptError?: string;
}

export interface PpdbIntegrationStatusData {
  ok: boolean;
  supabaseConfigured: boolean;
  supabaseReady?: boolean;
  supabaseStatus?: 'ready' | 'missing_table' | 'invalid_key' | 'not_configured' | 'error';
  supabaseMessage?: string;
  supabaseTable: string;
  supabaseGelombangTable?: string;
  lastSupabaseSyncAt?: string;
  lastSupabaseSyncError?: string;
  sheetsConfig: PpdbSheetsConfigState;
}

const LEGACY_STORAGE_KEYS = [
  'simm_syafiiyah_v3',
  'simm_auth_session_v2',
  'simm_gsheets_config_v1',
  'simm_supabase_config_v1',
  'simm_supabase_backup_meta_v1',
];

interface PersistedState {
  sekolahInfo: SekolahInfo;
  tahunAjaran: TahunAjaran[];
  profiles: ProfileGtk[];
  kelas: Kelas[];
  mapel: MataPelajaran[];
  siswa: Siswa[];
  jadwal: JadwalPelajaran[];
  ppdbGelombang: PpdbGelombang[];
  ppdbPendaftar: PpdbPendaftar[];
  berita: BeritaSekolah[];
  agenda: AgendaAkademik[];
  piketLogs: PiketLogSiswa[];
  bukuTamu: BukuTamu[];
  guruPengganti: GuruPengganti[];
  absensi: AbsensiHarian[];
  nilai: NilaiSiswa[];
  catatanRapor: CatatanRapor[];
  kas: KasAdministrasi[];
  jurnal: JurnalMengajar[];
  accounts: AppUserAccount[];
  karyaList: KaryaSiswaItem[];
  prestasiList: PrestasiItem[];
  galeriList: GaleriItem[];
  fasilitasList: FasilitasItem[];
  dokumenList: DokumenUnduhanItem[];
  infoLainnyaConfig: InfoLainnyaConfig;
  pilarProgramList: ProgramPilarItem[];
  faqList: FaqItem[];
}

const buildDefaultPersistedState = (): PersistedState => ({
  sekolahInfo: INITIAL_SEKOLAH_INFO,
  tahunAjaran: INITIAL_TAHUN_AJARAN,
  profiles: INITIAL_PROFILES,
  kelas: INITIAL_KELAS,
  mapel: INITIAL_MAPEL,
  siswa: INITIAL_SISWA,
  jadwal: INITIAL_JADWAL,
  ppdbGelombang: INITIAL_PPDB_GELOMBANG,
  ppdbPendaftar: INITIAL_PPDB_PENDAFTAR,
  berita: INITIAL_BERITA,
  agenda: INITIAL_AGENDA,
  piketLogs: INITIAL_PIKET_LOGS,
  bukuTamu: INITIAL_BUKU_TAMU,
  guruPengganti: INITIAL_GURU_PENGGANTI,
  absensi: INITIAL_ABSENSI,
  nilai: INITIAL_NILAI,
  catatanRapor: INITIAL_CATATAN_RAPOR,
  kas: INITIAL_KAS,
  jurnal: INITIAL_JURNAL,
  accounts: INITIAL_ACCOUNTS,
  karyaList: INITIAL_KARYA,
  prestasiList: INITIAL_PRESTASI,
  galeriList: INITIAL_GALERI,
  fasilitasList: INITIAL_FASILITAS,
  dokumenList: INITIAL_DOKUMEN,
  infoLainnyaConfig: INITIAL_INFO_LAINNYA_CONFIG,
  pilarProgramList: INITIAL_PILAR_PROGRAM,
  faqList: INITIAL_FAQ,
});

const ALLOWED_DOK_KATEGORI: DokumenKategoriKey[] = [
  'Kurikulum',
  'Tata Tertib',
  'Formulir',
  'Brosur',
  'Kalender Akademik',
];

const mergeServerPersistedState = (raw: Partial<PersistedState>): PersistedState => {
  const defaults = buildDefaultPersistedState();
  const rawDocs = raw.dokumenList ?? defaults.dokumenList;
  const sanitizedDocs: DokumenUnduhanItem[] = rawDocs.map((d) => {
    const isBrosur = d.id === 'dok-1' || d.kategori === 'Brosur';
    const hasNoFile = !d.fileUrl;
    return {
      ...d,
      kategori: ALLOWED_DOK_KATEGORI.includes(d.kategori) ? d.kategori : 'Brosur',
      fileUrl: isBrosur && hasNoFile ? 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=80' : d.fileUrl,
      format: isBrosur && hasNoFile ? 'JPG' : (d.format || 'PDF'),
    };
  });
  const rawKatLabels: Partial<InfoLainnyaConfig['kategoriLabels']> =
    raw.infoLainnyaConfig?.kategoriLabels ?? {};
  return {
    ...defaults,
    ...raw,
    sekolahInfo: {
      ...defaults.sekolahInfo,
      ...(raw.sekolahInfo ?? {}),
    },
    accounts: raw.accounts?.length ? raw.accounts : defaults.accounts,
    karyaList: raw.karyaList ?? defaults.karyaList,
    prestasiList: raw.prestasiList ?? defaults.prestasiList,
    galeriList: raw.galeriList ?? defaults.galeriList,
    fasilitasList: raw.fasilitasList ?? defaults.fasilitasList,
    dokumenList: sanitizedDocs,
    infoLainnyaConfig: {
      heroBadge: raw.infoLainnyaConfig?.heroBadge ?? defaults.infoLainnyaConfig.heroBadge,
      heroJudul: raw.infoLainnyaConfig?.heroJudul ?? defaults.infoLainnyaConfig.heroJudul,
      heroDeskripsi:
        raw.infoLainnyaConfig?.heroDeskripsi ?? defaults.infoLainnyaConfig.heroDeskripsi,
      dokumenJudul: raw.infoLainnyaConfig?.dokumenJudul ?? defaults.infoLainnyaConfig.dokumenJudul,
      dokumenDeskripsi:
        raw.infoLainnyaConfig?.dokumenDeskripsi ?? defaults.infoLainnyaConfig.dokumenDeskripsi,
      kategoriLabels: {
        'Semua Kategori':
          rawKatLabels['Semua Kategori'] ?? defaults.infoLainnyaConfig.kategoriLabels['Semua Kategori'],
        Kurikulum: rawKatLabels.Kurikulum ?? defaults.infoLainnyaConfig.kategoriLabels.Kurikulum,
        'Tata Tertib':
          rawKatLabels['Tata Tertib'] ?? defaults.infoLainnyaConfig.kategoriLabels['Tata Tertib'],
        Formulir: rawKatLabels.Formulir ?? defaults.infoLainnyaConfig.kategoriLabels.Formulir,
        Brosur: rawKatLabels.Brosur ?? defaults.infoLainnyaConfig.kategoriLabels.Brosur,
        'Kalender Akademik':
          rawKatLabels['Kalender Akademik'] ??
          defaults.infoLainnyaConfig.kategoriLabels['Kalender Akademik'],
      },
    },
    pilarProgramList: raw.pilarProgramList ?? defaults.pilarProgramList,
    faqList: raw.faqList ?? defaults.faqList,
  };
};

interface SimmContextValue extends PersistedState {
  activeRole: RoleId;
  setActiveRole: (role: RoleId) => void;
  currentUser: AuthSession | null;
  loginWithCredentials: (
    username: string,
    password: string
  ) => Promise<{ ok: boolean; user?: AuthSession; error?: string }>;
  logoutAccount: () => Promise<void>;
  flushPendingChanges: () => Promise<boolean>;
  ubahPasswordAkun: (
    userId: string,
    oldPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; message: string }>;
  toggleStatusAkun: (userId: string) => Promise<void>;
  hapusAkun: (userId: string) => Promise<{ ok: boolean; message?: string }>;
  tambahAkun: (data: {
    username: string;
    password: string;
    nama: string;
    jabatan?: string;
    role?: RoleId;
  }) => Promise<{ ok: boolean; message?: string }>;
  adminMenu: AdminMenuKey;
  setAdminMenu: (menu: AdminMenuKey) => void;
  state: PersistedState;
  setState: React.Dispatch<React.SetStateAction<PersistedState>>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  resetDemoData: () => Promise<void>;
  menuDrawerOpen: boolean;
  setMenuDrawerOpen: (open: boolean) => void;

  // SPMB & Publik
  daftarPpdbOnline: (
    data: Omit<PpdbPendaftar, 'id' | 'no_registrasi' | 'status_seleksi' | 'tanggal_daftar'>
  ) => PpdbPendaftar;
  updateStatusPpdb: (
    id: string,
    status: PpdbStatus,
    catatan?: string,
    nilaiObservasi?: number
  ) => void;
  terimaDanMasukKelas1: (pendaftarId: string, targetKelasId?: string) => Siswa | null;
  updatePpdbGelombang: (id: string, patch: Partial<Omit<PpdbGelombang, 'id'>>) => void;
  ppdbIntegrationStatus: PpdbIntegrationStatusData | null;
  googleSheetsConnected: boolean;
  googleSheetsEmail: string;
  sheetsAutoSyncConfirmedSession: boolean;
  sheetsAutoSyncBusy: boolean;
  sheetsAutoSyncError: string | null;
  getPpdbIntegrationStatus: () => Promise<PpdbIntegrationStatusData | null>;
  savePpdbSheetsConfig: (config: Partial<PpdbSheetsConfigState>) => Promise<boolean>;
  connectGoogleSheetsAccount: () => Promise<{
    accessToken: string;
    email: string;
    displayName: string;
  }>;
  disconnectGoogleSheetsAccount: () => Promise<void>;
  enableSheetsAutoSyncSession: (spreadsheetIdOverride?: string) => Promise<boolean>;
  disableSheetsAutoSync: () => Promise<void>;
  syncAllPpdbToSheetsNow: (opts?: {
    spreadsheetId?: string;
    spreadsheetTitle?: string;
    sheetName?: string;
    gelombangSheetName?: string;
    enableAutoSync?: boolean;
  }) => Promise<{
    updatedPendaftarRows: number;
    updatedGelombangRows: number;
    resolvedSheetName: string;
    resolvedGelombangSheetName: string;
    lastSyncedAt: string;
  }>;
  syncPpdbWithSupabase: (direction: 'push' | 'pull' | 'two_way') => Promise<{
    ok: boolean;
    pushedCount?: number;
    pulledCount?: number;
    gelombangPushedCount?: number;
    gelombangPulledCount?: number;
    error?: string;
  }>;
  importPpdbFromSheets: (
    items: Array<Partial<PpdbPendaftar>>,
    gelombangItems?: Array<Partial<PpdbGelombang>>
  ) => Promise<{
    ok: boolean;
    importedCount?: number;
    gelombangImportedCount?: number;
    supabaseSynced?: boolean;
    error?: string;
  }>;
  syncPpdbWithAppsScript: (opts: {
    action: 'ping' | 'connect_and_push' | 'push' | 'pull' | 'two_way';
    appsScriptUrl?: string;
  }) => Promise<{
    ok: boolean;
    updatedPendaftar?: number;
    updatedGelombang?: number;
    pulledPendaftar?: number;
    pulledGelombang?: number;
    supabaseSynced?: boolean;
    sheetsConfig?: PpdbSheetsConfigState;
    error?: string;
  }>;

  // CMS Update Seluruh Aplikasi & Website
  updateSekolahInfo: (patch: Partial<SekolahInfo>, options?: { silent?: boolean }) => void;
  tambahBerita: (berita: Omit<BeritaSekolah, 'id'>) => void;
  editBerita: (id: string, patch: Partial<Omit<BeritaSekolah, 'id'>>) => void;
  togglePublikasiBerita: (id: string) => void;
  hapusBerita: (id: string) => void;
  tambahAgenda: (item: Omit<AgendaAkademik, 'id'>) => void;
  editAgenda: (id: string, patch: Partial<Omit<AgendaAkademik, 'id'>>) => void;
  hapusAgenda: (id: string) => void;
  tambahPrestasi: (item: Omit<PrestasiItem, 'id'>) => void;
  editPrestasi: (id: string, patch: Partial<Omit<PrestasiItem, 'id'>>) => void;
  hapusPrestasi: (id: string) => void;
  tambahGaleri: (item: Omit<GaleriItem, 'id'>) => void;
  editGaleri: (id: string, patch: Partial<Omit<GaleriItem, 'id'>>) => void;
  hapusGaleri: (id: string) => void;
  tambahFasilitas: (item: Omit<FasilitasItem, 'id'>) => void;
  editFasilitas: (id: string, patch: Partial<Omit<FasilitasItem, 'id'>>) => void;
  hapusFasilitas: (id: string) => void;
  tambahKarya: (item: Omit<KaryaSiswaItem, 'id'>) => void;
  editKarya: (id: string, patch: Partial<Omit<KaryaSiswaItem, 'id'>>) => void;
  hapusKarya: (id: string) => void;
  updateProgramPilar: (id: string, patch: Partial<Omit<ProgramPilarItem, 'id'>>) => void;
  tambahFaq: (item: Omit<FaqItem, 'id'>) => void;
  editFaq: (id: string, patch: Partial<Omit<FaqItem, 'id'>>) => void;
  hapusFaq: (id: string) => void;
  tambahDokumen: (item: Omit<DokumenUnduhanItem, 'id'>) => void;
  editDokumen: (id: string, patch: Partial<Omit<DokumenUnduhanItem, 'id'>>) => void;
  hapusDokumen: (id: string) => void;
  uploadDokumenFile: (file: File) => Promise<{
    ok: boolean;
    fileUrl?: string;
    fileName?: string;
    ukuran?: string;
    format?: DokumenUnduhanItem['format'];
    fileMimeType?: string;
    error?: string;
  }>;
  incrementDokumenDownload: (id: string) => void;
  updateInfoLainnyaConfig: (patch: Partial<InfoLainnyaConfig>) => void;

  // Siswa, GTK, Jadwal & Kas (Tata Usaha)
  tambahSiswa: (siswa: Omit<Siswa, 'id'>) => void;
  editSiswa: (id: string, patch: Partial<Omit<Siswa, 'id'>>) => void;
  hapusSiswa: (id: string) => void;
  tambahGtk: (gtk: Omit<ProfileGtk, 'id'>) => void;
  editGtk: (id: string, patch: Partial<Omit<ProfileGtk, 'id'>>) => void;
  hapusGtk: (id: string) => void;
  updateKehadiranGtk: (id: string, status: ProfileGtk['status_kehadiran_hari_ini']) => void;
  cekBentrokJadwal: (
    hari: HariSekolah,
    jam_ke: number,
    guru_id: string,
    excludeId?: string
  ) => JadwalPelajaran | undefined;
  tambahJadwal: (
    item: Omit<JadwalPelajaran, 'id'>
  ) => { ok: boolean; conflict?: JadwalPelajaran; message?: string };
  hapusJadwal: (id: string) => void;
  tambahKas: (item: Omit<KasAdministrasi, 'id'>) => void;

  // Guru Piket
  catatPiketSiswa: (log: Omit<PiketLogSiswa, 'id'>) => void;
  tambahBukuTamu: (tamu: Omit<BukuTamu, 'id'>) => void;
  tambahGuruPengganti: (gp: Omit<GuruPengganti, 'id'>) => void;

  // Wali Kelas & Guru Mapel
  tandaiSemuaHadir: (kelasId: string, tanggal?: string) => { updatedCount: number; preservedPiket: number };
  setAbsensiSiswa: (
    siswaId: string,
    kelasId: string,
    status: StatusAbsensi,
    tanggal?: string,
    catatan?: string
  ) => void;
  simpanNilaiSiswa: (params: {
    siswaId: string;
    kelasId: string;
    mapelId: string;
    harian: number;
    pts: number;
    pas: number;
  }) => void;
  kirimNilaiKeWaliKelas: (kelasId: string, mapelId: string) => number;
  simpanCatatanRapor: (params: {
    siswaId: string;
    kelasId: string;
    catatan_wali_kelas: string;
    ekstrakurikuler: EkskulSiswa[];
    peringkat_kelas?: number;
  }) => void;
  tambahJurnal: (item: Omit<JurnalMengajar, 'id'>) => void;
  deviceMode: DeviceViewMode;
  setDeviceMode: (mode: DeviceViewMode) => void;
  isDesktop: boolean;
}

const SimmContext = createContext<SimmContextValue | null>(null);

export const SimmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setStateRaw] = useState<PersistedState>(buildDefaultPersistedState);
  const stateRef = useRef<PersistedState>(state);
  const [mutationTick, setMutationTick] = useState(0);
  const pendingMutationRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);
  const saveInFlightRef = useRef<Promise<boolean> | null>(null);
  const saveQueuedRef = useRef(false);
  const serverVersionRef = useRef(0);
  const clientIdRef = useRef<string>(
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `client-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  );
  const broadcastRef = useRef<BroadcastChannel | null>(null);

  const [currentUser, setCurrentUser] = useState<AuthSession | null>(null);
  const authTokenRef = useRef<string | null>(null);
  const [activeRole, setActiveRoleRaw] = useState<RoleId>('publik');
  const [adminMenu, setAdminMenu] = useState<AdminMenuKey>('profil');
  const [deviceMode, setDeviceModeState] = useState<DeviceViewMode>(() => getSavedDeviceViewMode());
  const [windowWidth, setWindowWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const setDeviceMode = (mode: DeviceViewMode) => {
    setDeviceModeState(mode);
    saveDeviceViewMode(mode);
  };

  const isDesktop = resolveIsDesktop(deviceMode, windowWidth);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [menuDrawerOpen, setMenuDrawerOpen] = useState(false);

  // State Integrasi & Sinkronisasi Otomatis SPMB (Global di Context)
  const [ppdbIntegrationStatus, setPpdbIntegrationStatus] =
    useState<PpdbIntegrationStatusData | null>(null);
  const [googleSheetsConnected, setGoogleSheetsConnected] = useState<boolean>(() =>
    Boolean(getInMemoryGoogleSheetsToken())
  );
  const [googleSheetsEmail, setGoogleSheetsEmail] = useState<string>('');
  const [sheetsAutoSyncConfirmedSession, setSheetsAutoSyncConfirmedSession] =
    useState<boolean>(false);
  const [sheetsAutoSyncBusy, setSheetsAutoSyncBusy] = useState<boolean>(false);
  const [sheetsAutoSyncError, setSheetsAutoSyncError] = useState<string | null>(null);
  const lastSyncedSheetsDigestRef = useRef<string>('');

  const setState: React.Dispatch<React.SetStateAction<PersistedState>> = useCallback((updater) => {
    pendingMutationRef.current = true;
    const next = typeof updater === 'function' ? updater(stateRef.current) : updater;
    stateRef.current = next;
    setStateRaw(next);
    setMutationTick((t) => t + 1);
  }, []);

  const fetchLatestFromServer = useCallback(
    async (options?: { token?: string | null; force?: boolean }) => {
      try {
        const tokenToUse =
          options && 'token' in options ? options.token : authTokenRef.current;
        const headers: Record<string, string> = {};
        if (tokenToUse) {
          headers.Authorization = `Bearer ${tokenToUse}`;
        }
        const res = await fetch('/api/simm-state', { headers, cache: 'no-store' });
        if (!res.ok) return;
        const payload = (await res.json()) as {
          version: number;
          updatedAt: string;
          data: Partial<PersistedState>;
        };
        if (!payload?.data) return;
        if (
          !options?.force &&
          (pendingMutationRef.current || saveInFlightRef.current !== null)
        ) {
          return;
        }
        if (options?.force || payload.version > serverVersionRef.current) {
          serverVersionRef.current = payload.version;
          const merged = mergeServerPersistedState(payload.data);
          stateRef.current = merged;
          setStateRaw(merged);
        }
      } catch {
        // Jaringan sementara tidak tersedia; akan sinkron kembali otomatis
      }
    },
    []
  );

  // Bersihkan cache lama & sinkronisasi awal dari server
  useEffect(() => {
    try {
      LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      // Abaikan
    }
    void fetchLatestFromServer({ force: true });
  }, [fetchLatestFromServer]);

  // Sinkronisasi Real-Time via Server-Sent Events (Android/iOS <-> Laptop/PC) + BroadcastChannel
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel('simm_realtime_channel');
      broadcastRef.current = channel;
      channel.onmessage = (event) => {
        const msg = event.data as {
          type?: string;
          version?: number;
          sourceClientId?: string;
        };
        if (
          msg?.type === 'state_updated' &&
          msg.sourceClientId !== clientIdRef.current &&
          (!msg.version || msg.version > serverVersionRef.current)
        ) {
          void fetchLatestFromServer();
        }
      };
    }

    let eventSource: EventSource | null = null;
    if (typeof EventSource !== 'undefined') {
      eventSource = new EventSource('/api/simm-events');
      eventSource.addEventListener('connected', (event) => {
        try {
          const data = JSON.parse((event as MessageEvent).data) as { version?: number };
          if (data.version && data.version > serverVersionRef.current) {
            void fetchLatestFromServer();
          }
        } catch {
          // Abaikan
        }
      });
      eventSource.addEventListener('state_updated', (event) => {
        try {
          const data = JSON.parse((event as MessageEvent).data) as {
            version?: number;
            sourceClientId?: string;
          };
          if (
            data.sourceClientId !== clientIdRef.current &&
            (!data.version || data.version > serverVersionRef.current)
          ) {
            void fetchLatestFromServer();
          }
        } catch {
          // Abaikan
        }
      });
    }

    const checkVersionNow = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch('/api/health', { cache: 'no-store' });
        if (!res.ok) return;
        const info = (await res.json()) as { version?: number };
        if (info.version && info.version > serverVersionRef.current) {
          await fetchLatestFromServer();
        }
      } catch {
        // Abaikan
      }
    };

    const handleVisibilityOrFocus = () => {
      if (!document.hidden) {
        void checkVersionNow();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('online', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    const pollTimer = window.setInterval(() => {
      void checkVersionNow();
    }, 5000);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('online', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.clearInterval(pollTimer);
      eventSource?.close();
      broadcastRef.current?.close();
      broadcastRef.current = null;
    };
  }, [fetchLatestFromServer]);

  const performPutState = useCallback(async (token: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/simm-state', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          data: stateRef.current,
          sourceClientId: clientIdRef.current,
        }),
      });
      if (res.status === 401) {
        authTokenRef.current = null;
        setCurrentUser(null);
        setActiveRoleRaw('login');
        setToastMessage(
          'Sesi login Anda telah berakhir. Silakan login kembali untuk menyimpan perubahan.'
        );
        return false;
      }
      if (!res.ok) {
        let errMessage = `Gagal menyimpan perubahan ke server (HTTP ${res.status}).`;
        try {
          const errPayload = (await res.json()) as { error?: string };
          if (errPayload?.error) errMessage = errPayload.error;
        } catch {
          // Gunakan pesan default
        }
        setToastMessage(errMessage);
        return false;
      }
      const result = (await res.json()) as { version?: number };
      if (result.version) {
        serverVersionRef.current = Math.max(serverVersionRef.current, result.version);
      }
      broadcastRef.current?.postMessage({
        type: 'state_updated',
        version: result.version ?? serverVersionRef.current,
        sourceClientId: clientIdRef.current,
      });
      return true;
    } catch {
      setToastMessage('Koneksi gagal saat menyimpan perubahan. Periksa jaringan server.');
      return false;
    }
  }, []);

  const flushPendingChanges = useCallback(
    async (tokenOverride?: string | null): Promise<boolean> => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      const token = tokenOverride !== undefined ? tokenOverride : authTokenRef.current;
      if (!token) {
        pendingMutationRef.current = false;
        return false;
      }
      if (saveInFlightRef.current) {
        saveQueuedRef.current = true;
        await saveInFlightRef.current;
        if (!pendingMutationRef.current && !saveQueuedRef.current) {
          return true;
        }
      }
      const runLoop = async (): Promise<boolean> => {
        let lastOk = true;
        do {
          if (saveTimerRef.current !== null) {
            window.clearTimeout(saveTimerRef.current);
            saveTimerRef.current = null;
          }
          saveQueuedRef.current = false;
          pendingMutationRef.current = false;
          const activeTok = tokenOverride !== undefined ? tokenOverride : authTokenRef.current;
          if (!activeTok) return false;
          lastOk = await performPutState(activeTok);
        } while (saveQueuedRef.current || pendingMutationRef.current);
        return lastOk;
      };
      const promise = runLoop().finally(() => {
        if (saveInFlightRef.current === promise) {
          saveInFlightRef.current = null;
        }
      });
      saveInFlightRef.current = promise;
      return promise;
    },
    [performPutState]
  );

  const setActiveRole = useCallback(
    (role: RoleId) => {
      if (role !== 'tata_usaha' && (pendingMutationRef.current || saveTimerRef.current !== null)) {
        void flushPendingChanges();
      }
      setActiveRoleRaw(role);
    },
    [flushPendingChanges]
  );

  // Kirim setiap perubahan admin/staf ke server agar langsung tampil di semua perangkat
  useEffect(() => {
    if (mutationTick === 0) return;
    if (!authTokenRef.current) {
      pendingMutationRef.current = false;
      return;
    }

    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      void flushPendingChanges();
    }, 150);

    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [mutationTick, flushPendingChanges]);

  // Pastikan perubahan yang belum terkirim tetap dikirim jika tab ditutup/direfresh
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePageHide = () => {
      const token = authTokenRef.current;
      if (!token || (!pendingMutationRef.current && saveTimerRef.current === null)) return;
      try {
        void fetch('/api/simm-state', {
          method: 'PUT',
          keepalive: true,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            data: stateRef.current,
            sourceClientId: clientIdRef.current,
          }),
        });
      } catch {
        // Abaikan saat unload
      }
    };
    window.addEventListener('pagehide', handlePageHide);
    return () => window.removeEventListener('pagehide', handlePageHide);
  }, []);

  // Sinkronkan judul tab peramban dengan nama madrasah terbaru
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (state.sekolahInfo.nama_madrasah) {
      document.title = `${state.sekolahInfo.nama_madrasah} — Website Resmi, SPMB & Sistem Manajemen Madrasah`;
    }
  }, [state.sekolahInfo.nama_madrasah]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const resetDemoData = async () => {
    const token = authTokenRef.current;
    if (token) {
      try {
        const res = await fetch('/api/simm-state/reset', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ sourceClientId: clientIdRef.current }),
        });
        if (res.ok) {
          const payload = (await res.json()) as {
            version: number;
            data: Partial<PersistedState>;
          };
          serverVersionRef.current = payload.version;
          const merged = mergeServerPersistedState(payload.data);
          stateRef.current = merged;
          setStateRaw(merged);
          broadcastRef.current?.postMessage({
            type: 'state_updated',
            version: payload.version,
            sourceClientId: clientIdRef.current,
          });
          showToast('Seluruh data aplikasi & website berhasil dikembalikan ke kondisi awal di semua perangkat.');
          return;
        }
      } catch {
        // Jatuh ke reset lokal bila gagal menghubungi server
      }
    }
    const defaults = buildDefaultPersistedState();
    stateRef.current = defaults;
    setStateRaw(defaults);
    showToast('Seluruh data aplikasi & website berhasil dikembalikan ke kondisi awal.');
  };

  const loginWithCredentials: SimmContextValue['loginWithCredentials'] = async (
    username,
    password
  ) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const payload = (await res.json()) as {
        ok: boolean;
        token?: string;
        user?: AuthSession;
        error?: string;
      };
      if (!res.ok || !payload.ok || !payload.token || !payload.user) {
        return { ok: false, error: payload.error ?? 'Username atau kata sandi tidak valid.' };
      }

      authTokenRef.current = payload.token;
      setCurrentUser(payload.user);
      setActiveRole(payload.user.role);
      await fetchLatestFromServer({ token: payload.token, force: true });
      void getPpdbIntegrationStatus();
      showToast(`Selamat datang, ${payload.user.nama}! Anda masuk ke ${payload.user.jabatan}.`);
      return { ok: true, user: payload.user };
    } catch {
      return { ok: false, error: 'Gagal menghubungi server autentikasi. Coba beberapa saat lagi.' };
    }
  };

  const logoutAccount = async () => {
    if (pendingMutationRef.current || saveTimerRef.current !== null || saveInFlightRef.current) {
      await flushPendingChanges();
    }
    authTokenRef.current = null;
    pendingMutationRef.current = false;
    setCurrentUser(null);
    setPpdbIntegrationStatus(null);
    setSheetsAutoSyncConfirmedSession(false);
    setActiveRoleRaw('publik');
    await fetchLatestFromServer({ token: null, force: true });
    showToast('Anda telah keluar dari sesi login.');
  };

  const ubahPasswordAkun: SimmContextValue['ubahPasswordAkun'] = async (
    _userId,
    oldPassword,
    newPassword
  ) => {
    const token = authTokenRef.current;
    if (!token) {
      return { ok: false, message: 'Silakan login terlebih dahulu.' };
    }
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      const payload = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !payload.ok) {
        return { ok: false, message: payload.message ?? 'Gagal memperbarui kata sandi.' };
      }
      showToast('Kata sandi akun berhasil diperbarui di server.');
      return { ok: true, message: payload.message ?? 'Kata sandi akun berhasil diperbarui.' };
    } catch {
      return { ok: false, message: 'Gagal menghubungi server saat mengubah kata sandi.' };
    }
  };

  const toggleStatusAkun = async (userId: string) => {
    const token = authTokenRef.current;
    if (!token) {
      showToast('Silakan login sebagai Admin terlebih dahulu.');
      return;
    }
    try {
      const res = await fetch('/api/auth/toggle-account', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, sourceClientId: clientIdRef.current }),
      });
      if (res.status === 401 || res.status === 403) {
        showToast('Sesi admin tidak valid atau izin tidak mencukupi. Silakan login kembali.');
        return;
      }
      if (res.ok) {
        const payload = (await res.json()) as {
          version?: number;
          accounts?: AppUserAccount[];
        };
        if (payload.version) {
          serverVersionRef.current = Math.max(serverVersionRef.current, payload.version);
        }
        if (payload.accounts) {
          setStateRaw((prev) => {
            const next = { ...prev, accounts: payload.accounts! };
            stateRef.current = next;
            return next;
          });
        }
        broadcastRef.current?.postMessage({
          type: 'state_updated',
          version: payload.version ?? serverVersionRef.current,
          sourceClientId: clientIdRef.current,
        });
        showToast('Status aktif akun pengguna diperbarui di semua perangkat.');
      }
    } catch {
      showToast('Gagal memperbarui status akun.');
    }
  };

  const hapusAkun = async (userId: string): Promise<{ ok: boolean; message?: string }> => {
    const token = authTokenRef.current;
    if (!token) {
      showToast('Silakan login sebagai Admin terlebih dahulu.');
      return { ok: false, message: 'Silakan login sebagai Admin terlebih dahulu.' };
    }
    if (currentUser?.userId === userId) {
      showToast('Anda tidak dapat menghapus akun yang sedang Anda gunakan saat ini.');
      return { ok: false, message: 'Tidak dapat menghapus akun yang sedang aktif digunakan.' };
    }
    try {
      const res = await fetch('/api/auth/delete-account', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, sourceClientId: clientIdRef.current }),
      });
      if (res.status === 401 || res.status === 403) {
        showToast('Sesi admin tidak valid atau izin tidak mencukupi.');
        return { ok: false, message: 'Sesi admin tidak valid.' };
      }
      const payload = (await res.json()) as {
        ok?: boolean;
        version?: number;
        accounts?: AppUserAccount[];
        message?: string;
        error?: string;
      };
      if (res.ok && payload.ok) {
        if (payload.version) {
          serverVersionRef.current = Math.max(serverVersionRef.current, payload.version);
        }
        if (payload.accounts) {
          setStateRaw((prev) => {
            const next = { ...prev, accounts: payload.accounts! };
            stateRef.current = next;
            return next;
          });
        }
        broadcastRef.current?.postMessage({
          type: 'state_updated',
          version: payload.version ?? serverVersionRef.current,
          sourceClientId: clientIdRef.current,
        });
        showToast(payload.message || 'Akun pengguna berhasil dihapus.');
        return { ok: true, message: payload.message };
      } else {
        showToast(payload.error || 'Gagal menghapus akun.');
        return { ok: false, message: payload.error };
      }
    } catch {
      showToast('Gagal menghubungi server saat menghapus akun. Periksa koneksi Anda.');
      return { ok: false, message: 'Gagal menghubungi server saat menghapus akun.' };
    }
  };

  const tambahAkun = async (data: {
    username: string;
    password: string;
    nama: string;
    jabatan?: string;
    role?: RoleId;
  }): Promise<{ ok: boolean; message?: string }> => {
    const token = authTokenRef.current;
    if (!token) {
      showToast('Silakan login sebagai Admin terlebih dahulu.');
      return { ok: false, message: 'Silakan login sebagai Admin terlebih dahulu.' };
    }
    try {
      const res = await fetch('/api/auth/create-account', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...data, sourceClientId: clientIdRef.current }),
      });
      if (res.status === 401 || res.status === 403) {
        showToast('Sesi admin tidak valid atau izin tidak mencukupi.');
        return { ok: false, message: 'Sesi admin tidak valid.' };
      }
      const payload = (await res.json()) as {
        ok?: boolean;
        version?: number;
        accounts?: AppUserAccount[];
        message?: string;
        error?: string;
      };
      if (res.ok && payload.ok) {
        if (payload.version) {
          serverVersionRef.current = Math.max(serverVersionRef.current, payload.version);
        }
        if (payload.accounts) {
          setStateRaw((prev) => {
            const next = { ...prev, accounts: payload.accounts! };
            stateRef.current = next;
            return next;
          });
        }
        broadcastRef.current?.postMessage({
          type: 'state_updated',
          version: payload.version ?? serverVersionRef.current,
          sourceClientId: clientIdRef.current,
        });
        showToast(payload.message || 'Akun baru berhasil ditambahkan.');
        return { ok: true, message: payload.message };
      } else {
        showToast(payload.error || 'Gagal menambahkan akun baru.');
        return { ok: false, message: payload.error };
      }
    } catch {
      showToast('Gagal menghubungi server saat menambahkan akun baru. Periksa koneksi Anda.');
      return { ok: false, message: 'Gagal menghubungi server saat menambahkan akun baru.' };
    }
  };

  const daftarPpdbOnline: SimmContextValue['daftarPpdbOnline'] = (data) => {
    const existingNumbers = stateRef.current.ppdbPendaftar
      .map((p) => {
        const match = String(p.no_registrasi || '').match(/(\d+)$/);
        return match ? Number(match[1]) : 0;
      })
      .filter((n) => Number.isFinite(n));
    const nextSeq = Math.max(45, ...existingNumbers) + 1;
    const no_registrasi = `SPMB-2027-${String(nextSeq).padStart(4, '0')}`;
    const newItem: PpdbPendaftar = {
      ...data,
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      no_registrasi,
      status_seleksi: 'Menunggu Verifikasi',
      tanggal_daftar: TODAY_ISO,
    };
    setStateRaw((prev) => {
      const next = {
        ...prev,
        ppdbPendaftar: [newItem, ...prev.ppdbPendaftar],
      };
      stateRef.current = next;
      return next;
    });
    void fetch('/api/public/spmb', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, sourceClientId: clientIdRef.current }),
    })
      .then(async (res) => {
        if (!res.ok) return;
        const payload = (await res.json()) as {
          item?: PpdbPendaftar;
          version?: number;
        };
        if (payload.version) {
          serverVersionRef.current = Math.max(serverVersionRef.current, payload.version);
        }
        if (payload.item) {
          setStateRaw((prev) => {
            const filtered = prev.ppdbPendaftar.filter(
              (p) => p.id !== newItem.id && p.id !== payload.item!.id
            );
            const next = {
              ...prev,
              ppdbPendaftar: [payload.item!, ...filtered],
            };
            stateRef.current = next;
            return next;
          });
          if (payload.item.no_registrasi !== no_registrasi) {
            showToast(`Pendaftaran berhasil! Nomor Registrasi resmi: ${payload.item.no_registrasi}`);
          }
        }
        broadcastRef.current?.postMessage({
          type: 'state_updated',
          version: payload.version ?? serverVersionRef.current,
          sourceClientId: clientIdRef.current,
        });
      })
      .catch(() => {
        // Abaikan jika gagal terhubung
      });
    showToast(`Pendaftaran berhasil! Nomor Registrasi Anda: ${no_registrasi}`);
    return newItem;
  };

  const updateStatusPpdb: SimmContextValue['updateStatusPpdb'] = (
    id,
    status,
    catatan,
    nilaiObservasi
  ) => {
    setState((prev) => ({
      ...prev,
      ppdbPendaftar: prev.ppdbPendaftar.map((p) => {
        if (p.id !== id) return p;
        return {
          ...p,
          status_seleksi: status,
          catatan_verifikator: catatan !== undefined ? catatan : p.catatan_verifikator,
          nilai_observasi:
            nilaiObservasi !== undefined ? nilaiObservasi : p.nilai_observasi,
        };
      }),
    }));
    showToast(`Status seleksi diperbarui menjadi "${status}".`);
  };

  const terimaDanMasukKelas1: SimmContextValue['terimaDanMasukKelas1'] = (
    pendaftarId,
    targetKelasId = 'k-1a'
  ) => {
    const current = stateRef.current;
    const target = current.ppdbPendaftar.find((p) => p.id === pendaftarId);
    if (!target) return null;

    const nisNum = 20270100 + current.siswa.filter((s) => s.kelas_id.startsWith('k-1')).length + 1;
    const newStudent: Siswa = {
      id: `s-spmb-${Date.now()}`,
      nis: String(nisNum),
      nisn: `020${String(nisNum).slice(-7)}`,
      nama_lengkap: target.nama_lengkap,
      jenis_kelamin: target.jenis_kelamin,
      tempat_lahir: target.tempat_lahir,
      tanggal_lahir: target.tanggal_lahir,
      kelas_id: targetKelasId,
      nama_ayah: target.nama_ayah,
      nama_ibu: target.nama_ibu,
      no_hp_ortu: target.no_hp_ortu,
      alamat: target.alamat,
      status_aktif: 'Aktif',
    };

    const kelasNama = current.kelas.find((k) => k.id === targetKelasId)?.nama_kelas ?? '1A';
    const updatedPendaftar: PpdbPendaftar = {
      ...target,
      status_seleksi: 'Sudah Masuk Kelas',
      catatan_verifikator: `Diterima & otomatis masuk ke Kelas ${kelasNama}`,
    };

    setState((prev) => ({
      ...prev,
      ppdbPendaftar: prev.ppdbPendaftar.map((p) =>
        p.id === pendaftarId ? updatedPendaftar : p
      ),
      siswa: [newStudent, ...prev.siswa],
    }));

    showToast(`${target.nama_lengkap} berhasil diterima dan dimasukkan ke Kelas ${kelasNama}.`);
    return newStudent;
  };

  const updatePpdbGelombang: SimmContextValue['updatePpdbGelombang'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      ppdbGelombang: prev.ppdbGelombang.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
    showToast('Informasi gelombang SPMB berhasil diperbarui.');
  };

  const getPpdbIntegrationStatus = useCallback(async (): Promise<PpdbIntegrationStatusData | null> => {
    const token = authTokenRef.current;
    if (!token) return null;
    try {
      const res = await fetch('/api/spmb/integrations/status', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      if (!res.ok) return null;
      const data = (await res.json()) as PpdbIntegrationStatusData;
      setPpdbIntegrationStatus(data);
      return data;
    } catch {
      return null;
    }
  }, []);

  const savePpdbSheetsConfig = useCallback(
    async (config: Partial<PpdbSheetsConfigState>): Promise<boolean> => {
      const token = authTokenRef.current;
      if (!token) return false;
      try {
        const res = await fetch('/api/spmb/sheets-config', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(config),
        });
        if (!res.ok) return false;
        const payload = (await res.json()) as {
          ok: boolean;
          sheetsConfig?: PpdbSheetsConfigState;
        };
        if (payload.sheetsConfig) {
          setPpdbIntegrationStatus((prev) =>
            prev
              ? { ...prev, sheetsConfig: payload.sheetsConfig! }
              : {
                  ok: true,
                  supabaseConfigured: false,
                  supabaseTable: 'ppdb_pendaftar',
                  sheetsConfig: payload.sheetsConfig!,
                }
          );
        }
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  // Pantau status sesi Google Sheets di memori
  useEffect(() => {
    return initGoogleSheetsAuthListener((connected, email) => {
      setGoogleSheetsConnected(connected);
      if (!connected) {
        setGoogleSheetsEmail('');
        setSheetsAutoSyncConfirmedSession(false);
      } else if (email) {
        setGoogleSheetsEmail(email);
      }
    });
  }, []);

  const buildCurrentPpdbDigest = useCallback(
    (pendaftar: PpdbPendaftar[], gelombang: PpdbGelombang[]) =>
      JSON.stringify({
        pendaftar,
        gelombang: gelombang.map(({ id, kode, nama, jalur, tanggal_buka, tanggal_tutup, kuota_total, status, keterangan }) => ({
          id,
          kode,
          nama,
          jalur,
          tanggal_buka,
          tanggal_tutup,
          kuota_total,
          status,
          keterangan,
        })),
      }),
    []
  );

  const connectGoogleSheetsAccount: SimmContextValue['connectGoogleSheetsAccount'] = async () => {
    const session = await signInWithGoogleSheets();
    setGoogleSheetsConnected(true);
    setGoogleSheetsEmail(session.email || session.displayName);
    setSheetsAutoSyncError(null);
    return session;
  };

  const disconnectGoogleSheetsAccount: SimmContextValue['disconnectGoogleSheetsAccount'] = async () => {
    await signOutGoogleSheets();
    setGoogleSheetsConnected(false);
    setGoogleSheetsEmail('');
    setSheetsAutoSyncConfirmedSession(false);
    setSheetsAutoSyncError(null);
  };

  const syncAllPpdbToSheetsNow: SimmContextValue['syncAllPpdbToSheetsNow'] = useCallback(
    async (opts) => {
      const token = getInMemoryGoogleSheetsToken();
      if (!token) {
        setGoogleSheetsConnected(false);
        setSheetsAutoSyncConfirmedSession(false);
        throw new Error('Akun Google belum terhubung. Silakan Sign in with Google terlebih dahulu.');
      }
      const cfg = ppdbIntegrationStatus?.sheetsConfig;
      const targetSpreadsheetId = opts?.spreadsheetId || cfg?.spreadsheetId || '';
      if (!targetSpreadsheetId) {
        throw new Error('ID Google Spreadsheet SPMB belum ditentukan.');
      }
      const targetSheetName = opts?.sheetName || cfg?.sheetName || 'Pendaftar SPMB';
      const targetGelombangSheetName =
        opts?.gelombangSheetName || cfg?.gelombangSheetName || 'Gelombang SPMB';

      setSheetsAutoSyncBusy(true);
      setSheetsAutoSyncError(null);
      try {
        const currentPendaftar = stateRef.current.ppdbPendaftar;
        const currentGelombang = stateRef.current.ppdbGelombang;
        const writeRes = await writeAllPpdbToSpreadsheet(
          token,
          targetSpreadsheetId,
          targetSheetName,
          targetGelombangSheetName,
          currentPendaftar,
          currentGelombang
        );
        const nowIso = new Date().toISOString();
        lastSyncedSheetsDigestRef.current = buildCurrentPpdbDigest(
          currentPendaftar,
          currentGelombang
        );
        await savePpdbSheetsConfig({
          spreadsheetId: targetSpreadsheetId,
          spreadsheetTitle: opts?.spreadsheetTitle || cfg?.spreadsheetTitle || '',
          sheetName: writeRes.resolvedSheetName,
          gelombangSheetName: writeRes.resolvedGelombangSheetName,
          autoSyncEnabled:
            opts?.enableAutoSync !== undefined ? opts.enableAutoSync : cfg?.autoSyncEnabled,
          lastSyncedAt: nowIso,
        });
        return {
          updatedPendaftarRows: writeRes.updatedPendaftarRows,
          updatedGelombangRows: writeRes.updatedGelombangRows,
          resolvedSheetName: writeRes.resolvedSheetName,
          resolvedGelombangSheetName: writeRes.resolvedGelombangSheetName,
          lastSyncedAt: nowIso,
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal menyinkronkan ke Google Sheets.';
        if (msg.includes('kedaluwarsa')) {
          setGoogleSheetsConnected(false);
          setSheetsAutoSyncConfirmedSession(false);
        }
        setSheetsAutoSyncError(msg);
        throw err;
      } finally {
        setSheetsAutoSyncBusy(false);
      }
    },
    [buildCurrentPpdbDigest, ppdbIntegrationStatus?.sheetsConfig, savePpdbSheetsConfig]
  );

  const enableSheetsAutoSyncSession: SimmContextValue['enableSheetsAutoSyncSession'] = async (
    spreadsheetIdOverride
  ) => {
    const saved = await savePpdbSheetsConfig({
      ...(spreadsheetIdOverride ? { spreadsheetId: spreadsheetIdOverride } : {}),
      autoSyncEnabled: true,
    });
    if (!saved) return false;
    setSheetsAutoSyncConfirmedSession(true);
    try {
      await syncAllPpdbToSheetsNow({
        spreadsheetId: spreadsheetIdOverride,
        enableAutoSync: true,
      });
    } catch {
      // Error sudah tercatat di sheetsAutoSyncError
    }
    return true;
  };

  const disableSheetsAutoSync: SimmContextValue['disableSheetsAutoSync'] = async () => {
    setSheetsAutoSyncConfirmedSession(false);
    await savePpdbSheetsConfig({ autoSyncEnabled: false });
  };

  // Sinkronisasi Otomatis Global ke Google Spreadsheet setiap ada perubahan Pendaftar / Gelombang SPMB
  useEffect(() => {
    const cfg = ppdbIntegrationStatus?.sheetsConfig;
    if (
      !googleSheetsConnected ||
      !sheetsAutoSyncConfirmedSession ||
      !cfg?.autoSyncEnabled ||
      !cfg.spreadsheetId ||
      !getInMemoryGoogleSheetsToken()
    ) {
      return;
    }

    const digest = buildCurrentPpdbDigest(state.ppdbPendaftar, state.ppdbGelombang);
    if (digest === lastSyncedSheetsDigestRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      void syncAllPpdbToSheetsNow({ enableAutoSync: true }).catch(() => {
        // Error disimpan ke sheetsAutoSyncError agar dapat dilihat di panel integrasi
      });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [
    buildCurrentPpdbDigest,
    googleSheetsConnected,
    ppdbIntegrationStatus?.sheetsConfig,
    sheetsAutoSyncConfirmedSession,
    state.ppdbGelombang,
    state.ppdbPendaftar,
    syncAllPpdbToSheetsNow,
  ]);

  const syncPpdbWithSupabase: SimmContextValue['syncPpdbWithSupabase'] = async (direction) => {
    const token = authTokenRef.current;
    if (!token) {
      return { ok: false, error: 'Silakan login sebagai Admin/Staf terlebih dahulu.' };
    }
    try {
      const res = await fetch('/api/spmb/supabase/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ direction, sourceClientId: clientIdRef.current }),
      });
      const payload = (await res.json()) as {
        ok: boolean;
        pushedCount?: number;
        pulledCount?: number;
        gelombangPushedCount?: number;
        gelombangPulledCount?: number;
        version?: number;
        ppdbPendaftar?: PpdbPendaftar[];
        ppdbGelombang?: PpdbGelombang[];
        error?: string;
      };
      if (!res.ok || !payload.ok) {
        return { ok: false, error: payload.error || 'Sinkronisasi Supabase SPMB gagal.' };
      }
      if (payload.version) {
        serverVersionRef.current = Math.max(serverVersionRef.current, payload.version);
      }
      if (Array.isArray(payload.ppdbPendaftar) || Array.isArray(payload.ppdbGelombang)) {
        setStateRaw((prev) => {
          const next = {
            ...prev,
            ...(Array.isArray(payload.ppdbPendaftar)
              ? { ppdbPendaftar: payload.ppdbPendaftar }
              : {}),
            ...(Array.isArray(payload.ppdbGelombang)
              ? { ppdbGelombang: payload.ppdbGelombang }
              : {}),
          };
          stateRef.current = next;
          return next;
        });
        broadcastRef.current?.postMessage({
          type: 'state_updated',
          version: payload.version ?? serverVersionRef.current,
          sourceClientId: clientIdRef.current,
        });
      }
      void getPpdbIntegrationStatus();
      return {
        ok: true,
        pushedCount: payload.pushedCount ?? 0,
        pulledCount: payload.pulledCount ?? 0,
        gelombangPushedCount: payload.gelombangPushedCount ?? 0,
        gelombangPulledCount: payload.gelombangPulledCount ?? 0,
      };
    } catch {
      return { ok: false, error: 'Gagal menghubungi server saat sinkronisasi Supabase SPMB.' };
    }
  };

  const importPpdbFromSheets: SimmContextValue['importPpdbFromSheets'] = async (
    items,
    gelombangItems
  ) => {
    const token = authTokenRef.current;
    if (!token) {
      return { ok: false, error: 'Silakan login sebagai Admin/Staf terlebih dahulu.' };
    }
    try {
      const res = await fetch('/api/spmb/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items,
          gelombangItems,
          sourceClientId: clientIdRef.current,
        }),
      });
      const payload = (await res.json()) as {
        ok: boolean;
        importedCount?: number;
        gelombangImportedCount?: number;
        supabaseSynced?: boolean;
        version?: number;
        ppdbPendaftar?: PpdbPendaftar[];
        ppdbGelombang?: PpdbGelombang[];
        error?: string;
      };
      if (!res.ok || !payload.ok) {
        return { ok: false, error: payload.error || 'Gagal mengimpor data SPMB.' };
      }
      if (payload.version) {
        serverVersionRef.current = Math.max(serverVersionRef.current, payload.version);
      }
      if (Array.isArray(payload.ppdbPendaftar) || Array.isArray(payload.ppdbGelombang)) {
        setStateRaw((prev) => {
          const next = {
            ...prev,
            ...(Array.isArray(payload.ppdbPendaftar)
              ? { ppdbPendaftar: payload.ppdbPendaftar }
              : {}),
            ...(Array.isArray(payload.ppdbGelombang)
              ? { ppdbGelombang: payload.ppdbGelombang }
              : {}),
          };
          stateRef.current = next;
          return next;
        });
        broadcastRef.current?.postMessage({
          type: 'state_updated',
          version: payload.version ?? serverVersionRef.current,
          sourceClientId: clientIdRef.current,
        });
      }
      return {
        ok: true,
        importedCount: payload.importedCount ?? 0,
        gelombangImportedCount: payload.gelombangImportedCount ?? 0,
        supabaseSynced: payload.supabaseSynced ?? false,
      };
    } catch {
      return { ok: false, error: 'Gagal menghubungi server saat mengimpor SPMB.' };
    }
  };

  const syncPpdbWithAppsScript: SimmContextValue['syncPpdbWithAppsScript'] = async (opts) => {
    const token = authTokenRef.current;
    if (!token) {
      return { ok: false, error: 'Silakan login sebagai Admin/Staf terlebih dahulu.' };
    }
    try {
      const res = await fetch('/api/spmb/appscript/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: opts.action,
          ...(opts.appsScriptUrl !== undefined ? { appsScriptUrl: opts.appsScriptUrl } : {}),
          sourceClientId: clientIdRef.current,
        }),
      });
      const payload = (await res.json()) as {
        ok: boolean;
        updatedPendaftar?: number;
        updatedGelombang?: number;
        pulledPendaftar?: number;
        pulledGelombang?: number;
        supabaseSynced?: boolean;
        version?: number;
        ppdbPendaftar?: PpdbPendaftar[];
        ppdbGelombang?: PpdbGelombang[];
        sheetsConfig?: PpdbSheetsConfigState;
        error?: string;
      };
      if (payload.sheetsConfig) {
        setPpdbIntegrationStatus((prev) =>
          prev
            ? { ...prev, sheetsConfig: payload.sheetsConfig! }
            : {
                ok: true,
                supabaseConfigured: false,
                supabaseTable: 'ppdb_pendaftar',
                sheetsConfig: payload.sheetsConfig!,
              }
        );
      }
      if (!res.ok || !payload.ok) {
        return {
          ok: false,
          sheetsConfig: payload.sheetsConfig,
          error: payload.error || 'Sinkronisasi Google Apps Script SPMB gagal.',
        };
      }
      if (payload.version) {
        serverVersionRef.current = Math.max(serverVersionRef.current, payload.version);
      }
      if (Array.isArray(payload.ppdbPendaftar) || Array.isArray(payload.ppdbGelombang)) {
        setStateRaw((prev) => {
          const next = {
            ...prev,
            ...(Array.isArray(payload.ppdbPendaftar)
              ? { ppdbPendaftar: payload.ppdbPendaftar }
              : {}),
            ...(Array.isArray(payload.ppdbGelombang)
              ? { ppdbGelombang: payload.ppdbGelombang }
              : {}),
          };
          stateRef.current = next;
          return next;
        });
        broadcastRef.current?.postMessage({
          type: 'state_updated',
          version: payload.version ?? serverVersionRef.current,
          sourceClientId: clientIdRef.current,
        });
      }
      return {
        ok: true,
        updatedPendaftar: payload.updatedPendaftar ?? 0,
        updatedGelombang: payload.updatedGelombang ?? 0,
        pulledPendaftar: payload.pulledPendaftar ?? 0,
        pulledGelombang: payload.pulledGelombang ?? 0,
        supabaseSynced: payload.supabaseSynced ?? false,
        sheetsConfig: payload.sheetsConfig,
      };
    } catch {
      return {
        ok: false,
        error: 'Gagal menghubungi server saat menjalankan sinkronisasi Apps Script.',
      };
    }
  };

  const updateSekolahInfo: SimmContextValue['updateSekolahInfo'] = (patch, options) => {
    setState((prev) => ({
      ...prev,
      sekolahInfo: { ...prev.sekolahInfo, ...patch },
    }));
    if (!options?.silent) {
      showToast('Identitas & profil madrasah berhasil diperbarui ke seluruh aplikasi.');
    }
  };

  const tambahBerita: SimmContextValue['tambahBerita'] = (berita) => {
    const newItem: BeritaSekolah = { ...berita, id: `b-${Date.now()}` };
    setState((prev) => ({ ...prev, berita: [newItem, ...prev.berita] }));
    showToast('Berita & pengumuman baru berhasil diterbitkan ke website publik.');
  };

  const editBerita: SimmContextValue['editBerita'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      berita: prev.berita.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
    showToast('Berita berhasil diperbarui.');
  };

  const togglePublikasiBerita = (id: string) => {
    setState((prev) => ({
      ...prev,
      berita: prev.berita.map((b) =>
        b.id === id ? { ...b, dipublikasikan: !b.dipublikasikan } : b
      ),
    }));
    showToast('Status publikasi berita diperbarui.');
  };

  const hapusBerita = (id: string) => {
    setState((prev) => ({
      ...prev,
      berita: prev.berita.filter((b) => b.id !== id),
    }));
    showToast('Berita berhasil dihapus.');
  };

  const tambahAgenda: SimmContextValue['tambahAgenda'] = (item) => {
    const newItem: AgendaAkademik = { ...item, id: `ag-${Date.now()}` };
    setState((prev) => ({ ...prev, agenda: [newItem, ...prev.agenda] }));
    showToast('Agenda madrasah baru berhasil ditambahkan.');
  };

  const editAgenda: SimmContextValue['editAgenda'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      agenda: prev.agenda.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
    showToast('Agenda madrasah berhasil diperbarui.');
  };

  const hapusAgenda = (id: string) => {
    setState((prev) => ({ ...prev, agenda: prev.agenda.filter((a) => a.id !== id) }));
    showToast('Agenda madrasah dihapus.');
  };

  const tambahPrestasi: SimmContextValue['tambahPrestasi'] = (item) => {
    const newItem: PrestasiItem = { ...item, id: `pres-${Date.now()}` };
    setState((prev) => ({ ...prev, prestasiList: [newItem, ...prev.prestasiList] }));
    showToast('Data prestasi baru berhasil ditambahkan.');
  };

  const editPrestasi: SimmContextValue['editPrestasi'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      prestasiList: prev.prestasiList.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    showToast('Data prestasi berhasil diperbarui.');
  };

  const hapusPrestasi = (id: string) => {
    setState((prev) => ({
      ...prev,
      prestasiList: prev.prestasiList.filter((p) => p.id !== id),
    }));
    showToast('Data prestasi dihapus.');
  };

  const tambahGaleri: SimmContextValue['tambahGaleri'] = (item) => {
    const newItem: GaleriItem = { ...item, id: `gal-${Date.now()}` };
    setState((prev) => ({ ...prev, galeriList: [newItem, ...prev.galeriList] }));
    showToast('Foto kegiatan baru berhasil ditambahkan ke Galeri.');
  };

  const editGaleri: SimmContextValue['editGaleri'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      galeriList: prev.galeriList.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
    showToast('Item galeri berhasil diperbarui.');
  };

  const hapusGaleri = (id: string) => {
    setState((prev) => ({ ...prev, galeriList: prev.galeriList.filter((g) => g.id !== id) }));
    showToast('Foto galeri dihapus.');
  };

  const tambahFasilitas: SimmContextValue['tambahFasilitas'] = (item) => {
    const newItem: FasilitasItem = { ...item, id: `fas-${Date.now()}` };
    setState((prev) => ({ ...prev, fasilitasList: [newItem, ...prev.fasilitasList] }));
    showToast('Data fasilitas baru berhasil ditambahkan.');
  };

  const editFasilitas: SimmContextValue['editFasilitas'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      fasilitasList: prev.fasilitasList.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
    showToast('Data fasilitas berhasil diperbarui.');
  };

  const hapusFasilitas = (id: string) => {
    setState((prev) => ({
      ...prev,
      fasilitasList: prev.fasilitasList.filter((f) => f.id !== id),
    }));
    showToast('Data fasilitas dihapus.');
  };

  const tambahKarya: SimmContextValue['tambahKarya'] = (item) => {
    const newItem: KaryaSiswaItem = { ...item, id: `karya-${Date.now()}` };
    setState((prev) => ({ ...prev, karyaList: [newItem, ...prev.karyaList] }));
    showToast('Karya siswa baru berhasil ditambahkan.');
  };

  const editKarya: SimmContextValue['editKarya'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      karyaList: prev.karyaList.map((k) => (k.id === id ? { ...k, ...patch } : k)),
    }));
    showToast('Karya siswa berhasil diperbarui.');
  };

  const hapusKarya = (id: string) => {
    setState((prev) => ({
      ...prev,
      karyaList: prev.karyaList.filter((k) => k.id !== id),
    }));
    showToast('Karya siswa dihapus.');
  };

  const updateProgramPilar: SimmContextValue['updateProgramPilar'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      pilarProgramList: prev.pilarProgramList.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    showToast('Program unggulan MI berhasil diperbarui.');
  };

  const tambahFaq: SimmContextValue['tambahFaq'] = (item) => {
    const newItem: FaqItem = { ...item, id: `faq-${Date.now()}` };
    setState((prev) => ({ ...prev, faqList: [...prev.faqList, newItem] }));
    showToast('Pertanyaan FAQ baru berhasil ditambahkan.');
  };

  const editFaq: SimmContextValue['editFaq'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      faqList: prev.faqList.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
    showToast('Pertanyaan FAQ berhasil diperbarui.');
  };

  const hapusFaq = (id: string) => {
    setState((prev) => ({
      ...prev,
      faqList: prev.faqList.filter((f) => f.id !== id),
    }));
    showToast('Pertanyaan FAQ dihapus.');
  };

  const tambahDokumen: SimmContextValue['tambahDokumen'] = (item) => {
    const newItem: DokumenUnduhanItem = { ...item, id: `dok-${Date.now()}` };
    setState((prev) => ({ ...prev, dokumenList: [newItem, ...prev.dokumenList] }));
    showToast('Dokumen Informasi lainnya berhasil ditambahkan.');
  };

  const editDokumen: SimmContextValue['editDokumen'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      dokumenList: prev.dokumenList.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
    showToast('Dokumen Informasi lainnya berhasil diperbarui.');
  };

  const hapusDokumen = (id: string) => {
    setState((prev) => ({
      ...prev,
      dokumenList: prev.dokumenList.filter((d) => d.id !== id),
    }));
    showToast('Dokumen Informasi lainnya dihapus.');
  };

  const uploadDokumenFile: SimmContextValue['uploadDokumenFile'] = async (file) => {
    const token = authTokenRef.current;
    if (!token) {
      const msg = 'Sesi login tidak ditemukan. Silakan login kembali sebagai admin.';
      showToast(msg);
      return { ok: false, error: msg };
    }
    const maxBytes = 15 * 1024 * 1024;
    if (file.size <= 0) {
      return { ok: false, error: 'File kosong dan tidak dapat diunggah.' };
    }
    if (file.size > maxBytes) {
      return { ok: false, error: 'Ukuran file melebihi batas maksimum 15 MB.' };
    }

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            resolve(reader.result);
          } else {
            reject(new Error('Gagal membaca file.'));
          }
        };
        reader.onerror = () => reject(new Error('Gagal membaca file dari perangkat.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/dokumen/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          dataBase64: dataUrl,
        }),
      });

      const payload = (await res.json()) as {
        ok?: boolean;
        fileUrl?: string;
        fileName?: string;
        fileSizeBytes?: number;
        format?: DokumenUnduhanItem['format'];
        mimeType?: string;
        error?: string;
      };

      if (!res.ok || !payload.ok || !payload.fileUrl) {
        const errMsg = payload.error || `Gagal mengunggah file (HTTP ${res.status}).`;
        showToast(errMsg);
        return { ok: false, error: errMsg };
      }

      const bytes = Number(payload.fileSizeBytes || file.size);
      const ukuran =
        bytes >= 1024 * 1024
          ? `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
          : `${Math.max(1, Math.round(bytes / 1024))} KB`;

      showToast(`Berkas "${payload.fileName || file.name}" berhasil diunggah.`);
      return {
        ok: true,
        fileUrl: payload.fileUrl,
        fileName: payload.fileName || file.name,
        ukuran,
        format: payload.format || 'PDF',
        fileMimeType: payload.mimeType || file.type,
      };
    } catch {
      const errMsg = 'Gagal mengunggah berkas ke server. Periksa koneksi jaringan.';
      showToast(errMsg);
      return { ok: false, error: errMsg };
    }
  };

  const updateInfoLainnyaConfig: SimmContextValue['updateInfoLainnyaConfig'] = (patch) => {
    setState((prev) => ({
      ...prev,
      infoLainnyaConfig: {
        ...prev.infoLainnyaConfig,
        ...patch,
        kategoriLabels: {
          ...prev.infoLainnyaConfig.kategoriLabels,
          ...(patch.kategoriLabels ?? {}),
        },
      },
    }));
    showToast('Label kategori & pengaturan menu Informasi lainnya berhasil disimpan.');
  };

  const incrementDokumenDownload = (id: string) => {
    setStateRaw((prev) => {
      const next = {
        ...prev,
        dokumenList: prev.dokumenList.map((d) =>
          d.id === id ? { ...d, downloads: d.downloads + 1 } : d
        ),
      };
      stateRef.current = next;
      return next;
    });
    void fetch('/api/public/dokumen-download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, sourceClientId: clientIdRef.current }),
    })
      .then(async (res) => {
        if (!res.ok) return;
        const payload = (await res.json()) as { version?: number };
        if (payload.version) {
          serverVersionRef.current = Math.max(serverVersionRef.current, payload.version);
          broadcastRef.current?.postMessage({
            type: 'state_updated',
            version: payload.version,
            sourceClientId: clientIdRef.current,
          });
        }
      })
      .catch(() => {
        // Abaikan jika gagal terhubung
      });
  };

  const tambahSiswa: SimmContextValue['tambahSiswa'] = (siswa) => {
    const newItem: Siswa = { ...siswa, id: `s-${Date.now()}` };
    setState((prev) => ({ ...prev, siswa: [newItem, ...prev.siswa] }));
    showToast(`Data siswa ${siswa.nama_lengkap} berhasil disimpan.`);
  };

  const editSiswa: SimmContextValue['editSiswa'] = (id, patch) => {
    let updatedName = '';
    setState((prev) => ({
      ...prev,
      siswa: prev.siswa.map((s) => {
        if (s.id !== id) return s;
        const updated: Siswa = { ...s, ...patch };
        updatedName = updated.nama_lengkap;
        return updated;
      }),
    }));
    showToast(`Data siswa ${updatedName || 'terpilih'} berhasil diperbarui.`);
  };

  const hapusSiswa: SimmContextValue['hapusSiswa'] = (id) => {
    const target = stateRef.current.siswa.find((s) => s.id === id);
    setState((prev) => ({
      ...prev,
      siswa: prev.siswa.filter((s) => s.id !== id),
      absensi: prev.absensi.filter((a) => a.siswa_id !== id),
      piketLogs: prev.piketLogs.filter((p) => p.siswa_id !== id),
      nilai: prev.nilai.filter((n) => n.siswa_id !== id),
      catatanRapor: prev.catatanRapor.filter((c) => c.siswa_id !== id),
    }));
    showToast(`Data siswa ${target?.nama_lengkap ?? ''} berhasil dihapus.`);
  };

  const tambahGtk: SimmContextValue['tambahGtk'] = (gtk) => {
    const newItem: ProfileGtk = { ...gtk, id: `gtk-${Date.now()}` };
    setState((prev) => ({ ...prev, profiles: [...prev.profiles, newItem] }));
    showToast(`Data GTK ${gtk.nama} berhasil ditambahkan.`);
  };

  const editGtk: SimmContextValue['editGtk'] = (id, patch) => {
    let updatedName = '';
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((g) => {
        if (g.id !== id) return g;
        const updated: ProfileGtk = { ...g, ...patch };
        updatedName = updated.nama;
        return updated;
      }),
    }));
    showToast(`Data GTK ${updatedName || 'terpilih'} berhasil diperbarui.`);
  };

  const hapusGtk: SimmContextValue['hapusGtk'] = (id) => {
    const target = stateRef.current.profiles.find((g) => g.id === id);
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.filter((g) => g.id !== id),
    }));
    showToast(`Data GTK ${target?.nama ?? ''} berhasil dihapus.`);
  };

  const updateKehadiranGtk: SimmContextValue['updateKehadiranGtk'] = (id, status) => {
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((g) =>
        g.id === id ? { ...g, status_kehadiran_hari_ini: status } : g
      ),
    }));
    showToast('Status kehadiran GTK hari ini diperbarui.');
  };

  const cekBentrokJadwal: SimmContextValue['cekBentrokJadwal'] = (
    hari,
    jam_ke,
    guru_id,
    excludeId
  ) => {
    return stateRef.current.jadwal.find(
      (j) => j.hari === hari && j.jam_ke === jam_ke && j.guru_id === guru_id && j.id !== excludeId
    );
  };

  const tambahJadwal: SimmContextValue['tambahJadwal'] = (item) => {
    const current = stateRef.current;
    const conflict = current.jadwal.find(
      (j) => j.hari === item.hari && j.jam_ke === item.jam_ke && j.guru_id === item.guru_id
    );
    if (conflict) {
      const kelasBentrok =
        current.kelas.find((k) => k.id === conflict.kelas_id)?.nama_kelas ?? conflict.kelas_id;
      const guruNama = current.profiles.find((g) => g.id === item.guru_id)?.nama ?? 'Guru tersebut';
      return {
        ok: false,
        conflict,
        message: `Jadwal bentrok! ${guruNama} sudah mengajar di Kelas ${kelasBentrok} pada hari ${item.hari} Jam ke-${item.jam_ke}.`,
      };
    }

    const slotKelasTerisi = current.jadwal.find(
      (j) => j.hari === item.hari && j.jam_ke === item.jam_ke && j.kelas_id === item.kelas_id
    );
    if (slotKelasTerisi) {
      const kelasNama = current.kelas.find((k) => k.id === item.kelas_id)?.nama_kelas ?? '';
      return {
        ok: false,
        conflict: slotKelasTerisi,
        message: `Slot Kelas ${kelasNama} pada hari ${item.hari} Jam ke-${item.jam_ke} sudah terisi mata pelajaran lain.`,
      };
    }

    const newItem: JadwalPelajaran = { ...item, id: `j-${Date.now()}` };
    setState((prev) => ({ ...prev, jadwal: [...prev.jadwal, newItem] }));
    showToast('Jadwal pelajaran baru berhasil disimpan tanpa bentrok.');
    return { ok: true };
  };

  const hapusJadwal = (id: string) => {
    setState((prev) => ({ ...prev, jadwal: prev.jadwal.filter((j) => j.id !== id) }));
    showToast('Slot jadwal dihapus.');
  };

  const tambahKas: SimmContextValue['tambahKas'] = (item) => {
    const newItem: KasAdministrasi = { ...item, id: `kas-${Date.now()}` };
    setState((prev) => ({ ...prev, kas: [newItem, ...prev.kas] }));
    showToast('Catatan kas administrasi berhasil disimpan.');
  };

  const catatPiketSiswa: SimmContextValue['catatPiketSiswa'] = (log) => {
    const newLog: PiketLogSiswa = { ...log, id: `pk-${Date.now()}` };

    // Otomatis sinkron ke absensi harian agar terlihat di Wali Kelas & kartu Orang Tua
    const statusMap: Record<PiketLogSiswa['jenis_kejadian'], StatusAbsensi> = {
      Terlambat: 'Terlambat',
      'Izin Pulang Awal': 'Izin',
      'Sakit di UKS': 'Sakit',
    };
    const mappedStatus = statusMap[log.jenis_kejadian];
    const catatanGabungan = `${log.jenis_kejadian} (${log.waktu}) — ${log.keterangan}`;

    setState((prev) => {
      const existingIndex = prev.absensi.findIndex(
        (a) => a.tanggal === log.tanggal && a.siswa_id === log.siswa_id
      );
      const updatedAbsensi = [...prev.absensi];
      const absenRecord: AbsensiHarian = {
        id: existingIndex >= 0 ? updatedAbsensi[existingIndex].id : `ab-pk-${Date.now()}`,
        tanggal: log.tanggal,
        siswa_id: log.siswa_id,
        kelas_id: log.kelas_id,
        status: mappedStatus,
        catatan: catatanGabungan,
        sumber: 'Guru Piket',
      };
      if (existingIndex >= 0) {
        updatedAbsensi[existingIndex] = absenRecord;
      } else {
        updatedAbsensi.unshift(absenRecord);
      }

      return {
        ...prev,
        piketLogs: [newLog, ...prev.piketLogs],
        absensi: updatedAbsensi,
      };
    });

    const siswaNama = stateRef.current.siswa.find((s) => s.id === log.siswa_id)?.nama_lengkap ?? 'Siswa';
    showToast(
      `Catatan piket ${siswaNama} (${log.jenis_kejadian}) tersimpan & otomatis masuk ke absensi Wali Kelas dan Orang Tua.`
    );
  };

  const tambahBukuTamu: SimmContextValue['tambahBukuTamu'] = (tamu) => {
    const newItem: BukuTamu = { ...tamu, id: `bt-${Date.now()}` };
    setState((prev) => ({ ...prev, bukuTamu: [newItem, ...prev.bukuTamu] }));
    showToast(`Kunjungan ${tamu.nama_tamu} berhasil dicatat di Buku Tamu.`);
  };

  const tambahGuruPengganti: SimmContextValue['tambahGuruPengganti'] = (gp) => {
    const newItem: GuruPengganti = { ...gp, id: `gp-${Date.now()}` };
    setState((prev) => ({ ...prev, guruPengganti: [newItem, ...prev.guruPengganti] }));
    showToast('Penugasan guru pengganti berhasil disimpan.');
  };

  const tandaiSemuaHadir: SimmContextValue['tandaiSemuaHadir'] = (
    kelasId,
    tanggal = TODAY_ISO
  ) => {
    const kelasStudents = stateRef.current.siswa.filter((s) => s.kelas_id === kelasId && s.status_aktif === 'Aktif');
    let updatedCount = 0;
    let preservedPiket = 0;

    setState((prev) => {
      const nextAbsensi = [...prev.absensi];
      kelasStudents.forEach((student) => {
        const idx = nextAbsensi.findIndex(
          (a) => a.tanggal === tanggal && a.siswa_id === student.id
        );
        if (idx >= 0 && nextAbsensi[idx].sumber === 'Guru Piket') {
          preservedPiket += 1;
          return;
        }
        const record: AbsensiHarian = {
          id: idx >= 0 ? nextAbsensi[idx].id : `ab-${tanggal}-${student.id}`,
          tanggal,
          siswa_id: student.id,
          kelas_id: kelasId,
          status: 'Hadir',
          catatan: idx >= 0 ? nextAbsensi[idx].catatan : undefined,
          sumber: 'Wali Kelas',
        };
        if (idx >= 0) {
          nextAbsensi[idx] = record;
        } else {
          nextAbsensi.unshift(record);
        }
        updatedCount += 1;
      });
      return { ...prev, absensi: nextAbsensi };
    });

    showToast(
      `Absensi Kelas diperbarui (${updatedCount} siswa Hadir${
        preservedPiket > 0 ? `, ${preservedPiket} catatan Guru Piket tetap dipertahankan` : ''
      }).`
    );
    return { updatedCount, preservedPiket };
  };

  const setAbsensiSiswa: SimmContextValue['setAbsensiSiswa'] = (
    siswaId,
    kelasId,
    status,
    tanggal = TODAY_ISO,
    catatan
  ) => {
    setState((prev) => {
      const next = [...prev.absensi];
      const idx = next.findIndex((a) => a.tanggal === tanggal && a.siswa_id === siswaId);
      const record: AbsensiHarian = {
        id: idx >= 0 ? next[idx].id : `ab-${tanggal}-${siswaId}`,
        tanggal,
        siswa_id: siswaId,
        kelas_id: kelasId,
        status,
        catatan: catatan ?? (idx >= 0 ? next[idx].catatan : undefined),
        sumber: 'Wali Kelas',
      };
      if (idx >= 0) {
        next[idx] = record;
      } else {
        next.unshift(record);
      }
      return { ...prev, absensi: next };
    });
    showToast('Perubahan status kehadiran siswa berhasil disimpan.');
  };

  const simpanNilaiSiswa: SimmContextValue['simpanNilaiSiswa'] = ({
    siswaId,
    kelasId,
    mapelId,
    harian,
    pts,
    pas,
  }) => {
    const mapelObj = stateRef.current.mapel.find((m) => m.id === mapelId);
    const kkm = mapelObj?.kkm ?? 75;
    const namaMapel = mapelObj?.nama_mapel ?? 'Mata Pelajaran';
    const akhir = hitungNilaiAkhir(harian, pts, pas);
    const predikat = hitungPredikat(akhir, kkm);
    const deskripsi = buatDeskripsiCapaian(predikat, namaMapel);

    setState((prev) => {
      const next = [...prev.nilai];
      const idx = next.findIndex(
        (n) => n.siswa_id === siswaId && n.mapel_id === mapelId && n.kelas_id === kelasId
      );
      const record: NilaiSiswa = {
        id: idx >= 0 ? next[idx].id : `n-${siswaId}-${mapelId}`,
        siswa_id: siswaId,
        kelas_id: kelasId,
        mapel_id: mapelId,
        tahun_ajaran_id: 'ta-2026-1',
        nilai_harian: harian,
        nilai_pts: pts,
        nilai_pas: pas,
        nilai_akhir: akhir,
        predikat,
        deskripsi,
        status_kirim: idx >= 0 ? next[idx].status_kirim : 'Draf',
      };
      if (idx >= 0) {
        next[idx] = record;
      } else {
        next.push(record);
      }
      return { ...prev, nilai: next };
    });
  };

  const kirimNilaiKeWaliKelas: SimmContextValue['kirimNilaiKeWaliKelas'] = (kelasId, mapelId) => {
    let count = 0;
    setState((prev) => {
      const nextNilai = prev.nilai.map((n) => {
        if (n.kelas_id === kelasId && n.mapel_id === mapelId) {
          count += 1;
          return { ...n, status_kirim: 'Terkirim ke Wali Kelas' as const };
        }
        return n;
      });
      return {
        ...prev,
        nilai: nextNilai,
      };
    });
    const kelasNama = stateRef.current.kelas.find((k) => k.id === kelasId)?.nama_kelas ?? '';
    const mapelNama = stateRef.current.mapel.find((m) => m.id === mapelId)?.nama_mapel ?? '';
    showToast(`Nilai ${mapelNama} Kelas ${kelasNama} berhasil dikirim ke Wali Kelas.`);
    return count;
  };

  const simpanCatatanRapor: SimmContextValue['simpanCatatanRapor'] = ({
    siswaId,
    kelasId,
    catatan_wali_kelas,
    ekstrakurikuler,
    peringkat_kelas,
  }) => {
    setState((prev) => {
      const next = [...prev.catatanRapor];
      const idx = next.findIndex((c) => c.siswa_id === siswaId && c.kelas_id === kelasId);
      const record: CatatanRapor = {
        id: idx >= 0 ? next[idx].id : `cr-${siswaId}`,
        siswa_id: siswaId,
        kelas_id: kelasId,
        tahun_ajaran_id: 'ta-2026-1',
        catatan_wali_kelas,
        ekstrakurikuler,
        peringkat_kelas: peringkat_kelas ?? (idx >= 0 ? next[idx].peringkat_kelas : undefined),
        keputusan_kenaikan: 'Berlanjut ke Semester Genap Tahun Ajaran 2026/2027',
      };
      if (idx >= 0) {
        next[idx] = record;
      } else {
        next.push(record);
      }
      return { ...prev, catatanRapor: next };
    });
    showToast('Catatan wali kelas & nilai ekstrakurikuler berhasil disimpan.');
  };

  const tambahJurnal: SimmContextValue['tambahJurnal'] = (item) => {
    const newItem: JurnalMengajar = { ...item, id: `jr-${Date.now()}` };
    setState((prev) => ({ ...prev, jurnal: [newItem, ...prev.jurnal] }));
    showToast('Jurnal materi harian berhasil disimpan.');
  };

  return (
    <SimmContext.Provider
      value={{
        ...state,
        state,
        setState,
        activeRole,
        setActiveRole,
        adminMenu,
        setAdminMenu,
        deviceMode,
        setDeviceMode,
        isDesktop,
        currentUser,
        loginWithCredentials,
        logoutAccount,
        flushPendingChanges,
        ubahPasswordAkun,
        toggleStatusAkun,
        hapusAkun,
        tambahAkun,
        toastMessage,
        showToast,
        resetDemoData,
        menuDrawerOpen,
        setMenuDrawerOpen,
        daftarPpdbOnline,
        updateStatusPpdb,
        terimaDanMasukKelas1,
        updatePpdbGelombang,
        ppdbIntegrationStatus,
        googleSheetsConnected,
        googleSheetsEmail,
        sheetsAutoSyncConfirmedSession,
        sheetsAutoSyncBusy,
        sheetsAutoSyncError,
        getPpdbIntegrationStatus,
        savePpdbSheetsConfig,
        connectGoogleSheetsAccount,
        disconnectGoogleSheetsAccount,
        enableSheetsAutoSyncSession,
        disableSheetsAutoSync,
        syncAllPpdbToSheetsNow,
        syncPpdbWithSupabase,
        importPpdbFromSheets,
        syncPpdbWithAppsScript,
        updateSekolahInfo,
        tambahBerita,
        editBerita,
        togglePublikasiBerita,
        hapusBerita,
        tambahAgenda,
        editAgenda,
        hapusAgenda,
        tambahPrestasi,
        editPrestasi,
        hapusPrestasi,
        tambahGaleri,
        editGaleri,
        hapusGaleri,
        tambahFasilitas,
        editFasilitas,
        hapusFasilitas,
        tambahKarya,
        editKarya,
        hapusKarya,
        updateProgramPilar,
        tambahFaq,
        editFaq,
        hapusFaq,
        tambahDokumen,
        editDokumen,
        hapusDokumen,
        uploadDokumenFile,
        incrementDokumenDownload,
        updateInfoLainnyaConfig,
        tambahSiswa,
        editSiswa,
        hapusSiswa,
        tambahGtk,
        editGtk,
        hapusGtk,
        updateKehadiranGtk,
        cekBentrokJadwal,
        tambahJadwal,
        hapusJadwal,
        tambahKas,
        catatPiketSiswa,
        tambahBukuTamu,
        tambahGuruPengganti,
        tandaiSemuaHadir,
        setAbsensiSiswa,
        simpanNilaiSiswa,
        kirimNilaiKeWaliKelas,
        simpanCatatanRapor,
        tambahJurnal,
      }}
    >
      {children}
    </SimmContext.Provider>
  );
};

export function useSimm(): SimmContextValue {
  const ctx = useContext(SimmContext);
  if (!ctx) {
    throw new Error('useSimm harus digunakan di dalam SimmProvider');
  }
  return ctx;
}
