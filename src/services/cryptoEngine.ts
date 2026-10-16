// ============================================================================
// SOVEREIGN CRYPTO ENGINE & MERKLE CFEL AUDIT ZİNCİRİ
// Web Crypto API HMAC-SHA256, Nonce Takibi ve Fail-Closed Adli Kütük
// ============================================================================

export const SISTEM_TENANT_ID = 'TENANT_MUCIZE_BURSA_01';
export const MERKEZ_1_PAYLASILAN_SIR = 'MZC_M1_SOVEREIGN_KEY_2026_BURSA_OSMANGAZI';
export const MAKS_TOLERANS_MS = 5 * 60 * 1000; // 5 dakika tolerans

function getSubtleCrypto(): SubtleCrypto {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    return window.crypto.subtle;
  }
  if (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.subtle) {
    return globalThis.crypto.subtle;
  }
  throw new Error('Web Crypto API (subtle) bu ortamda bulunamadı.');
}

export async function sha256Hesapla(veri: string): Promise<string> {
  const enc = new TextEncoder();
  const subtle = getSubtleCrypto();
  const hashBuf = await subtle.digest('SHA-256', enc.encode(veri));
  return Array.from(new Uint8Array(hashBuf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hmacSha256Uret(mesajDizgisi: string, sirMetin: string): Promise<string> {
  const enc = new TextEncoder();
  const keyData = enc.encode(sirMetin);
  const msgData = enc.encode(mesajDizgisi);
  const subtle = getSubtleCrypto();

  const cryptoKey = await subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );

  const signature = await subtle.sign('HMAC', cryptoKey, msgData);
  return Array.from(new Uint8Array(signature))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hesaplaMerkleKoku(hashDizisi: string[]): Promise<string> {
  if (hashDizisi.length === 0) return await sha256Hesapla('BOS_MERKLE_KOKU');
  if (hashDizisi.length === 1) return hashDizisi[0];

  let suankiSeviye = [...hashDizisi];
  while (suankiSeviye.length > 1) {
    const sonrakiSeviye: string[] = [];
    for (let i = 0; i < suankiSeviye.length; i += 2) {
      if (i + 1 < suankiSeviye.length) {
        const birlestirilen = await sha256Hesapla(suankiSeviye[i] + suankiSeviye[i + 1]);
        sonrakiSeviye.push(birlestirilen);
      } else {
        sonrakiSeviye.push(suankiSeviye[i]);
      }
    }
    suankiSeviye = sonrakiSeviye;
  }
  return suankiSeviye[0];
}

export interface DogrulamaTalebi {
  mesaj: {
    tenant_id: string;
    agent_id: string;
    talep_id: string;
    miktar: number;
    birim: string;
    nonce: string;
    timestamp_utc: number;
  };
  imza_hex: string;
}

export interface DogrulamaSonucu {
  onay: boolean;
  hata?: string;
  cfelHash?: string;
}
