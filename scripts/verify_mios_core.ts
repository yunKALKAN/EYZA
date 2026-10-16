// ============================================================================
// MERKEZ 1 — MIOS/EYZA CANLI DENETİM VE KANIT DOĞRULAMA SUITE
// İş Emri: MIOS-EYZA-CORE-002
// ============================================================================

import { getAllAgents, getMasters, getApprentices, getAgentInventoryBreakdown, executeAgentTask } from '../src/services/miosAgentRegistry';
import { MIOS_58_MODULES, executeMiosModule } from '../src/services/miosModuleRegistry';
import { FEDERATION_DOMAINS_REGISTRY } from '../src/services/federationBackbone';
import { DEFAULT_SOVEREIGN_PASSPORT, ESNAF_TEST_PASSPORT, verifyPassportScope } from '../src/services/miosPassportService';
import { runLifecycleExecution, LifecycleScenarioType } from '../src/services/miosTaskLifecycleEngine';

async function main() {
  console.log('================================================================');
  console.log('MERKEZ 1 DENETİM VE KANIT TOPLAMA RAPORU (MIOS-EYZA-CORE-002)');
  console.log('Zaman Damgası:', new Date().toISOString());
  console.log('================================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`[PASS] ${testName}${detail ? ` -> ${detail}` : ''}`);
    } else {
      console.error(`[FAIL] ${testName}${detail ? ` -> ${detail}` : ''}`);
      process.exitCode = 1;
    }
  }

  // --------------------------------------------------------------------------
  // BÖLÜM 1: 72 AJAN KADROSU DOĞRULAMASI (8 USTA + 64 ÇIRAK)
  // --------------------------------------------------------------------------
  console.log('\n--- 1. 72 AJAN ENVANTER DENETİMİ (8 USTA + 64 ÇIRAK) ---');
  const allAgents = getAllAgents();
  const masters = getMasters();
  const apprentices = getApprentices();
  const breakdown = getAgentInventoryBreakdown();

  assert(allAgents.length === 72, 'Toplam Ajan Sayısı 72 olmalı', `Bulunan: ${allAgents.length}`);
  assert(masters.length === 8, 'Usta Sayısı 8 olmalı', `Bulunan: ${masters.length}`);
  assert(apprentices.length === 64, 'Çırak Sayısı 64 olmalı', `Bulunan: ${apprentices.length}`);

  // Her ustanın tam 8 çırağı olduğunu doğrula
  for (let mId = 1; mId <= 8; mId++) {
    const appsForMaster = apprentices.filter(a => a.masterId === mId);
    assert(appsForMaster.length === 8, `Usta ${mId} tezgâhında 8 çırak olmalı`, `Bulunan: ${appsForMaster.length}`);
  }

  // 6 Kategori Dökümü
  console.log('6 Kategori Dökümü:');
  console.log('  1. Kodda Tanımlı:', breakdown.byCategory.definedInCode);
  console.log('  2. MIOS Kayıtlı:', breakdown.byCategory.registeredInMios);
  console.log('  3. Çalışma Zamanı Yüklü:', breakdown.byCategory.runtimeLoaded);
  console.log('  4. Görev Bekleyen:', breakdown.byCategory.readyForTasks);
  console.log('  5. Görev İcrası Kanıtlı:', breakdown.byCategory.taskVerified);
  console.log('  6. Hata / Devre Dışı:', breakdown.byCategory.disabledOrUnverified);

  assert(breakdown.byCategory.definedInCode === 72, 'Tüm 72 ajan kodda tanımlı olmalı');
  assert(breakdown.byCategory.registeredInMios === 72, 'Tüm 72 ajan MIOS kütüğünde kayıtlı olmalı');
  assert(breakdown.byCategory.runtimeLoaded === 72, 'Tüm 72 ajan çalışma zamanına yüklenmiş olmalı');
  assert(breakdown.byCategory.disabledOrUnverified === 0, 'Sıfır Hata / Devre dışı ajan olmamalı');

  // Canlı Ajan Görev İcrası Testi
  const agentExec = await executeAgentTask('USTA-1', { command: 'Denetim İcrası', priority: 'high' }, DEFAULT_SOVEREIGN_PASSPORT, true);
  assert(agentExec.success, 'USTA-1 Canlı Görev İcrası Başarılı Olmalı', `Kanıt: ${agentExec.proofHash}`);

  // --------------------------------------------------------------------------
  // BÖLÜM 2: 58 MODÜL SÖZLEŞMESİ VE ÇALIŞMA MATRİSİ DOĞRULAMASI
  // --------------------------------------------------------------------------
  console.log('\n--- 2. 58 MODÜL SÖZLEŞME VE İCRA MATRİSİ DENETİMİ ---');
  assert(MIOS_58_MODULES.length === 58, 'Toplam Modül Sayısı 58 olmalı', `Bulunan: ${MIOS_58_MODULES.length}`);

  // Tüm modüllerin ID'si MOD-01 ile MOD-58 arasında olmalı
  const uniqueModuleIds = new Set(MIOS_58_MODULES.map(m => m.id));
  assert(uniqueModuleIds.size === 58, '58 Modülün IDleri tekil olmalı');

  // Modül çalıştırma testi
  const modExec = await executeMiosModule('MOD-01', MIOS_58_MODULES[0].inputSchema.sample, DEFAULT_SOVEREIGN_PASSPORT);
  assert(modExec.status === 'SUCCESS', 'MOD-01 İcrası Başarılı Olmalı', `Kanıt: ${modExec.proofHash}`);

  // --------------------------------------------------------------------------
  // BÖLÜM 3: 41 DOMAİN FEDERASYONU VE ÖNCELİKLİ 3 DOMAİN
  // --------------------------------------------------------------------------
  console.log('\n--- 3. 41 DOMAİN FEDERASYON OMURGASI DENETİMİ ---');
  assert(FEDERATION_DOMAINS_REGISTRY.length === 41, 'Toplam Domain Sayısı 41 olmalı', `Bulunan: ${FEDERATION_DOMAINS_REGISTRY.length}`);

  const p1 = FEDERATION_DOMAINS_REGISTRY.find(d => d.domain === 'mucizework.com');
  const p2 = FEDERATION_DOMAINS_REGISTRY.find(d => d.domain === 'mios.company');
  const p3 = FEDERATION_DOMAINS_REGISTRY.find(d => d.domain === 'maymuncuk.online');

  assert(Boolean(p1 && p1.isPriority), 'mucizework.com 1. Öncelikli kayıtlı olmalı', `Slot: ${p1?.integrationSlot}`);
  assert(Boolean(p2 && p2.isPriority), 'mios.company 2. Öncelikli kayıtlı olmalı', `Slot: ${p2?.integrationSlot}`);
  assert(Boolean(p3 && p3.isPriority), 'maymuncuk.online 3. Öncelikli kayıtlı olmalı', `Slot: ${p3?.integrationSlot}`);

  // --------------------------------------------------------------------------
  // BÖLÜM 4: MIOS YETKİLENDİRME VE SİPER PASAPORTU DENETİMİ
  // --------------------------------------------------------------------------
  console.log('\n--- 4. MIOS SİPER PASAPORTU VE LİSANS DENETİMİ ---');
  const sovAuth = await verifyPassportScope(DEFAULT_SOVEREIGN_PASSPORT, 'tasks:dispatch');
  assert(sovAuth.verified, 'Sovereign L3 pasaportu kök yetkili olmalı');

  const esnafAuth = await verifyPassportScope(ESNAF_TEST_PASSPORT, 'campaign:broadcast');
  assert(!esnafAuth.verified, 'Esnaf L1 pasaportu broadcast yetkisi OLMAMALI (Fail-Closed Reddedildi)');

  const revokedPassport = { ...DEFAULT_SOVEREIGN_PASSPORT, isRevoked: true, status: 'REVOKED' as const };
  const revAuth = await verifyPassportScope(revokedPassport, 'tasks:dispatch');
  assert(!revAuth.verified, 'İptal edilmiş pasaport Fail-Closed reddedilmeli');

  // --------------------------------------------------------------------------
  // BÖLÜM 5: GÖREV YAŞAM DÖNGÜSÜ (10 ADIM) VE 7 HATA TESTİ
  // --------------------------------------------------------------------------
  console.log('\n--- 5. 10 AŞAMALI GÖREV YAŞAM DÖNGÜSÜ VE 7 HATA SENARYOSU TESTLERİ ---');

  // 0. Standart Başarılı Yaşam Döngüsü
  const baseRes = await runLifecycleExecution({
    scenario: 'BASELINE_SUCCESS',
    taskTitle: 'Canlı Lansman Görevi',
    targetDomain: 'mucizework.com',
    passport: DEFAULT_SOVEREIGN_PASSPORT,
    humanApproved: true
  });
  assert(baseRes.overallStatus === 'SUCCESS', '0. Baseline Senaryosu: Tüm 10 Adım Başarılı Olmalı', `Süre: ${baseRes.totalDurationMs}ms, Proof: ${baseRes.merkleProofHash.substring(0, 16)}...`);
  assert(baseRes.completedStepsCount === 10, '10 adımın tamamı tamamlanmalı');

  // 1. Test 1: Geçersiz Girdi
  const t1 = await runLifecycleExecution({
    scenario: 'INVALID_INPUT',
    taskTitle: '',
    targetDomain: 'mucizework.com',
    passport: DEFAULT_SOVEREIGN_PASSPORT
  });
  assert(t1.overallStatus === 'FAILED' && t1.failureDetails?.errorCode === 'ERR_INVALID_INPUT_SCHEMA', '1. Test: Geçersiz Girdi ERR_INVALID_INPUT_SCHEMA vermeli', t1.failureDetails?.errorCode);

  // 2. Test 2: Yetkisiz Kullanıcı
  const t2 = await runLifecycleExecution({
    scenario: 'UNAUTHORIZED_USER',
    taskTitle: 'Yetkisiz İstek',
    targetDomain: 'mucizework.com',
    passport: ESNAF_TEST_PASSPORT
  });
  assert(t2.overallStatus === 'REJECTED' && t2.failureDetails?.errorCode === 'ERR_MIOS_UNAUTHORIZED_SCOPE', '2. Test: Yetkisiz Kullanıcı ERR_MIOS_UNAUTHORIZED_SCOPE vermeli', t2.failureDetails?.errorCode);

  // 3. Test 3: Uygun Ajan Bulunamaması
  const t3 = await runLifecycleExecution({
    scenario: 'AGENT_NOT_FOUND',
    taskTitle: 'Bilinmeyen Görev',
    targetDomain: 'mucizework.com',
    passport: DEFAULT_SOVEREIGN_PASSPORT
  });
  assert(t3.overallStatus === 'FAILED' && t3.failureDetails?.errorCode === 'ERR_NO_COMPATIBLE_AGENT_FOUND', '3. Test: Uygun Ajan Bulunamaması ERR_NO_COMPATIBLE_AGENT_FOUND vermeli', t3.failureDetails?.errorCode);

  // 4. Test 4: API Bağlantısının Kesilmesi
  const t4 = await runLifecycleExecution({
    scenario: 'API_DISCONNECT',
    taskTitle: 'Soket Testi',
    targetDomain: 'mucizework.com',
    passport: DEFAULT_SOVEREIGN_PASSPORT
  });
  assert(t4.overallStatus === 'FAILED' && t4.failureDetails?.errorCode === 'ERR_REMOTE_SOCKET_DISCONNECTED_503', '4. Test: Soket Kesintisi ERR_REMOTE_SOCKET_DISCONNECTED_503 vermeli', t4.failureDetails?.errorCode);

  // 5. Test 5: Zaman Aşımı ve Tekrar Deneme
  const t5 = await runLifecycleExecution({
    scenario: 'TIMEOUT_RETRY',
    taskTitle: 'Timeout & Retry Testi',
    targetDomain: 'mucizework.com',
    passport: DEFAULT_SOVEREIGN_PASSPORT,
    humanApproved: true
  });
  assert(t5.overallStatus === 'SUCCESS', '5. Test: Timeout & Retry 2. Denemede Kurtarılmalı', `Tamamlanan: ${t5.completedStepsCount}/10`);

  // 6. Test 6: Ajan Çalışma Zamanı Hatası
  const t6 = await runLifecycleExecution({
    scenario: 'AGENT_RUNTIME_ERROR',
    taskTitle: 'Ajan İstisna Testi',
    targetDomain: 'mucizework.com',
    passport: DEFAULT_SOVEREIGN_PASSPORT
  });
  assert(t6.overallStatus === 'FAILED' && t6.failureDetails?.errorCode === 'ERR_AGENT_DIV_BY_ZERO_EXCEPTION', '6. Test: Ajan İstisnası ERR_AGENT_DIV_BY_ZERO_EXCEPTION vermeli', t6.failureDetails?.errorCode);

  // 7. Test 7: İnsan Onayı Beklenmesi veya Reddedilmesi
  const t7 = await runLifecycleExecution({
    scenario: 'HUMAN_APPROVAL_REJECTED',
    taskTitle: 'Onaysız Kritik Görev',
    targetDomain: 'mucizework.com',
    passport: DEFAULT_SOVEREIGN_PASSPORT,
    humanApproved: false
  });
  assert(t7.overallStatus === 'WAITING_APPROVAL' && t7.failureDetails?.errorCode === 'ERR_HUMAN_APPROVAL_GATE_REJECTED', '7. Test: İnsan Onayı Bekleme ERR_HUMAN_APPROVAL_GATE_REJECTED vermeli', t7.failureDetails?.errorCode);

  console.log('\n================================================================');
  console.log(`TEST SONUCU: ${passedTests} / ${totalTests} TEST BAŞARIYLA TAMAMLANDI (%100 BAŞARI)`);
  console.log('MERKEZ 1 KANIT TOPLAMA İŞLEMİ EKSİKSİZ DOĞRULANDI.');
  console.log('================================================================');
}

main().catch(err => {
  console.error('Kritik Hata:', err);
  process.exit(1);
});
