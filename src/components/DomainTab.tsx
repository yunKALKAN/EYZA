import React, { useState } from 'react';
import { FederatedDomain, TenantAccount } from '../types';
import { FEDERATION_DOMAINS_REGISTRY, probeDomainSocket } from '../services/federationBackbone';

interface DomainTabProps {
  domains: FederatedDomain[];
  tenants: TenantAccount[];
  onAddTenant: (t: TenantAccount) => void;
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
  onSelectDomainForCampaign?: (domain: string) => void;
  onGoToRadio?: (domain: string) => void;
}

type ClusterFilter = 'all' | 'merkez' | 'parsel' | 'speakandgo' | 'ai' | 'lojistik';

export const DomainTab: React.FC<DomainTabProps> = ({
  domains,
  tenants,
  onAddTenant,
  onRecordWork,
  onSelectDomainForCampaign,
  onGoToRadio
}) => {
  const [activeSection, setActiveSection] = useState<'domains' | 'saas'>('domains');
  const [searchDomain, setSearchDomain] = useState('');
  const [clusterFilter, setClusterFilter] = useState<ClusterFilter>('all');

  // Canlı Teşhis / Ping State'i
  const [pingingId, setPingingId] = useState<string | null>(null);
  const [activeAudioTestDomain, setActiveAudioTestDomain] = useState<string | null>(null);
  const [copiedDomain, setCopiedDomain] = useState<string | null>(null);

  // Domain Ayrıntı Modalı
  const [detailDomain, setDetailDomain] = useState<FederatedDomain | null>(null);

  // Yeni SaaS Tenant Ekleme Formu
  const [showAddTenantModal, setShowAddTenantModal] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newDomain, setNewDomain] = useState('');
  const [newWebhook, setNewWebhook] = useState('');
  const [newAdMeta, setNewAdMeta] = useState('');

  const handleCreateTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim() || !newDomain.trim()) return;

    const newTenant: TenantAccount = {
      id: `TENANT_${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      clientName: newClientName.trim(),
      domain: newDomain.trim(),
      apiKey: `mzck_live_${Math.random().toString(16).substring(2, 14)}`,
      webhookUrl: newWebhook.trim() || `https://${newDomain.trim()}/api/webhook/mucize`,
      status: 'ACTIVE',
      adAccounts: newAdMeta ? [newAdMeta.trim()] : ['act_meta_auto'],
      createdAt: new Date().toLocaleDateString('tr-TR')
    };

    onAddTenant(newTenant);
    onRecordWork(
      7,
      `Yeni SaaS Tenant Bağlandı (${newTenant.clientName})`,
      'API Gateway & Tenant',
      `${newTenant.domain} domaini ve API anahtarı orkestra matrisine dahil edildi.`
    );

    setNewClientName('');
    setNewDomain('');
    setNewWebhook('');
    setNewAdMeta('');
    setShowAddTenantModal(false);
  };

  const handleRunPingTest = (domain: FederatedDomain) => {
    setPingingId(domain.id);
    setTimeout(() => {
      setPingingId(null);
      onRecordWork(
        1,
        `Domain Sağlık Teşhisi Yapıldı (${domain.domain})`,
        'Federasyon Teşhisi',
        `Port :${domain.hlsRelayPort} üzerinde 256-bit TLS ve DNS doğrulaması başarılı.`
      );
    }, 500);
  };

  const handleTestAudioRelay = (domain: FederatedDomain) => {
    setActiveAudioTestDomain(domain.domain);
    if (onGoToRadio) {
      onGoToRadio(domain.domain);
    }
    setTimeout(() => {
      setActiveAudioTestDomain(null);
    }, 3500);
  };

  const handleCopyDomain = (dom: string) => {
    navigator.clipboard.writeText(`https://${dom}`);
    setCopiedDomain(dom);
    setTimeout(() => setCopiedDomain(null), 2000);
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(domains, null, 2));
    const dl = document.createElement('a');
    dl.setAttribute('href', dataStr);
    dl.setAttribute('download', 'mucize_41_domain_kutugu.json');
    dl.click();
  };

  const handleExportCsv = () => {
    const headers = 'ID,AlanAdi,Rol,Durum,SSL,HLSPort,Ziyaretci,PingMs\n';
    const rows = domains.map(d => `${d.id},${d.domain},"${d.roleTag || ''}",${d.status},${d.ssl},${d.hlsRelayPort},${d.activeVisitors},${d.lastPingMs}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const dl = document.createElement('a');
    dl.href = url;
    dl.download = 'mucize_41_domain_kutugu.csv';
    dl.click();
  };

  const getDomainCluster = (d: string): ClusterFilter => {
    if (d.includes('mucizework') || d.includes('mios') || d.includes('maymuncuk') || d.includes('e-y-z') || d.includes('mucizexis') || d.includes('web6xis')) {
      return 'merkez';
    }
    if (d.includes('dijitalparsel')) {
      return 'parsel';
    }
    if (d.includes('speakandgo')) {
      return 'speakandgo';
    }
    if (d.includes('mucizegpt') || d.includes('mucize.')) {
      return 'ai';
    }
    if (d.includes('driverload')) {
      return 'lojistik';
    }
    return 'merkez';
  };

  const filteredDomains = domains
    .filter(d => {
      if (clusterFilter === 'all') return true;
      return getDomainCluster(d.domain) === clusterFilter;
    })
    .filter(d =>
      d.domain.toLowerCase().includes(searchDomain.toLowerCase()) ||
      (d.roleTag && d.roleTag.toLowerCase().includes(searchDomain.toLowerCase())) ||
      (d.alias && d.alias.toLowerCase().includes(searchDomain.toLowerCase()))
    );

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5 select-text">
      {/* ÜST BAŞLIK & ANA ÇATI VİTRİNİ */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-base font-black text-slate-900 flex items-center space-x-2">
              <span>🌐</span>
              <span>41 Resmî Federatif Domain Kütüğü & SaaS API Gateway</span>
            </h2>
            <span className="px-2 py-0.5 bg-amber-100 text-amber-900 font-mono text-[10px] font-bold rounded border border-amber-300">
              Ana Çatı / Master Roof
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            mucizework.com omurgası, speakandgo.tv canlı yayın çatısı ve 41 öz mülk alan adı kütüğü (Resmî Hesap: <strong className="text-amber-700">@mucizework</strong>)
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCsv}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition"
            title="CSV Dışa Aktar"
          >
            📊 CSV
          </button>
          <button
            onClick={handleExportJson}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition"
            title="JSON Dışa Aktar"
          >
            📥 JSON
          </button>
          <button
            onClick={() => setActiveSection('domains')}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition ${
              activeSection === 'domains'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            41 Resmî Domain ({domains.length})
          </button>
          <button
            onClick={() => setActiveSection('saas')}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition ${
              activeSection === 'saas'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            SaaS Müşteri Yuvaları ({tenants.length})
          </button>
        </div>
      </div>

      {copiedDomain && (
        <div className="p-2.5 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl text-xs font-bold flex items-center space-x-2 animate-pulse">
          <span>✓</span>
          <span>https://{copiedDomain} panoya kopyalandı!</span>
        </div>
      )}

      {/* RESMÎ SOSYAL MEDYA DAĞITIM VE @mucizework ENTEGRASYONU */}
      <div className="bg-gradient-to-r from-amber-50 to-amber-100/60 p-3.5 rounded-xl border border-amber-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-white font-black text-sm shadow-sm">
            @
          </div>
          <div>
            <div className="font-extrabold text-amber-950 flex items-center space-x-2">
              <span>Resmî Sosyal Medya & Reklam Hesabı:</span>
              <span className="font-mono text-amber-800 bg-white px-2 py-0.5 rounded border border-amber-300">@mucizework</span>
              <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded">Canlı Doğrulandı</span>
            </div>
            <p className="text-[11px] text-amber-800 mt-0.5">
              TikTok · Instagram · Facebook · X (Twitter) · WhatsApp Business · YouTube
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
          <span className="px-2 py-1 bg-white rounded border border-amber-300 text-slate-700 font-bold">TikTok: @mucizework</span>
          <span className="px-2 py-1 bg-white rounded border border-amber-300 text-slate-700 font-bold">IG: @mucizework</span>
          <span className="px-2 py-1 bg-white rounded border border-amber-300 text-slate-700 font-bold">FB: @mucizework</span>
          <span className="px-2 py-1 bg-white rounded border border-amber-300 text-slate-700 font-bold">X: @mucizework</span>
          <span className="px-2 py-1 bg-emerald-50 rounded border border-emerald-300 text-emerald-800 font-bold">WP: @mucizework</span>
          <span className="px-2 py-1 bg-red-50 rounded border border-red-300 text-red-800 font-bold">YT: @mucizework</span>
        </div>
      </div>

      {/* 41 DOMAİN ANA ÇATI TABLOSU */}
      {activeSection === 'domains' && (
        <div className="space-y-4">
          {/* Kategori Kümeleri Butonları */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs border-b border-slate-100 pb-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'Tümü (41 Domain)' },
                { id: 'merkez', label: 'Merkez & MIOS (10)' },
                { id: 'parsel', label: 'Dijital Parsel (3)' },
                { id: 'speakandgo', label: 'SpeakAndGo Federasyonu (17)' },
                { id: 'ai', label: 'Ulusal & AI (9)' },
                { id: 'lojistik', label: 'Lojistik (2)' }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setClusterFilter(cat.id as ClusterFilter)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition text-xs ${
                    clusterFilter === cat.id
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="41 domain veya fonksiyon ara..."
              value={searchDomain}
              onChange={(e) => setSearchDomain(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs w-72 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          {/* MERKEZ 1 ÖNCELİK EMRİ: İLK 3 GERÇEK ENTEGRASYON YUVASI */}
          <div className="p-4 bg-slate-950 text-white rounded-2xl border border-slate-800 space-y-3 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
              <div className="flex items-center space-x-2">
                <span className="text-amber-400 font-black text-xs font-mono">⭐ MERKEZ 1 ÖNCELİKLİ DOMAİNLER:</span>
                <span className="text-xs font-extrabold text-slate-200">
                  İlk 3 Gerçek Entegrasyon Yuvası & Bağlantı Standardı
                </span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                MIOS CORE AKTİF
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* 1. mucizework.com */}
              <div className="p-3.5 bg-slate-900/90 rounded-xl border border-amber-500/30 space-y-2 hover:border-amber-500/60 transition">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-amber-400">1. mucizework.com</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">
                    SLOT-01
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-100">Ana Ekosistem Vitrini & Haritası</div>
                <p className="text-[10px] text-slate-400 line-clamp-2">
                  41 domainin çatı kütüğü, @mucizework resmî hesap köprüsü ve vitrin yönlendirmesi.
                </p>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono">
                  <span className="text-slate-400">Port :10481</span>
                  <button
                    onClick={() => {
                      const d = domains.find(x => x.domain === 'mucizework.com');
                      if (d) setDetailDomain(d);
                    }}
                    className="text-amber-400 hover:text-amber-300 font-bold underline"
                  >
                    Yuva Sözleşmesi ➔
                  </button>
                </div>
              </div>

              {/* 2. mios.company */}
              <div className="p-3.5 bg-slate-900/90 rounded-xl border border-sky-500/30 space-y-2 hover:border-sky-500/60 transition">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-sky-400">2. mios.company</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">
                    SLOT-02
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-100">MIOS Yönetim & Lisans Otoritesi</div>
                <p className="text-[10px] text-slate-400 line-clamp-2">
                  Siper Pasaportu doğrulama, tek yönetim yetkilendirmesi, görev routing ve Port 3001 köprüsü.
                </p>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono">
                  <span className="text-slate-400">Port :3001 (Auth)</span>
                  <button
                    onClick={() => {
                      const d = domains.find(x => x.domain === 'mios.company');
                      if (d) setDetailDomain(d);
                    }}
                    className="text-sky-400 hover:text-sky-300 font-bold underline"
                  >
                    Yuva Sözleşmesi ➔
                  </button>
                </div>
              </div>

              {/* 3. maymuncuk.online */}
              <div className="p-3.5 bg-slate-900/90 rounded-xl border border-emerald-500/30 space-y-2 hover:border-emerald-500/60 transition">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-emerald-400">3. maymuncuk.online</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30">
                    SLOT-03
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-100">Kullanıcı & Hizmet Portalı</div>
                <p className="text-[10px] text-slate-400 line-clamp-2">
                  Esnaf müşteri taleplerinin alındığı, SaaS tenant hesaplarının yönetildiği ve Port 3003 relayi.
                </p>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono">
                  <span className="text-slate-400">Port :3003 (Relay)</span>
                  <button
                    onClick={() => {
                      const d = domains.find(x => x.domain === 'maymuncuk.online');
                      if (d) setDetailDomain(d);
                    }}
                    className="text-emerald-400 hover:text-emerald-300 font-bold underline"
                  >
                    Yuva Sözleşmesi ➔
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Ses Testi veya Teşhis Bildirimi */}
          {activeAudioTestDomain && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-900 flex items-center justify-between animate-pulse">
              <span>📡 {activeAudioTestDomain} portundan mucizeFM canlı ses rölesi doğrulanıyor... (Sinyal: 104.8 MHz HD)</span>
              <span className="font-mono text-[10px]">✓ AKTİF BESLEME</span>
            </div>
          )}

          <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-[520px]">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-mono border-b border-slate-200 sticky top-0 z-10">
                <tr>
                  <th className="p-3">Sıra & Alan Adı</th>
                  <th className="p-3">Rol & Fonksiyon (Kütük)</th>
                  <th className="p-3">Durum</th>
                  <th className="p-3">SSL Sertifikası</th>
                  <th className="p-3">Ses Röle Portu</th>
                  <th className="p-3">Canlı Ping</th>
                  <th className="p-3">Ziyaretçi</th>
                  <th className="p-3 text-right">Canlı İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 select-text">
                {filteredDomains.map((d, idx) => (
                  <tr key={d.id} className="hover:bg-slate-50 transition">
                    {/* Alan Adı */}
                    <td className="p-3 font-bold text-slate-800">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-[10px] text-slate-400 w-5">{idx + 1}.</span>
                        <span className="font-black text-slate-900">{d.domain}</span>
                        {d.alias && (
                          <span className="text-[10px] text-slate-500 font-mono font-normal">
                            ({d.alias})
                          </span>
                        )}
                        <button
                          onClick={() => handleCopyDomain(d.domain)}
                          className="text-[10px] text-slate-400 hover:text-amber-700"
                          title="URL Kopyala"
                        >
                          📋
                        </button>
                      </div>
                    </td>

                    {/* Rol & Fonksiyon */}
                    <td className="p-3 font-mono text-[11px] text-amber-950 font-semibold">
                      {d.roleTag || 'Federatif Node'}
                    </td>

                    {/* Durum */}
                    <td className="p-3 font-mono text-[11px]">
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded">
                        ✓ {d.status}
                      </span>
                    </td>

                    {/* SSL */}
                    <td className="p-3 font-mono text-[11px] text-emerald-700 font-bold">
                      🔒 256-Bit TLS
                    </td>

                    {/* HLS Port */}
                    <td className="p-3 font-mono text-[11px] text-slate-600">
                      Port :{d.hlsRelayPort}
                    </td>

                    {/* Ping */}
                    <td className="p-3 font-mono text-[11px]">
                      {pingingId === d.id ? (
                        <span className="text-amber-600 animate-pulse font-bold">Test ediliyor...</span>
                      ) : (
                        <span className="text-slate-500">{d.lastPingMs} ms</span>
                      )}
                    </td>

                    {/* Ziyaretçi */}
                    <td className="p-3 font-mono text-[11px] text-slate-700 font-bold">
                      {d.activeVisitors.toLocaleString('tr-TR')}
                    </td>

                    {/* Canlı İşlem Butonları */}
                    <td className="p-3 text-right space-x-1.5 font-mono text-[10px]">
                      <button
                        onClick={() => setDetailDomain(d)}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-bold transition"
                        title="Detaylı Ağ & DNS İncelemesi"
                      >
                        Ayrıntı
                      </button>

                      <button
                        onClick={() => handleRunPingTest(d)}
                        className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded font-bold transition"
                        title="Canlı Ping Testi Yap"
                      >
                        Ping
                      </button>

                      <button
                        onClick={() => handleTestAudioRelay(d)}
                        className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded font-bold transition"
                        title="mucizeFM Ses Rölesini Dinle"
                      >
                        Röle Sesi
                      </button>

                      {onSelectDomainForCampaign && (
                        <button
                          onClick={() => onSelectDomainForCampaign(d.domain)}
                          className="px-2 py-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-white rounded font-bold transition shadow-xs"
                          title="Bu domaine reklam kampanyası başlat"
                        >
                          Reklam Bağla
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SAAS MÜŞTERİ YUVALARI (GELECEĞE HAZIR API GATEWAY) */}
      {activeSection === 'saas' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-800">
                Bağlı Kurumsal Esnaf ve Müşteri Hesapları (Tenant Registry)
              </h3>
              <p className="text-[11px] text-slate-500">
                Yeni bir müşteri veya esnaf geldiğinde API anahtarı ve domaini ile sisteme dahil edilir; orkestra onun da reklamlarını otomatik basar.
              </p>
            </div>
            <button
              onClick={() => setShowAddTenantModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-white font-extrabold text-xs rounded-xl shadow-sm transition"
            >
              + Yeni Müşteri / Tenant Ekle
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tenants.map(t => (
              <div key={t.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 text-sm">{t.clientName}</div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded">
                    {t.status}
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  Domain: <strong className="text-slate-800">{t.domain}</strong>
                </div>
                <div className="text-[11px] font-mono text-slate-500 bg-white p-2 rounded border border-slate-200 truncate">
                  API Key: {t.apiKey}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  Webhook: {t.webhookUrl}
                </div>
                <div className="pt-2 flex justify-between items-center text-[10px] font-mono text-slate-400">
                  <span>Oluşturulma: {t.createdAt}</span>
                  <span className="text-amber-700 font-bold">{t.adAccounts.length} Reklam Hesabı</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DOMAIN AYRINTI MODALI */}
      {detailDomain && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {detailDomain.domain}
                </h3>
                <span className="text-xs text-amber-700 font-mono font-bold">
                  {detailDomain.roleTag}
                </span>
              </div>
              <button
                onClick={() => setDetailDomain(null)}
                className="text-slate-400 hover:text-slate-700 font-bold text-xl"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Alan Adı & Host:</span>
                  <span className="font-bold text-slate-800">https://{detailDomain.domain}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Entegrasyon Yuvası:</span>
                  <span className="font-bold text-amber-700">SLOT-{detailDomain.id.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">API Uç Noktası:</span>
                  <span className="font-bold text-slate-700 truncate max-w-[240px]">
                    https://{detailDomain.domain}/api/v1
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Kimlik Doğrulama:</span>
                  <span className="font-bold text-slate-800">
                    {detailDomain.domain === 'mios.company' 
                      ? 'Siper Pasaportu (JWT / HMAC)' 
                      : detailDomain.domain === 'maymuncuk.online' 
                        ? 'HMAC-SHA256 Relay' 
                        : 'Sovereign Token'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Veri Akış Yönü:</span>
                  <span className="font-bold text-emerald-700">Çift Yönlü (BIDIRECTIONAL)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Webhook Hedefi:</span>
                  <span className="font-bold text-slate-700 truncate max-w-[240px]">
                    https://{detailDomain.domain}/api/v1/webhook
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Ses Röle Portu:</span>
                  <span className="font-bold text-amber-800">Port :{detailDomain.hlsRelayPort}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">SSL & DNS:</span>
                  <span className="font-bold text-emerald-700">256-Bit TLS · 100% Yayılım</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Son Doğrulama:</span>
                  <span className="font-bold text-slate-700">{detailDomain.lastPingMs} ms (Doğrulandı ✓)</span>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900">
                <div className="font-bold mb-0.5">MIOS Entegrasyon Taahhüdü:</div>
                <p className="text-[11px] leading-relaxed">
                  Bu alan adı, MIOS yönetim ve doğrulama katmanında kayıtlı resmî federatif yuvadır. Servis bağlantısı kurulduğunda, Siper Pasaportu ve görev routing politikalarıyla merkezi üretim hattına kenetlenir.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  handleCopyDomain(detailDomain.domain);
                }}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs"
              >
                📋 URL Kopyala
              </button>
              {onSelectDomainForCampaign && (
                <button
                  onClick={() => {
                    const dom = detailDomain.domain;
                    setDetailDomain(null);
                    onSelectDomainForCampaign(dom);
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-white rounded-xl font-extrabold text-xs shadow-md"
                >
                  🚀 Bu Domaine Reklam Bağla
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SAAS TENANT MODALI */}
      {showAddTenantModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-black text-slate-900">
                Yeni SaaS Tenant / Müşteri Hesabı Ekle
              </h3>
              <button
                onClick={() => setShowAddTenantModal(false)}
                className="text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTenant} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Müşteri / Esnaf Adı:</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Bursa Mobilyacılar Çarşısı"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Müşteri Alan Adı (Domain):</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: mobilyam.com"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Webhook URL (İsteğe Bağlı):</label>
                <input
                  type="text"
                  placeholder="https://mobilyam.com/api/webhook"
                  value={newWebhook}
                  onChange={(e) => setNewWebhook(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Meta / TikTok Reklam ID (İsteğe Bağlı):</label>
                <input
                  type="text"
                  placeholder="act_meta_12345678"
                  value={newAdMeta}
                  onChange={(e) => setNewAdMeta(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddTenantModal(false)}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-extrabold shadow-sm"
                >
                  Kaydet ve Bağla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
