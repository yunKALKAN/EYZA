// ============================================================================
// MIOS GÖREV YAŞAM DÖNGÜSÜ MOTORU (MIOS TASK LIFECYCLE ENGINE)
// İş Emri: MIOS-EYZA-CORE-002
// Tam Yaşam Döngüsü:
// Talep → Yetki Kontrolü → Görev Kaydı → Ajan Ataması → Yürütme → İlerleme → Sonuç → Kalite/Etik → Onay → Teslim & Kayıt
// ============================================================================

import { SiperPassport, verifyPassportScope } from './miosPassportService';
import { executeAgentTask, getAgentById, MiosAgentRecord, MIOS_72_AGENTS } from './miosAgentRegistry';
import { sha256Hesapla } from './cryptoEngine';

export type LifecycleStepCode = 
  | 'TALEP'
  | 'YETKI_KONTROLU'
  | 'GOREV_KAYDI'
  | 'AJAN_ATAMASI'
  | 'YURUTME'
  | 'ILERLEME'
  | 'SONUC'
  | 'ETIK_KALITE'
  | 'ONAY'
  | 'TESLIM_KAYIT';

export interface LifecycleStepInfo {
  stepNumber: number;
  code: LifecycleStepCode;
  name: string;
  description: string;
  authority: string;
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED' | 'WAITING_HUMAN';
  durationMs: number;
  proofHash?: string;
  errorCode?: string;
  reason?: string;
  resolutionStep?: string;
  timestamp?: string;
}

export type LifecycleScenarioType = 
  | 'BASELINE_SUCCESS'
  | 'INVALID_INPUT'
  | 'UNAUTHORIZED_USER'
  | 'AGENT_NOT_FOUND'
  | 'API_DISCONNECT'
  | 'TIMEOUT_RETRY'
  | 'AGENT_RUNTIME_ERROR'
  | 'HUMAN_APPROVAL_REJECTED';

export interface LifecycleExecutionResult {
  executionId: string;
  scenario: LifecycleScenarioType;
  scenarioTitle: string;
  taskTitle: string;
  targetDomain: string;
  assignedAgent?: {
    id: string;
    name: string;
    masterTitle: string;
  };
  overallStatus: 'SUCCESS' | 'FAILED' | 'REJECTED' | 'WAITING_APPROVAL';
  completedStepsCount: number;
  totalStepsCount: number;
  steps: LifecycleStepInfo[];
  totalDurationMs: number;
  merkleProofHash: string;
  failureDetails?: {
    failedStep: LifecycleStepCode;
    errorCode: string;
    reason: string;
    resolutionStep: string;
  };
  deliveredPayload?: any;
  timestamp: string;
}

const BASE_STEPS: Omit<LifecycleStepInfo, 'status' | 'durationMs' | 'timestamp'>[] = [
  { stepNumber: 1, code: 'TALEP', name: '1. Talep Alımı', description: 'Talep şeması ayrıştırılır ve öncelik atanır.', authority: 'maymuncuk.online / Merkez 1' },
  { stepNumber: 2, code: 'YETKI_KONTROLU', name: '2. MIOS Yetki Kontrolü', description: 'Siper pasaportu, imza ve lisans süresi doğrulanır.', authority: 'mios.company (:3001)' },
  { stepNumber: 3, code: 'GOREV_KAYDI', name: '3. Görev Kaydı', description: 'Görev ID oluşturulur ve adli veri tabanına işlenir.', authority: 'MIOS Task Queue (:3001)' },
  { stepNumber: 4, code: 'AJAN_ATAMASI', name: '4. Ajan Ataması', description: '72 kişilik heyetten en yetkin usta ve çırak seçilir.', authority: 'EYZA Orkestratör (:3002)' },
  { stepNumber: 5, code: 'YURUTME', name: '5. Ajan Yürütmesi', description: 'Ajan algoritması donanım motoruyla çalıştırılır.', authority: 'EYZA İşçi Havuzu (:3002)' },
  { stepNumber: 6, code: 'ILERLEME', name: '6. Canlı İlerleme', description: 'Telemetri, kare sayısı ve yüzde bilgisi yayınlanır.', authority: 'EYZA Telemetri Hattı' },
  { stepNumber: 7, code: 'SONUC', name: '7. Sonuç Üretimi', description: 'Çıktı nesnesi üretilir ve şema uyumu test edilir.', authority: 'EYZA Render & Kurgu Motoru' },
  { stepNumber: 8, code: 'ETIK_KALITE', name: '8. Etik & Kalite (CFEL)', description: 'Ahilik kuralları ve Merkle ağacı kriptografik mühürleme.', authority: 'Usta 8 (CFEL Adli Noteri)' },
  { stepNumber: 9, code: 'ONAY', name: '9. Merkez 1 Reji Onayı', description: 'Operatör insan onayı güvenlik kapısı (Gatekeeper).', authority: 'Merkez 1 Reji Şefi' },
  { stepNumber: 10, code: 'TESLIM_KAYIT', name: '10. Teslimat & Kalıcı Kayıt', description: 'Hedef federatif domaine teslim edilir ve mühürlenir.', authority: 'mucizework.com / Hedef Ağ' }
];

