import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  INITIAL_ABSENSI,
  INITIAL_ACCOUNTS,
  INITIAL_AGENDA,
  INITIAL_BERITA,
  INITIAL_BUKU_TAMU,
  INITIAL_CATATAN_RAPOR,
  INITIAL_DOKUMEN,
  INITIAL_FASILITAS,
  INITIAL_GALERI,
  INITIAL_GURU_PENGGANTI,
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
import { isSupabaseConfigured } from '../lib/supabase';
import {
  fetchAllFromSheets,
  getSheetsConfig,
  isSheetsPrimaryActive,
  pollSheetsForUpdates,
  syncSingleTableToSheets,
} from '../lib/googleSheets';
import {
  AbsensiHarian,
  AgendaAkademik,
  AppUserAccount,
  AuthSession,
  BeritaSekolah,
  BukuTamu,
  CatatanRapor,
  DokumenUnduhanItem,
  EkskulSiswa,
  FasilitasItem,
  GaleriItem,
  GuruPengganti,
  HariSekolah,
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
  SekolahInfo,
  Siswa,
  StatusAbsensi,
  TahunAjaran,
} from '../types/simm';
import { buatDeskripsiCapaian, hitungNilaiAkhir, hitungPredikat } from '../utils/helpers';

const STORAGE_KEY = 'simm_syafiiyah_v3';
const AUTH_STORAGE_KEY = 'simm_auth_session_v2';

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
  pilarProgramList: ProgramPilarItem[];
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
  pilarProgramList: INITIAL_PILAR_PROGRAM,
});

const getInitialPersistedState = (): PersistedState => {
  const defaults = buildDefaultPersistedState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        ...defaults,
        ...parsed,
        sekolahInfo: {
          ...defaults.sekolahInfo,
          ...(parsed.sekolahInfo ?? {}),
        },
        accounts: parsed.accounts?.length ? parsed.accounts : defaults.accounts,
        karyaList: parsed.karyaList ?? defaults.karyaList,
        prestasiList: parsed.prestasiList ?? defaults.prestasiList,
        galeriList: parsed.galeriList ?? defaults.galeriList,
        fasilitasList: parsed.fasilitasList ?? defaults.fasilitasList,
        dokumenList: parsed.dokumenList ?? defaults.dokumenList,
        pilarProgramList: parsed.pilarProgramList ?? defaults.pilarProgramList,
      };
    }
  } catch {
    // Abaikan galat pembacaan cache peramban
  }
  return defaults;
};

const getInitialAuthSession = (): AuthSession | null => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as AuthSession;
    }
  } catch {
    // Abaikan galat cache sesi
  }
  return null;
};

interface SimmContextValue extends PersistedState {
  activeRole: RoleId;
  setActiveRole: (role: RoleId) => void;
  currentUser: AuthSession | null;
  loginWithCredentials: (
    username: string,
    password: string
  ) => { ok: boolean; user?: AuthSession; error?: string };
  logoutAccount: () => void;
  ubahPasswordAkun: (
    userId: string,
    oldPassword: string,
    newPassword: string
  ) => { ok: boolean; message: string };
  toggleStatusAkun: (userId: string) => void;
  supabaseReady: boolean;
  sheetsConnected: boolean;
  openSupabaseModal: boolean;
  setOpenSupabaseModal: (open: boolean) => void;
  supabaseModalTab: 'sheets' | 'script' | 'config' | 'sql' | 'guide';
  setSupabaseModalTab: (tab: 'sheets' | 'script' | 'config' | 'sql' | 'guide') => void;
  openDatabaseModal: (tab?: 'sheets' | 'script' | 'config' | 'sql' | 'guide') => void;
  refreshSupabaseStatus: () => void;
  refreshSheetsStatus: () => void;
  state: PersistedState;
  setState: React.Dispatch<React.SetStateAction<PersistedState>>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  resetDemoData: () => void;
  menuDrawerOpen: boolean;
  setMenuDrawerOpen: (open: boolean) => void;

  // PPDB & Publik
  daftarPpdbOnline: (
    data: Omit<PpdbPendaftar, 'id' | 'no_registrasi' | 'status_seleksi' | 'tanggal_daftar'>
  ) => PpdbPendaftar;
  updateStatusPpdb: (id: string, status: PpdbStatus, catatan?: string) => void;
  terimaDanMasukKelas1: (pendaftarId: string, targetKelasId?: string) => Siswa | null;
  updatePpdbGelombang: (id: string, patch: Partial<Omit<PpdbGelombang, 'id'>>) => void;

