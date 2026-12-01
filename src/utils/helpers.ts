export function formatTanggalId(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const bulan = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  const y = Number(parts[0]);
  const m = Number(parts[1]) - 1;
  const d = Number(parts[2]);
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d) || !bulan[m]) {
    return isoDate;
  }
  return `${d} ${bulan[m]} ${y}`;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function hitungNilaiAkhir(harian: number, pts: number, pas: number): number {
  const safeH = Math.min(100, Math.max(0, Number(harian) || 0));
  const safePts = Math.min(100, Math.max(0, Number(pts) || 0));
  const safePas = Math.min(100, Math.max(0, Number(pas) || 0));
  return Math.round(safeH * 0.4 + safePts * 0.3 + safePas * 0.3);
}

export function hitungPredikat(nilaiAkhir: number, kkm: number): 'A' | 'B' | 'C' | 'D' {
  if (nilaiAkhir >= 90) return 'A';
  if (nilaiAkhir >= 80) return 'B';
  if (nilaiAkhir >= kkm) return 'C';
  return 'D';
}

export function buatDeskripsiCapaian(
  predikat: 'A' | 'B' | 'C' | 'D',
  namaMapel: string
): string {
  switch (predikat) {
    case 'A':
      return `Sangat baik dalam memahami dan mempraktikkan materi ${namaMapel} dengan penuh tanggung jawab.`;
    case 'B':
      return `Baik dalam menguasai kompetensi dasar ${namaMapel} serta aktif selama pembelajaran.`;
    case 'C':
      return `Cukup memahami materi ${namaMapel}; perlu pendampingan latihan bertahap.`;
    case 'D':
      return `Memerlukan bimbingan intensif untuk menuntaskan kompetensi dasar pada mata pelajaran ${namaMapel}.`;
  }
}

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: (string | number | undefined | null)[][]
): void {
  const escapeCell = (cell: string | number | undefined | null): string => {
    const str = cell === undefined || cell === null ? '' : String(cell);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