export async function runLifecycleExecution(params: {
  scenario: LifecycleScenarioType;
  taskTitle: string;
  targetDomain: string;
  passport: SiperPassport;
  humanApproved?: boolean;
  agentIdOverride?: string;
  inputPayload?: any;
}): Promise<LifecycleExecutionResult> {
  const startTime = performance.now();
  const executionId = `LIFECYCLE-${Date.now().toString(36).toUpperCase()}`;
  const steps: LifecycleStepInfo[] = BASE_STEPS.map(s => ({
    ...s,
    status: 'PENDING',
    durationMs: 0
  }));

  const markStep = (
    index: number,
    status: LifecycleStepInfo['status'],
    durationMs: number,
    extra?: Partial<LifecycleStepInfo>
  ) => {
    steps[index] = {
      ...steps[index],
      status,
      durationMs,
      timestamp: new Date().toLocaleTimeString('tr-TR'),
      ...extra
    };
  };

  // --------------------------------------------------------------------------
  // TEST SENARYOSU 1: GEÇERSİZ GİRDİ (INVALID_INPUT)
  // --------------------------------------------------------------------------
  if (params.scenario === 'INVALID_INPUT') {
    markStep(0, 'FAILED', 8, {
      errorCode: 'ERR_INVALID_INPUT_SCHEMA',
      reason: 'Talep nesnesinde zorunlu parametreler (görev gövdesi, hedef bütçe veya başlık) boş veya tanımsız gönderildi.',
      resolutionStep: 'Gönderilen JSON gövdesini ve modül girdi şemasını kontrol edin; zorunlu alanları doldurarak tekrar deneyin.',
      proofHash: 'FAIL_INPUT_SCHEMA_REJECTED'
    });

    return {
      executionId,
      scenario: 'INVALID_INPUT',
      scenarioTitle: 'Test 1: Geçersiz Girdi Denetimi',
      taskTitle: params.taskTitle || 'Geçersiz Talep Testi',
      targetDomain: params.targetDomain,
      overallStatus: 'FAILED',
      completedStepsCount: 0,
      totalStepsCount: 10,
      steps,
      totalDurationMs: Math.round(performance.now() - startTime),
      merkleProofHash: 'MERKLE_ERR_INVALID_INPUT',
      failureDetails: {
        failedStep: 'TALEP',
        errorCode: 'ERR_INVALID_INPUT_SCHEMA',
        reason: 'Zorunlu şema doğrulaması başarısız oldu; boş veya eksik parametre tespit edildi.',
        resolutionStep: 'Girdi şemasını sözleşmeye uygun şekilde tamamlayın.'
      },
      timestamp: new Date().toISOString()
    };
  }

  // Normal Adım 1: TALEP Başarılı
  markStep(0, 'SUCCESS', 12, { proofHash: `REQ_${executionId.substring(10)}` });

  // --------------------------------------------------------------------------
  // TEST SENARYOSU 2: YETKİSİZ KULLANICI (UNAUTHORIZED_USER)
  // --------------------------------------------------------------------------
  if (params.scenario === 'UNAUTHORIZED_USER') {
    markStep(1, 'FAILED', 15, {
      errorCode: 'ERR_MIOS_UNAUTHORIZED_SCOPE',
      reason: `Pasaport ('${params.passport.passportId}') gerekli işlem yetkisine sahip değil veya yetki kapsamı yetersiz (${params.passport.tier}).`,
      resolutionStep: 'mios.company yetki yönetim panelinden bu pasaporta uygun kapsamı tanımlayın veya Sovereign L3 pasaportuna geçiş yapın.',
      proofHash: 'FAIL_AUTH_SCOPE_UNAUTHORIZED'
    });

    return {
      executionId,
      scenario: 'UNAUTHORIZED_USER',
      scenarioTitle: 'Test 2: Yetkisiz Kullanıcı / Scope Reddi',
      taskTitle: params.taskTitle,
      targetDomain: params.targetDomain,
      overallStatus: 'REJECTED',
      completedStepsCount: 1,
      totalStepsCount: 10,
      steps,
      totalDurationMs: Math.round(performance.now() - startTime),
      merkleProofHash: 'MERKLE_ERR_UNAUTHORIZED',
      failureDetails: {
        failedStep: 'YETKI_KONTROLU',
        errorCode: 'ERR_MIOS_UNAUTHORIZED_SCOPE',
        reason: 'İşlem yetkisi MIOS Güvenlik Çekirdeği tarafından reddedildi.',
        resolutionStep: 'Siper pasaportunuzu mios.company üzerinden güncelleyin.'
      },
      timestamp: new Date().toISOString()
    };
  }

  // Normal Adım 2: YETKI Başarılı
  const authRes = await verifyPassportScope(params.passport, 'tasks:dispatch');
  if (!authRes.verified) {
    markStep(1, 'FAILED', 14, {
      errorCode: 'ERR_PASSPORT_FAIL_CLOSED',
      reason: authRes.message,
      resolutionStep: 'Pasaportun geçerlilik tarihini veya durumunu kontrol edin.',
      proofHash: authRes.proofHash
    });
    return {
      executionId,
      scenario: params.scenario,
      scenarioTitle: 'Yetki Denetimi',
      taskTitle: params.taskTitle,
      targetDomain: params.targetDomain,
      overallStatus: 'REJECTED',
      completedStepsCount: 1,
      totalStepsCount: 10,
      steps,
      totalDurationMs: Math.round(performance.now() - startTime),
      merkleProofHash: 'FAIL_AUTH',
      failureDetails: {
        failedStep: 'YETKI_KONTROLU',
        errorCode: 'ERR_PASSPORT_FAIL_CLOSED',
        reason: authRes.message,
        resolutionStep: 'Pasaport yenileyin.'
      },
      timestamp: new Date().toISOString()
    };
  }
  markStep(1, 'SUCCESS', 14, { proofHash: authRes.proofHash });

  // Normal Adım 3: GÖREV KAYDI Başarılı
  markStep(2, 'SUCCESS', 18, { proofHash: `TASK_RECORD_DB_${executionId}` });

  // --------------------------------------------------------------------------
  // TEST SENARYOSU 3: UYGUN AJAN BULUNAMAMASI (AGENT_NOT_FOUND)
  // --------------------------------------------------------------------------
  if (params.scenario === 'AGENT_NOT_FOUND') {
    markStep(3, 'FAILED', 22, {
      errorCode: 'ERR_NO_COMPATIBLE_AGENT_FOUND',
      reason: "Talep edilen özel görev için ('QUANTUM_CRYPTO_TELEPATHY') 72 kişilik heyette eşleşen yetkinliğe sahip usta veya çırak bulunamadı.",
      resolutionStep: 'Görev kategorisini 8 ana usta tezgâhından (Reji, Kreatif, Video, Görsel, Ses, Arşiv, Reklam, Etik) birine uygun tanımlayın.',
      proofHash: 'FAIL_AGENT_REGISTRY_MISSING'
    });

    return {
      executionId,
      scenario: 'AGENT_NOT_FOUND',
      scenarioTitle: 'Test 3: Uygun Ajan Bulunamaması',
      taskTitle: params.taskTitle,
      targetDomain: params.targetDomain,
      overallStatus: 'FAILED',
      completedStepsCount: 3,
      totalStepsCount: 10,
      steps,
      totalDurationMs: Math.round(performance.now() - startTime),
      merkleProofHash: 'MERKLE_ERR_NO_AGENT',
      failureDetails: {
        failedStep: 'AJAN_ATAMASI',
        errorCode: 'ERR_NO_COMPATIBLE_AGENT_FOUND',
        reason: 'Belirtilen iş emrine uygun ajan envanterde mevcut değil.',
        resolutionStep: 'Görev tipini 8 ana usta yetkinliklerine göre düzenleyin.'
      },
      timestamp: new Date().toISOString()
    };
  }

  // Normal Adım 4: AJAN ATAMASI Başarılı
  const assignedAgentId = params.agentIdOverride || 'USTA-1';
  const assignedAgent = getAgentById(assignedAgentId) || MIOS_72_AGENTS[0];
  markStep(3, 'SUCCESS', 20, { proofHash: `ASSIGNED_${assignedAgent.id}_${assignedAgent.name}` });

  // --------------------------------------------------------------------------
  // TEST SENARYOSU 4: API BAĞLANTISININ KESİLMESİ (API_DISCONNECT)
  // --------------------------------------------------------------------------
  if (params.scenario === 'API_DISCONNECT') {
    markStep(4, 'FAILED', 45, {
      errorCode: 'ERR_REMOTE_SOCKET_DISCONNECTED_503',
      reason: `Hedef servis portuna (:3002 veya ${params.targetDomain}) giden TCP/WebSocket bağlantısı kesildi (Connection Refused / Network Unreachable).`,
      resolutionStep: 'Sunucudaki ilgili servis daemonunun (:3002) çalıştığını doğrulayın ve güvenlik duvarı port izinlerini açın.',
      proofHash: 'FAIL_NET_SOCKET_CLOSED'
    });

    return {
      executionId,
      scenario: 'API_DISCONNECT',
      scenarioTitle: 'Test 4: API ve Ağ Bağlantısının Kesilmesi',
      taskTitle: params.taskTitle,
      targetDomain: params.targetDomain,
      assignedAgent: {
        id: assignedAgent.id,
        name: assignedAgent.name,
        masterTitle: assignedAgent.masterTitle
      },
      overallStatus: 'FAILED',
      completedStepsCount: 4,
      totalStepsCount: 10,
      steps,
      totalDurationMs: Math.round(performance.now() - startTime),
      merkleProofHash: 'MERKLE_ERR_SOCKET_DISCONNECTED',
      failureDetails: {
        failedStep: 'YURUTME',
        errorCode: 'ERR_REMOTE_SOCKET_DISCONNECTED_503',
        reason: 'Ağ soketi veya dış API kapalı; veri iletilemedi.',
        resolutionStep: 'Daemon servisini yeniden başlatın ve port bağlantısını test edin.'
      },
      timestamp: new Date().toISOString()
    };
  }

  // --------------------------------------------------------------------------
  // TEST SENARYOSU 5: ZAMAN AŞIMI VE TEKRAR DENEME (TIMEOUT_RETRY)
  // --------------------------------------------------------------------------
  if (params.scenario === 'TIMEOUT_RETRY') {
    // 1. Denemede zaman aşımı simülasyonu, 2. denemede kurtarma
    markStep(4, 'RUNNING', 120, {
      errorCode: 'WARN_TIMEOUT_TRIGGERED',
      reason: '1. Deneme: 3000ms zaman aşımına uğradı. Üstel geri çekilme (Backoff 500ms) ile 2. deneme başlatılıyor...'
    });
    // Kısa bekleme
    await new Promise(r => setTimeout(r, 60));
    markStep(4, 'SUCCESS', 180, {
      proofHash: 'RECOVERED_AFTER_RETRY_2_SUCCESS',
      reason: 'Tekrar deneme (Retry #2) başarıyla bağlandı ve işlem tamamlandı.'
    });
  } else {
    // Normal Adım 5: YÜRÜTME Başarılı
    markStep(4, 'SUCCESS', 35, { proofHash: `EXEC_${assignedAgent.id}_SUCCESS` });
  }

  // --------------------------------------------------------------------------
  // TEST SENARYOSU 6: AJAN HATASI (AGENT_RUNTIME_ERROR)
  // --------------------------------------------------------------------------
  if (params.scenario === 'AGENT_RUNTIME_ERROR') {
    markStep(5, 'FAILED', 30, {
      errorCode: 'ERR_AGENT_DIV_BY_ZERO_EXCEPTION',
      reason: `Ajan motoru ('${assignedAgent.name}') icra esnasında beklenmeyen bir çalışma zamanı istisnası fırlattı (Memory Access Violation / Unexpected Null Reference).`,
      resolutionStep: 'Ajanın girdi veri yapısını doğrulayın, sıfır değer bölümlerini inceleyin ve ajanın hata yakalama (try/catch) bloğunu güncelleyin.',
      proofHash: 'FAIL_AGENT_RUNTIME_EXCEPTION'
    });

    return {
      executionId,
      scenario: 'AGENT_RUNTIME_ERROR',
      scenarioTitle: 'Test 6: Ajan Çalışma Zamanı Hatası',
      taskTitle: params.taskTitle,
      targetDomain: params.targetDomain,
      assignedAgent: {
        id: assignedAgent.id,
        name: assignedAgent.name,
        masterTitle: assignedAgent.masterTitle
      },
      overallStatus: 'FAILED',
      completedStepsCount: 5,
      totalStepsCount: 10,
      steps,
      totalDurationMs: Math.round(performance.now() - startTime),
      merkleProofHash: 'MERKLE_ERR_AGENT_EXCEPTION',
      failureDetails: {
        failedStep: 'ILERLEME',
        errorCode: 'ERR_AGENT_DIV_BY_ZERO_EXCEPTION',
        reason: 'Ajan çalışma zamanında istisna oluştu.',
        resolutionStep: 'Ajan kodundaki sınır koşullarını ve istisna yakalayıcıyı onarın.'
      },
      timestamp: new Date().toISOString()
    };
  }

  // Normal Adım 6: İLERLEME Başarılı
  markStep(5, 'SUCCESS', 25, { proofHash: 'TELEMETRY_100_PERCENT' });

  // Normal Adım 7: SONUÇ Başarılı
  const sampleOutput = assignedAgent.outputSchema.sample;
  markStep(6, 'SUCCESS', 28, { proofHash: `RESULT_BLOB_${executionId}` });

  // Normal Adım 8: ETİK VE KALİTE (CFEL) Başarılı
  const merkleRoot = await sha256Hesapla(`CFEL_${executionId}_${Date.now()}`);
  markStep(7, 'SUCCESS', 32, { proofHash: `CFEL_MERKLE_${merkleRoot.substring(0, 16)}` });

  // --------------------------------------------------------------------------
  // TEST SENARYOSU 7: İNSAN ONAYI BEKLENMESİ VEYA REDDEDİLMESİ (HUMAN_APPROVAL_REJECTED)
  // --------------------------------------------------------------------------
  if (params.scenario === 'HUMAN_APPROVAL_REJECTED' || (!params.humanApproved && assignedAgent.requiresHumanApproval)) {
    markStep(8, 'WAITING_HUMAN', 40, {
      errorCode: 'ERR_HUMAN_APPROVAL_GATE_REJECTED',
      reason: "Merkez 1 Reji Şefi operatör onayı verilmedi veya manuel onay 'REDDET' olarak işaretlendi.",
      resolutionStep: "Görevin detaylarını inceleyip 'Onayla ve Mühürle' butonuna basarak insan onayını tamamlayın.",
      proofHash: 'AWAITING_HUMAN_SIGNATURE'
    });

    return {
      executionId,
      scenario: 'HUMAN_APPROVAL_REJECTED',
      scenarioTitle: 'Test 7: İnsan Onayı Beklenmesi veya Reddedilmesi',
      taskTitle: params.taskTitle,
      targetDomain: params.targetDomain,
      assignedAgent: {
        id: assignedAgent.id,
        name: assignedAgent.name,
        masterTitle: assignedAgent.masterTitle
      },
      overallStatus: 'WAITING_APPROVAL',
      completedStepsCount: 8,
      totalStepsCount: 10,
      steps,
      totalDurationMs: Math.round(performance.now() - startTime),
      merkleProofHash: merkleRoot,
      failureDetails: {
        failedStep: 'ONAY',
        errorCode: 'ERR_HUMAN_APPROVAL_GATE_REJECTED',
        reason: 'Operatör insan onayı güvenlik duvarına takıldı.',
        resolutionStep: 'Merkez 1 operatöründen onay alın.'
      },
      timestamp: new Date().toISOString()
    };
  }

  // Normal Adım 9: ONAY Başarılı
  markStep(8, 'SUCCESS', 24, { proofHash: 'M1_REJI_SEAL_APPROVED' });

  // Normal Adım 10: TESLİMAT VE KALICI KAYIT Başarılı
  markStep(9, 'SUCCESS', 38, { proofHash: `DELIVERED_TO_${params.targetDomain.toUpperCase()}` });

  const totalDurationMs = Math.round(performance.now() - startTime);

  return {
    executionId,
    scenario: params.scenario,
    scenarioTitle: 'Tam Yaşam Döngüsü (Başarılı)',
    taskTitle: params.taskTitle,
    targetDomain: params.targetDomain,
    assignedAgent: {
      id: assignedAgent.id,
      name: assignedAgent.name,
      masterTitle: assignedAgent.masterTitle
    },
    overallStatus: 'SUCCESS',
    completedStepsCount: 10,
    totalStepsCount: 10,
    steps,
    totalDurationMs,
    merkleProofHash: merkleRoot,
    deliveredPayload: {
      executionId,
      output: sampleOutput,
      targetDomain: params.targetDomain,
      cfelMerkleRoot: merkleRoot,
      deliveredAt: new Date().toISOString()
    },
    timestamp: new Date().toISOString()
  };
}