  // CMS Update Seluruh Aplikasi & Website
  updateSekolahInfo: (patch: Partial<SekolahInfo>) => void;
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
  tambahDokumen: (item: Omit<DokumenUnduhanItem, 'id'>) => void;
  hapusDokumen: (id: string) => void;
  incrementDokumenDownload: (id: string) => void;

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
}

const SimmContext = createContext<SimmContextValue | null>(null);

const extractTableRowsFromState = (
  s: PersistedState,
  tableName: string
): Record<string, unknown>[] => {
  switch (tableName) {
    case 'sekolah_info':
      return [s.sekolahInfo as unknown as Record<string, unknown>];
    case 'siswa':
      return s.siswa as unknown as Record<string, unknown>[];
    case 'profiles':
      return s.profiles as unknown as Record<string, unknown>[];
    case 'ppdb_gelombang':
      return s.ppdbGelombang as unknown as Record<string, unknown>[];
    case 'ppdb_pendaftar':
      return s.ppdbPendaftar as unknown as Record<string, unknown>[];
    case 'berita_sekolah':
      return s.berita as unknown as Record<string, unknown>[];
    case 'jadwal_pelajaran':
      return s.jadwal as unknown as Record<string, unknown>[];
    case 'piket_log_siswa':
      return s.piketLogs as unknown as Record<string, unknown>[];
    case 'nilai_siswa':
      return s.nilai as unknown as Record<string, unknown>[];
    case 'catatan_rapor':
      return s.catatanRapor as unknown as Record<string, unknown>[];
    case 'kas_administrasi':
      return s.kas as unknown as Record<string, unknown>[];
    case 'buku_tamu':
      return s.bukuTamu as unknown as Record<string, unknown>[];
    case 'galeri_kegiatan':
      return s.galeriList as unknown as Record<string, unknown>[];
    case 'agenda_akademik':
      return s.agenda as unknown as Record<string, unknown>[];
    case 'prestasi_sekolah':
      return s.prestasiList as unknown as Record<string, unknown>[];
    case 'fasilitas_sekolah':
      return s.fasilitasList as unknown as Record<string, unknown>[];
    case 'karya_siswa':
      return s.karyaList as unknown as Record<string, unknown>[];
    case 'dokumen_unduhan':
      return s.dokumenList as unknown as Record<string, unknown>[];
    case 'program_pilar':
      return s.pilarProgramList as unknown as Record<string, unknown>[];
    case 'absensi_harian':
      return s.absensi as unknown as Record<string, unknown>[];
    case 'guru_pengganti':
      return s.guruPengganti as unknown as Record<string, unknown>[];
    case 'jurnal_mengajar':
      return s.jurnal as unknown as Record<string, unknown>[];
    default:
      return [];
  }
};

