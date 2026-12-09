export interface DownloadDokumenParams {
  fileUrl: string;
  fileName?: string;
  fallbackTitle?: string;
  format?: string;
  mimeType?: string;
}

const FORMAT_TO_EXT: Record<string, string> = {
  PDF: '.pdf',
  DOCX: '.docx',
  XLSX: '.xlsx',
  JPG: '.jpg',
  PNG: '.png',
  WEBP: '.webp',
};

const FORMAT_TO_MIME: Record<string, string> = {
  PDF: 'application/pdf',
  DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  XLSX: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  JPG: 'image/jpeg',
  PNG: 'image/png',
  WEBP: 'image/webp',
};

function resolveDownloadFilename(params: DownloadDokumenParams): string {
  const raw = (params.fileName || params.fallbackTitle || 'dokumen-madrasah').trim();
  const safeBase = raw.replace(/[\\/:*?"<>|]+/g, '_').trim() || 'dokumen-madrasah';
  const hasKnownExt = /\.(pdf|docx?|xlsx?|png|jpe?g|webp)$/i.test(safeBase);
  if (hasKnownExt) return safeBase;
  const ext = (params.format && FORMAT_TO_EXT[params.format.toUpperCase()]) || '.pdf';
  return `${safeBase}${ext}`;
}

export async function downloadUploadedDokumenFile(
  params: DownloadDokumenParams
): Promise<{ ok: boolean; error?: string }> {
  const { fileUrl, format, mimeType } = params;
  if (
    !fileUrl ||
    (!fileUrl.startsWith('/') && !fileUrl.startsWith('https://') && !fileUrl.startsWith('http://'))
  ) {
    return { ok: false, error: 'Tautan berkas tidak valid.' };
  }

  const finalName = resolveDownloadFilename(params);
  const sep = fileUrl.includes('?') ? '&' : '?';
  const fetchUrl = `${fileUrl}${sep}name=${encodeURIComponent(finalName)}&download=1&_ts=${Date.now()}`;

  try {
    const res = await fetch(fetchUrl, {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
    });

    if (!res.ok) {
      let msg = `Gagal mengunduh berkas (HTTP ${res.status}).`;
      try {
        const errJson = (await res.json()) as { error?: string };
        if (errJson?.error) msg = errJson.error;
      } catch {
        // abaikan jika respons bukan JSON
      }
      return { ok: false, error: msg };
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('text/html')) {
      return {
        ok: false,
        error: 'Server mengembalikan halaman HTML, bukan berkas dokumen. Silakan coba muat ulang halaman.',
      };
    }

    const buffer = await res.arrayBuffer();
    if (!buffer || buffer.byteLength === 0) {
      return { ok: false, error: 'Berkas kosong atau gagal dibaca dari server.' };
    }

    // Validasi sederhana agar respons HTML tak sengaja tidak disimpan sebagai PDF/dokumen rusak
    const headBytes = new Uint8Array(buffer.slice(0, 32));
    const headText = new TextDecoder('utf-8', { fatal: false }).decode(headBytes).trimStart().toLowerCase();
    if (headText.startsWith('<!doctype html') || headText.startsWith('<html')) {
      return {
        ok: false,
        error: 'Isi berkas tidak valid (terdeteksi respons HTML). Silakan unggah ulang berkas.',
      };
    }

    const upperFmt = (format || '').toUpperCase();
    const resolvedMime =
      mimeType ||
      (contentType && !contentType.includes('application/octet-stream') ? contentType : '') ||
      FORMAT_TO_MIME[upperFmt] ||
      'application/octet-stream';

    const blob = new Blob([buffer], { type: resolvedMime });
    const blobUrl = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = finalName;
    anchor.rel = 'noopener';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    window.setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 60_000);

    return { ok: true };
  } catch {
    return { ok: false, error: 'Koneksi gagal saat mengunduh berkas. Silakan coba lagi.' };
  }
}
