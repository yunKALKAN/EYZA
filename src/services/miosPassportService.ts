// ============================================================================
// MIOS SİPER PASAPORTU VE LİSANS YÖNETİM MERKEZİ (mios.company)
// MIOS: Tek Yönetim Otoritesi, Ortak Kimlik ve Lisans Doğrulama
// ============================================================================

export type SiperTier = 'SOVEREIGN_L3' | 'ESNAF_L1' | 'ADAY_L0';

export interface SiperPassport {
  passportId: string;
  serialNumber: string;
  holderName: string;
  tenantId: string;
  tier: SiperTier;
  issuedBy: string; // mios.company
  issuedAt: string;
  validUntil: string;
  scopes: string[];
  signatureHmac: string;
  isRevoked: boolean;
  status: 'VALID' | 'EXPIRED' | 'REVOKED' | 'QUARANTINE';
  metadata: {
    originDomain: string;
    allowedDomains: string[];
    maxDailyBudgetUsd: number;
    auditLevel: 'STRICT_MERKLE' | 'STANDARD';
  };
}

export interface VerificationResult {
  verified: boolean;
  passportId: string;
  tier: SiperTier;
  authority: string;
  authorizedScopes: string[];
  message: string;
  timestamp: string;
  proofHash: string;
}

// Varsayılan Merkez 1 Sovereign Siper Pasaportu
export const DEFAULT_SOVEREIGN_PASSPORT: SiperPassport = {
  passportId: 'SIPER-TR-2026-MZC991',
  serialNumber: 'SN-MIOS-SOV-0001',
  holderName: 'Merkez 1 — Egemen Sistem Operatörü',
  tenantId: 'TENANT_MUCIZE_BURSA_01',
  tier: 'SOVEREIGN_L3',
  issuedBy: 'mios.company (Merkezi Lisans Otoritesi)',
  issuedAt: '2026-01-01T00:00:00Z',
  validUntil: '2027-12-31T23:59:59Z',
  scopes: [
    'mios:root',
    'tasks:create',
    'tasks:dispatch',
    'tasks:approve',
    'modules:execute',
    'campaign:broadcast',
    'audio:stream',
    'cfel:seal',
    'domains:federate',
    'tenants:manage'
  ],
  signatureHmac: 'hmac_sha256_mios_sov_9f83a42b91c84d7e',
  isRevoked: false,
  status: 'VALID',
  metadata: {
    originDomain: 'mios.company',
    allowedDomains: ['mucizework.com', 'mios.company', 'maymuncuk.online', 'speakandgo.tv', 'e-y-z.site'],
    maxDailyBudgetUsd: 100000,
    auditLevel: 'STRICT_MERKLE'
  }
};

// Esnaf Test Pasaportu (Sınırlı Yetki)
export const ESNAF_TEST_PASSPORT: SiperPassport = {
  passportId: 'SIPER-TR-2026-ESN042',
  serialNumber: 'SN-MIOS-ESN-0042',
  holderName: 'Bursa Nilüfer Esnaf Temsilcisi (Maymuncuk)',
  tenantId: 'TENANT_BURSA_ESNAF_02',
  tier: 'ESNAF_L1',
  issuedBy: 'mios.company (Maymuncuk Gateway)',
  issuedAt: '2026-03-01T00:00:00Z',
  validUntil: '2026-12-31T23:59:59Z',
  scopes: [
    'tasks:create',
    'campaign:draft',
    'audio:listen',
    'media:upload'
  ],
  signatureHmac: 'hmac_sha256_mios_esn_3c17e84a51d92f44',
  isRevoked: false,
  status: 'VALID',
  metadata: {
    originDomain: 'maymuncuk.online',
    allowedDomains: ['maymuncuk.online', 'mucizework.com'],
    maxDailyBudgetUsd: 1500,
    auditLevel: 'STANDARD'
  }
};

const SIPER_STORAGE_KEY = 'mucize_siper_active_passport_v1';

export function getStoredSiperPassport(): SiperPassport {
  const raw = localStorage.getItem(SIPER_STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return DEFAULT_SOVEREIGN_PASSPORT;
    }
  }
  return DEFAULT_SOVEREIGN_PASSPORT;
}

export function saveSiperPassport(passport: SiperPassport): void {
  localStorage.setItem(SIPER_STORAGE_KEY, JSON.stringify(passport));
}

// Gerçek MIOS Doğrulama Metodu (Backend API veya Yerel Kural Motoruyla)
export async function verifyPassportScope(
  passport: SiperPassport,
  requiredScope: string
): Promise<VerificationResult> {
  const now = new Date();
  const validUntil = new Date(passport.validUntil);

  if (passport.isRevoked || passport.status === 'REVOKED') {
    return {
      verified: false,
      passportId: passport.passportId,
      tier: passport.tier,
      authority: passport.issuedBy,
      authorizedScopes: [],
      message: 'RED: Siper Pasaportu iptal edilmiş veya karantinada (Fail-Closed).',
      timestamp: now.toISOString(),
      proofHash: 'REVOKED_FAIL_CLOSED'
    };
  }

  if (now > validUntil) {
    return {
      verified: false,
      passportId: passport.passportId,
      tier: passport.tier,
      authority: passport.issuedBy,
      authorizedScopes: [],
      message: 'RED: Siper Pasaportunun süresi dolmuş. mios.company üzerinden yenilenmelidir.',
      timestamp: now.toISOString(),
      proofHash: 'EXPIRED_FAIL_CLOSED'
    };
  }

  // Sovereign L3 kök yetkiye sahiptir
  const hasScope = passport.tier === 'SOVEREIGN_L3' || passport.scopes.includes(requiredScope);

  if (!hasScope) {
    return {
      verified: false,
      passportId: passport.passportId,
      tier: passport.tier,
      authority: passport.issuedBy,
      authorizedScopes: passport.scopes,
      message: `YETKİSİZ İŞLEM: Bu işlem için gereken yetki ('${requiredScope}') pasaportunuzda tanımlı değil.`,
      timestamp: now.toISOString(),
      proofHash: 'UNAUTHORIZED_SCOPE'
    };
  }

  // Başarılı doğrulama
  const proofHash = `PROOF_${Math.random().toString(16).substring(2, 14).toUpperCase()}_${Date.now().toString(16)}`;

  return {
    verified: true,
    passportId: passport.passportId,
    tier: passport.tier,
    authority: passport.issuedBy,
    authorizedScopes: passport.scopes,
    message: `MIOS OTORİTESİ ONAY VERDİ: '${requiredScope}' yetkisi doğrulandı (${passport.tier}).`,
    timestamp: now.toISOString(),
    proofHash
  };
}