export const SimmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(getInitialPersistedState);
  const latestStateRef = useRef<PersistedState>(state);
  latestStateRef.current = state;
  const syncTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const knownSheetSignatureRef = useRef<string>('');
  const pendingWriteTablesRef = useRef<Set<string>>(new Set());
  const lastLocalWriteAtRef = useRef<number>(0);
  const pollInFlightRef = useRef<boolean>(false);

  const [currentUser, setCurrentUser] = useState<AuthSession | null>(getInitialAuthSession);
  const [activeRole, setActiveRole] = useState<RoleId>('publik');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [menuDrawerOpen, setMenuDrawerOpen] = useState(false);
  const [openSupabaseModal, setOpenSupabaseModal] = useState(false);
  const [supabaseModalTab, setSupabaseModalTab] = useState<
    'sheets' | 'script' | 'config' | 'sql' | 'guide'
  >('sheets');
  const [supabaseReady, setSupabaseReady] = useState(() => isSupabaseConfigured());
  const [sheetsConnected, setSheetsConnected] = useState(() => isSheetsPrimaryActive());

  const openDatabaseModal = (
    tab: 'sheets' | 'script' | 'config' | 'sql' | 'guide' = 'sheets'
  ) => {
    setSupabaseModalTab(tab);
    setOpenSupabaseModal(true);
  };

  const refreshSupabaseStatus = () => {
    setSupabaseReady(isSupabaseConfigured());
  };

  const refreshSheetsStatus = () => {
    const active = isSheetsPrimaryActive();
    setSheetsConnected(active);
    if (!active) {
      knownSheetSignatureRef.current = '';
    }
  };

  const applyTablesDataFromSheets = (td: Record<string, Record<string, unknown>[]>) => {
    if (!td || Object.keys(td).length === 0) return;
    setState((prev) => ({
      ...prev,
      sekolahInfo:
        td.sekolah_info && td.sekolah_info.length > 0
          ? ({ ...prev.sekolahInfo, ...(td.sekolah_info[0] as Partial<SekolahInfo>) } as SekolahInfo)
          : prev.sekolahInfo,
      siswa: (td.siswa as unknown as typeof prev.siswa | undefined) ?? prev.siswa,
      profiles: (td.profiles as unknown as typeof prev.profiles | undefined) ?? prev.profiles,
      ppdbGelombang:
        (td.ppdb_gelombang as unknown as typeof prev.ppdbGelombang | undefined) ??
        prev.ppdbGelombang,
      ppdbPendaftar:
        (td.ppdb_pendaftar as unknown as typeof prev.ppdbPendaftar | undefined) ??
        prev.ppdbPendaftar,
      berita: (td.berita_sekolah as unknown as typeof prev.berita | undefined) ?? prev.berita,
      jadwal: (td.jadwal_pelajaran as unknown as typeof prev.jadwal | undefined) ?? prev.jadwal,
      piketLogs:
        (td.piket_log_siswa as unknown as typeof prev.piketLogs | undefined) ?? prev.piketLogs,
      nilai: (td.nilai_siswa as unknown as typeof prev.nilai | undefined) ?? prev.nilai,
      catatanRapor:
        (td.catatan_rapor as unknown as typeof prev.catatanRapor | undefined) ??
        prev.catatanRapor,
      kas: (td.kas_administrasi as unknown as typeof prev.kas | undefined) ?? prev.kas,
      bukuTamu:
        (td.buku_tamu as unknown as typeof prev.bukuTamu | undefined) ?? prev.bukuTamu,
      galeriList:
        (td.galeri_kegiatan as unknown as typeof prev.galeriList | undefined) ??
        prev.galeriList,
      agenda: (td.agenda_akademik as unknown as typeof prev.agenda | undefined) ?? prev.agenda,
      prestasiList:
        (td.prestasi_sekolah as unknown as typeof prev.prestasiList | undefined) ??
        prev.prestasiList,
      fasilitasList:
        (td.fasilitas_sekolah as unknown as typeof prev.fasilitasList | undefined) ??
        prev.fasilitasList,
      karyaList:
        (td.karya_siswa as unknown as typeof prev.karyaList | undefined) ?? prev.karyaList,
      dokumenList:
        (td.dokumen_unduhan as unknown as typeof prev.dokumenList | undefined) ??
        prev.dokumenList,
      pilarProgramList:
        (td.program_pilar as unknown as typeof prev.pilarProgramList | undefined) ??
        prev.pilarProgramList,
      absensi: (td.absensi_harian as unknown as typeof prev.absensi | undefined) ?? prev.absensi,
      guruPengganti:
        (td.guru_pengganti as unknown as typeof prev.guruPengganti | undefined) ??
        prev.guruPengganti,
      jurnal: (td.jurnal_mengajar as unknown as typeof prev.jurnal | undefined) ?? prev.jurnal,
    }));
  };

  // Sinkronisasi 2 arah berkelanjutan: muat saat buka, polling berkala, dan saat jendela aktif
  useEffect(() => {
    if (!sheetsConnected) return;
    let cancelled = false;

    const initialHydrate = async () => {
      try {
        const res = await fetchAllFromSheets();
        if (cancelled) return;
        if (res.signature) {
          knownSheetSignatureRef.current = res.signature;
        }
        applyTablesDataFromSheets(res.tablesData);
      } catch {
        // Fallback ke cache lokal jika offline atau URL belum aktif
      }
    };

    const pollNow = async () => {
      const cfg = getSheetsConfig();
      if (cancelled || !isSheetsPrimaryActive() || cfg.autoSync === false) return;
      if (document.visibilityState === 'hidden') return;
      if (pollInFlightRef.current) return;
      if (
        pendingWriteTablesRef.current.size > 0 ||
        Date.now() - lastLocalWriteAtRef.current < 3000
      ) {
        return;
      }

      pollInFlightRef.current = true;
      try {
        const res = await pollSheetsForUpdates({
          knownSignature: knownSheetSignatureRef.current || undefined,
          config: cfg,
        });
        if (cancelled) return;
        if (
          pendingWriteTablesRef.current.size > 0 ||
          Date.now() - lastLocalWriteAtRef.current < 3000
        ) {
          return;
        }
        if (res.signature) {
          knownSheetSignatureRef.current = res.signature;
        }
        if (res.changed) {
          applyTablesDataFromSheets(res.tablesData);
        }
      } catch {
        // Polling latar belakang tidak mengganggu aktivitas pengguna
      } finally {
        pollInFlightRef.current = false;
      }
    };

    void initialHydrate();

    const intervalId = setInterval(() => {
      void pollNow();
    }, 12000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void pollNow();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [sheetsConnected]);

  // Sinkronisasi otomatis tabel yang berubah ke Google Spreadsheet Utama (tanpa login Google)
  const schedulePrimarySheetSync = (tableName: string) => {
    const cfg = getSheetsConfig();
    if (!isSheetsPrimaryActive() || cfg.autoSync === false) {
      return;
    }

    pendingWriteTablesRef.current.add(tableName);
    lastLocalWriteAtRef.current = Date.now();

    if (syncTimersRef.current[tableName]) {
      clearTimeout(syncTimersRef.current[tableName]);
    }

    syncTimersRef.current[tableName] = setTimeout(() => {
      const activeCfg = getSheetsConfig();
      if (!isSheetsPrimaryActive() || activeCfg.autoSync === false) {
        pendingWriteTablesRef.current.delete(tableName);
        return;
      }
      const records = extractTableRowsFromState(latestStateRef.current, tableName);
      lastLocalWriteAtRef.current = Date.now();
      void syncSingleTableToSheets({
        tableName,
        records,
        config: activeCfg,
      })
        .then((res) => {
          if (res.signature) {
            knownSheetSignatureRef.current = res.signature;
          }
        })
        .catch(() => {
          // Kegagalan sinkronisasi latar belakang tidak menghentikan UI
        })
        .finally(() => {
          pendingWriteTablesRef.current.delete(tableName);
          lastLocalWriteAtRef.current = Date.now();
        });
    }, 450);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan jika kuota penyimpanan penuh
    }
  }, [state]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Abaikan jika gagal menulis sesi
    }
  }, [currentUser]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(buildDefaultPersistedState());
    showToast('Seluruh data aplikasi & website berhasil dikembalikan ke kondisi awal.');
  };

  const loginWithCredentials: SimmContextValue['loginWithCredentials'] = (username, password) => {
    const cleanUser = username.trim().toLowerCase();
    const matched = state.accounts.find((acc) => acc.username.trim().toLowerCase() === cleanUser);
    if (!matched) {
      return { ok: false, error: 'Username / NISN / NIP tidak ditemukan dalam sistem.' };
    }
    if (!matched.aktif) {
      return {
        ok: false,
        error: 'Akun ini sedang dinonaktifkan oleh Administrator. Hubungi Tata Usaha.',
      };
    }
    if (matched.password !== password) {
      return { ok: false, error: 'Kata sandi salah. Periksa kembali password Anda.' };
    }
    const session: AuthSession = {
      userId: matched.id,
      username: matched.username,
      nama: matched.nama,
      jabatan: matched.jabatan,
      role: matched.role,
      loginAt: new Date().toISOString(),
    };
    setCurrentUser(session);
    setActiveRole(session.role);
    showToast(`Selamat datang, ${session.nama}! Anda masuk ke ${session.jabatan}.`);
    return { ok: true, user: session };
  };

  const logoutAccount = () => {
    setCurrentUser(null);
    setActiveRole('publik');
    showToast('Anda telah keluar dari sesi login.');
  };

  const ubahPasswordAkun: SimmContextValue['ubahPasswordAkun'] = (
    userId,
    oldPassword,
    newPassword
  ) => {
    const target = state.accounts.find((a) => a.id === userId);
    if (!target) {
      return { ok: false, message: 'Akun tidak ditemukan.' };
    }
    if (target.password !== oldPassword) {
      return { ok: false, message: 'Password lama tidak sesuai.' };
    }
    if (newPassword.trim().length < 5) {
      return { ok: false, message: 'Password baru minimal 5 karakter.' };
    }
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) =>
        a.id === userId ? { ...a, password: newPassword.trim() } : a
      ),
    }));
    showToast('Kata sandi akun berhasil diperbarui.');
    return { ok: true, message: 'Kata sandi akun berhasil diperbarui.' };
  };

  const toggleStatusAkun = (userId: string) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) => (a.id === userId ? { ...a, aktif: !a.aktif } : a)),
    }));
    showToast('Status aktif akun pengguna diperbarui.');
  };

  const daftarPpdbOnline: SimmContextValue['daftarPpdbOnline'] = (data) => {
    const seq = 45 + state.ppdbPendaftar.length;
    const no_registrasi = `PPDB-2027-${String(seq).padStart(4, '0')}`;
    const newItem: PpdbPendaftar = {
      ...data,
      id: `p-${Date.now()}`,
      no_registrasi,
      status_seleksi: 'Menunggu Verifikasi',
      tanggal_daftar: TODAY_ISO,
    };
    setState((prev) => ({
      ...prev,
      ppdbPendaftar: [newItem, ...prev.ppdbPendaftar],
    }));
    schedulePrimarySheetSync('ppdb_pendaftar');
    showToast(`Pendaftaran berhasil! Nomor Registrasi Anda: ${no_registrasi}`);
    return newItem;
  };

  const updateStatusPpdb: SimmContextValue['updateStatusPpdb'] = (id, status, catatan) => {
    setState((prev) => ({
      ...prev,
      ppdbPendaftar: prev.ppdbPendaftar.map((p) => {
        if (p.id !== id) return p;
        return {
          ...p,
          status_seleksi: status,
          catatan_verifikator: catatan !== undefined ? catatan : p.catatan_verifikator,
        };
      }),
    }));
    schedulePrimarySheetSync('ppdb_pendaftar');
    showToast(`Status seleksi diperbarui menjadi "${status}".`);
  };

  const terimaDanMasukKelas1: SimmContextValue['terimaDanMasukKelas1'] = (
    pendaftarId,
    targetKelasId = 'k-1a'
  ) => {
    const target = state.ppdbPendaftar.find((p) => p.id === pendaftarId);
    if (!target) return null;

    const nisNum = 20270100 + state.siswa.filter((s) => s.kelas_id.startsWith('k-1')).length + 1;
    const newStudent: Siswa = {
      id: `s-ppdb-${Date.now()}`,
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

    const kelasNama = state.kelas.find((k) => k.id === targetKelasId)?.nama_kelas ?? '1A';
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

    schedulePrimarySheetSync('siswa');
    schedulePrimarySheetSync('ppdb_pendaftar');
    showToast(`${target.nama_lengkap} berhasil diterima dan dimasukkan ke Kelas ${kelasNama}.`);
    return newStudent;
  };

  const updatePpdbGelombang: SimmContextValue['updatePpdbGelombang'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      ppdbGelombang: prev.ppdbGelombang.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
    schedulePrimarySheetSync('ppdb_gelombang');
    showToast('Informasi gelombang PPDB berhasil diperbarui.');
  };

  const updateSekolahInfo: SimmContextValue['updateSekolahInfo'] = (patch) => {
    setState((prev) => ({
      ...prev,
      sekolahInfo: { ...prev.sekolahInfo, ...patch },
    }));
    schedulePrimarySheetSync('sekolah_info');
    showToast('Identitas & profil madrasah berhasil diperbarui ke seluruh aplikasi.');
  };

  const tambahBerita: SimmContextValue['tambahBerita'] = (berita) => {
    const newItem: BeritaSekolah = { ...berita, id: `b-${Date.now()}` };
    setState((prev) => ({ ...prev, berita: [newItem, ...prev.berita] }));
    schedulePrimarySheetSync('berita_sekolah');
    showToast('Berita & pengumuman baru berhasil diterbitkan ke website publik.');
  };

  const editBerita: SimmContextValue['editBerita'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      berita: prev.berita.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
    schedulePrimarySheetSync('berita_sekolah');
    showToast('Berita berhasil diperbarui.');
  };

  const togglePublikasiBerita = (id: string) => {
    setState((prev) => ({
      ...prev,
      berita: prev.berita.map((b) =>
        b.id === id ? { ...b, dipublikasikan: !b.dipublikasikan } : b
      ),
    }));
    schedulePrimarySheetSync('berita_sekolah');
    showToast('Status publikasi berita diperbarui.');
  };

  const hapusBerita = (id: string) => {
    setState((prev) => ({
      ...prev,
      berita: prev.berita.filter((b) => b.id !== id),
    }));
    schedulePrimarySheetSync('berita_sekolah');
    showToast('Berita berhasil dihapus.');
  };

  const tambahAgenda: SimmContextValue['tambahAgenda'] = (item) => {
    const newItem: AgendaAkademik = { ...item, id: `ag-${Date.now()}` };
    setState((prev) => ({ ...prev, agenda: [newItem, ...prev.agenda] }));
    schedulePrimarySheetSync('agenda_akademik');
    showToast('Agenda madrasah baru berhasil ditambahkan.');
  };

  const editAgenda: SimmContextValue['editAgenda'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      agenda: prev.agenda.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
    schedulePrimarySheetSync('agenda_akademik');
    showToast('Agenda madrasah berhasil diperbarui.');
  };

  const hapusAgenda = (id: string) => {
    setState((prev) => ({ ...prev, agenda: prev.agenda.filter((a) => a.id !== id) }));
    schedulePrimarySheetSync('agenda_akademik');
    showToast('Agenda madrasah dihapus.');
  };

  const tambahPrestasi: SimmContextValue['tambahPrestasi'] = (item) => {
    const newItem: PrestasiItem = { ...item, id: `pres-${Date.now()}` };
    setState((prev) => ({ ...prev, prestasiList: [newItem, ...prev.prestasiList] }));
    schedulePrimarySheetSync('prestasi_sekolah');
    showToast('Data prestasi baru berhasil ditambahkan.');
  };

  const editPrestasi: SimmContextValue['editPrestasi'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      prestasiList: prev.prestasiList.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    schedulePrimarySheetSync('prestasi_sekolah');
    showToast('Data prestasi berhasil diperbarui.');
  };

  const hapusPrestasi = (id: string) => {
    setState((prev) => ({
      ...prev,
      prestasiList: prev.prestasiList.filter((p) => p.id !== id),
    }));
    schedulePrimarySheetSync('prestasi_sekolah');
    showToast('Data prestasi dihapus.');
  };

  const tambahGaleri: SimmContextValue['tambahGaleri'] = (item) => {
    const newItem: GaleriItem = { ...item, id: `gal-${Date.now()}` };
    setState((prev) => ({ ...prev, galeriList: [newItem, ...prev.galeriList] }));
    schedulePrimarySheetSync('galeri_kegiatan');
    showToast('Foto kegiatan baru berhasil ditambahkan ke Galeri.');
  };

  const editGaleri: SimmContextValue['editGaleri'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      galeriList: prev.galeriList.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
    schedulePrimarySheetSync('galeri_kegiatan');
    showToast('Item galeri berhasil diperbarui.');
  };

  const hapusGaleri = (id: string) => {
    setState((prev) => ({ ...prev, galeriList: prev.galeriList.filter((g) => g.id !== id) }));
    schedulePrimarySheetSync('galeri_kegiatan');
    showToast('Foto galeri dihapus.');
  };

  const tambahFasilitas: SimmContextValue['tambahFasilitas'] = (item) => {
    const newItem: FasilitasItem = { ...item, id: `fas-${Date.now()}` };
    setState((prev) => ({ ...prev, fasilitasList: [newItem, ...prev.fasilitasList] }));
    schedulePrimarySheetSync('fasilitas_sekolah');
    showToast('Data fasilitas baru berhasil ditambahkan.');
  };

  const editFasilitas: SimmContextValue['editFasilitas'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      fasilitasList: prev.fasilitasList.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
    schedulePrimarySheetSync('fasilitas_sekolah');
    showToast('Data fasilitas berhasil diperbarui.');
  };

  const hapusFasilitas = (id: string) => {
    setState((prev) => ({
      ...prev,
      fasilitasList: prev.fasilitasList.filter((f) => f.id !== id),
    }));
    schedulePrimarySheetSync('fasilitas_sekolah');
    showToast('Data fasilitas dihapus.');
  };

  const tambahKarya: SimmContextValue['tambahKarya'] = (item) => {
    const newItem: KaryaSiswaItem = { ...item, id: `karya-${Date.now()}` };
    setState((prev) => ({ ...prev, karyaList: [newItem, ...prev.karyaList] }));
    schedulePrimarySheetSync('karya_siswa');
    showToast('Karya siswa baru berhasil ditambahkan.');
  };

  const editKarya: SimmContextValue['editKarya'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      karyaList: prev.karyaList.map((k) => (k.id === id ? { ...k, ...patch } : k)),
    }));
    schedulePrimarySheetSync('karya_siswa');
    showToast('Karya siswa berhasil diperbarui.');
  };

  const hapusKarya = (id: string) => {
    setState((prev) => ({
      ...prev,
      karyaList: prev.karyaList.filter((k) => k.id !== id),
    }));
    schedulePrimarySheetSync('karya_siswa');
    showToast('Karya siswa dihapus.');
  };

  const updateProgramPilar: SimmContextValue['updateProgramPilar'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      pilarProgramList: prev.pilarProgramList.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    schedulePrimarySheetSync('program_pilar');
    showToast('Program unggulan MI berhasil diperbarui.');
  };

  const tambahDokumen: SimmContextValue['tambahDokumen'] = (item) => {
    const newItem: DokumenUnduhanItem = { ...item, id: `dok-${Date.now()}` };
    setState((prev) => ({ ...prev, dokumenList: [newItem, ...prev.dokumenList] }));
    schedulePrimarySheetSync('dokumen_unduhan');
    showToast('Dokumen unduhan baru berhasil ditambahkan.');
  };

  const hapusDokumen = (id: string) => {
    setState((prev) => ({
      ...prev,
      dokumenList: prev.dokumenList.filter((d) => d.id !== id),
    }));
    schedulePrimarySheetSync('dokumen_unduhan');
    showToast('Dokumen unduhan dihapus.');
  };

  const incrementDokumenDownload = (id: string) => {
    setState((prev) => ({
      ...prev,
      dokumenList: prev.dokumenList.map((d) =>
        d.id === id ? { ...d, downloads: d.downloads + 1 } : d
      ),
    }));
    schedulePrimarySheetSync('dokumen_unduhan');
  };

  const tambahSiswa: SimmContextValue['tambahSiswa'] = (siswa) => {
    const newItem: Siswa = { ...siswa, id: `s-${Date.now()}` };
    setState((prev) => ({ ...prev, siswa: [newItem, ...prev.siswa] }));
    schedulePrimarySheetSync('siswa');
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
    schedulePrimarySheetSync('siswa');
    showToast(`Data siswa ${updatedName || 'terpilih'} berhasil diperbarui.`);
  };

  const hapusSiswa: SimmContextValue['hapusSiswa'] = (id) => {
    const target = state.siswa.find((s) => s.id === id);
    setState((prev) => ({
      ...prev,
      siswa: prev.siswa.filter((s) => s.id !== id),
      absensi: prev.absensi.filter((a) => a.siswa_id !== id),
      piketLogs: prev.piketLogs.filter((p) => p.siswa_id !== id),
      nilai: prev.nilai.filter((n) => n.siswa_id !== id),
      catatanRapor: prev.catatanRapor.filter((c) => c.siswa_id !== id),
    }));
    schedulePrimarySheetSync('siswa');
    schedulePrimarySheetSync('absensi_harian');
    schedulePrimarySheetSync('piket_log_siswa');
    schedulePrimarySheetSync('nilai_siswa');
    schedulePrimarySheetSync('catatan_rapor');
    showToast(`Data siswa ${target?.nama_lengkap ?? ''} berhasil dihapus.`);
  };

  const tambahGtk: SimmContextValue['tambahGtk'] = (gtk) => {
    const newItem: ProfileGtk = { ...gtk, id: `gtk-${Date.now()}` };
    setState((prev) => ({ ...prev, profiles: [...prev.profiles, newItem] }));
    schedulePrimarySheetSync('profiles');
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
    schedulePrimarySheetSync('profiles');
    showToast(`Data GTK ${updatedName || 'terpilih'} berhasil diperbarui.`);
  };

  const hapusGtk: SimmContextValue['hapusGtk'] = (id) => {
    const target = state.profiles.find((g) => g.id === id);
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.filter((g) => g.id !== id),
    }));
    schedulePrimarySheetSync('profiles');
    showToast(`Data GTK ${target?.nama ?? ''} berhasil dihapus.`);
  };

  const updateKehadiranGtk: SimmContextValue['updateKehadiranGtk'] = (id, status) => {
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((g) =>
        g.id === id ? { ...g, status_kehadiran_hari_ini: status } : g
      ),
    }));
    schedulePrimarySheetSync('profiles');
    showToast('Status kehadiran GTK hari ini diperbarui.');
  };

  const cekBentrokJadwal: SimmContextValue['cekBentrokJadwal'] = (
    hari,
    jam_ke,
    guru_id,
    excludeId
  ) => {
    return state.jadwal.find(
      (j) => j.hari === hari && j.jam_ke === jam_ke && j.guru_id === guru_id && j.id !== excludeId
    );
  };

  const tambahJadwal: SimmContextValue['tambahJadwal'] = (item) => {
    const conflict = state.jadwal.find(
      (j) => j.hari === item.hari && j.jam_ke === item.jam_ke && j.guru_id === item.guru_id
    );
    if (conflict) {
      const kelasBentrok =
        state.kelas.find((k) => k.id === conflict.kelas_id)?.nama_kelas ?? conflict.kelas_id;
      const guruNama = state.profiles.find((g) => g.id === item.guru_id)?.nama ?? 'Guru tersebut';
      return {
        ok: false,
        conflict,
        message: `Jadwal bentrok! ${guruNama} sudah mengajar di Kelas ${kelasBentrok} pada hari ${item.hari} Jam ke-${item.jam_ke}.`,
      };
    }

    const slotKelasTerisi = state.jadwal.find(
      (j) => j.hari === item.hari && j.jam_ke === item.jam_ke && j.kelas_id === item.kelas_id
    );
    if (slotKelasTerisi) {
      const kelasNama = state.kelas.find((k) => k.id === item.kelas_id)?.nama_kelas ?? '';
      return {
        ok: false,
        conflict: slotKelasTerisi,
        message: `Slot Kelas ${kelasNama} pada hari ${item.hari} Jam ke-${item.jam_ke} sudah terisi mata pelajaran lain.`,
      };
    }

    const newItem: JadwalPelajaran = { ...item, id: `j-${Date.now()}` };
    setState((prev) => ({ ...prev, jadwal: [...prev.jadwal, newItem] }));
    schedulePrimarySheetSync('jadwal_pelajaran');
    showToast('Jadwal pelajaran baru berhasil disimpan tanpa bentrok.');
    return { ok: true };
  };

  const hapusJadwal = (id: string) => {
    setState((prev) => ({ ...prev, jadwal: prev.jadwal.filter((j) => j.id !== id) }));
    schedulePrimarySheetSync('jadwal_pelajaran');
    showToast('Slot jadwal dihapus.');
  };

  const tambahKas: SimmContextValue['tambahKas'] = (item) => {
    const newItem: KasAdministrasi = { ...item, id: `kas-${Date.now()}` };
    setState((prev) => ({ ...prev, kas: [newItem, ...prev.kas] }));
    schedulePrimarySheetSync('kas_administrasi');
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

    schedulePrimarySheetSync('absensi_harian');
    schedulePrimarySheetSync('piket_log_siswa');
    const siswaNama = state.siswa.find((s) => s.id === log.siswa_id)?.nama_lengkap ?? 'Siswa';
    showToast(
      `Catatan piket ${siswaNama} (${log.jenis_kejadian}) tersimpan & otomatis masuk ke absensi Wali Kelas dan Orang Tua.`
    );
  };

  const tambahBukuTamu: SimmContextValue['tambahBukuTamu'] = (tamu) => {
    const newItem: BukuTamu = { ...tamu, id: `bt-${Date.now()}` };
    setState((prev) => ({ ...prev, bukuTamu: [newItem, ...prev.bukuTamu] }));
    schedulePrimarySheetSync('buku_tamu');
    showToast(`Kunjungan ${tamu.nama_tamu} berhasil dicatat di Buku Tamu.`);
  };

  const tambahGuruPengganti: SimmContextValue['tambahGuruPengganti'] = (gp) => {
    const newItem: GuruPengganti = { ...gp, id: `gp-${Date.now()}` };
    setState((prev) => ({ ...prev, guruPengganti: [newItem, ...prev.guruPengganti] }));
    schedulePrimarySheetSync('guru_pengganti');
    showToast('Penugasan guru pengganti berhasil disimpan.');
  };

  const tandaiSemuaHadir: SimmContextValue['tandaiSemuaHadir'] = (
    kelasId,
    tanggal = TODAY_ISO
  ) => {
    const kelasStudents = state.siswa.filter((s) => s.kelas_id === kelasId && s.status_aktif === 'Aktif');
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

    if (updatedCount > 0) {
      schedulePrimarySheetSync('absensi_harian');
    }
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
    schedulePrimarySheetSync('absensi_harian');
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
    const mapelObj = state.mapel.find((m) => m.id === mapelId);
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
    schedulePrimarySheetSync('nilai_siswa');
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
    if (count > 0) {
      schedulePrimarySheetSync('nilai_siswa');
    }
    const kelasNama = state.kelas.find((k) => k.id === kelasId)?.nama_kelas ?? '';
    const mapelNama = state.mapel.find((m) => m.id === mapelId)?.nama_mapel ?? '';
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
    schedulePrimarySheetSync('catatan_rapor');
    showToast('Catatan wali kelas & nilai ekstrakurikuler berhasil disimpan.');
  };

  const tambahJurnal: SimmContextValue['tambahJurnal'] = (item) => {
    const newItem: JurnalMengajar = { ...item, id: `jr-${Date.now()}` };
    setState((prev) => ({ ...prev, jurnal: [newItem, ...prev.jurnal] }));
    schedulePrimarySheetSync('jurnal_mengajar');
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
        currentUser,
        loginWithCredentials,
        logoutAccount,
        ubahPasswordAkun,
        toggleStatusAkun,
        supabaseReady,
        sheetsConnected,
        openSupabaseModal,
        setOpenSupabaseModal,
        supabaseModalTab,
        setSupabaseModalTab,
        openDatabaseModal,
        refreshSupabaseStatus,
        refreshSheetsStatus,
        toastMessage,
        showToast,
        resetDemoData,
        menuDrawerOpen,
        setMenuDrawerOpen,
        daftarPpdbOnline,
        updateStatusPpdb,
        terimaDanMasukKelas1,
        updatePpdbGelombang,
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
        tambahDokumen,
        hapusDokumen,
        incrementDokumenDownload,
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
