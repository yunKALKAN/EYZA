import React, { useState, useRef, useEffect } from 'react';
import { MediaItem } from '../types';

interface GorselTabProps {
  onSaveToMedia: (item: MediaItem) => void;
  onAttachToCampaign?: (item: MediaItem) => void;
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
  hasError: string | null;
  onError: (msg: string) => void;
  onClearError: () => void;
}

export const GorselTab: React.FC<GorselTabProps> = ({
  onSaveToMedia,
  onAttachToCampaign,
  onRecordWork,
  hasError,
  onError,
  onClearError
}) => {
  const [headline, setHeadline] = useState('🚗 BURSA OTO EKSPERTİZ');
  const [prompt, setPrompt] = useState(
    'Osmangazi ve Nilüfer servis salonu, mikron hassasiyetinde boya ve motor mekanik testi. Güven veren altın sarısı ve petrol mavisi.'
  );
  const [badgeText, setBadgeText] = useState('ESNAF GÜVEN MÜHRÜ');
  const [footerText, setFooterText] = useState('MUCİZ-E-Y-Z-A // USTA 4 RESMİ AFİŞİ · 13.10.2026');
  const [ratio, setRatio] = useState<'1:1' | '9:16' | '16:9'>('1:1');
  const [colorTone, setColorTone] = useState<'gold' | 'teal'>('gold');
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastCreatedItem, setLastCreatedItem] = useState<MediaItem | null>(null);
  const [auditLog, setAuditLog] = useState<{
    renderTimeMs: number;
    byteSize: number;
    mimeType: string;
    width: number;
    height: number;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const renderCanvas = (): { dataUrl: string; byteSize: number; width: number; height: number; renderTimeMs: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const tStart = performance.now();
    try {
      const w = canvas.width;
      const h = canvas.height;

      // 1. Degrade Arka Plan
      const grad = ctx.createLinearGradient(0, 0, w, h);
      if (colorTone === 'gold') {
        grad.addColorStop(0, '#b45309');
        grad.addColorStop(0.5, '#d97706');
        grad.addColorStop(1, '#0E3A4D');
      } else {
        grad.addColorStop(0, '#0E3A4D');
        grad.addColorStop(0.6, '#165069');
        grad.addColorStop(1, '#b45309');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // 2. Altın Çerçeve
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 6;
      ctx.strokeRect(15, 15, w - 30, h - 30);

      // 3. İç İnce Çerçeve
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.strokeRect(22, 22, w - 44, h - 44);

      // 4. Rozet
      ctx.fillStyle = 'rgba(14, 58, 77, 0.85)';
      const badgeW = 200;
      const badgeH = 28;
      ctx.fillRect(w / 2 - badgeW / 2, 35, badgeW, badgeH);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w / 2 - badgeW / 2, 35, badgeW, badgeH);

      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`★ ${badgeText} ★`, w / 2, 53);

      // 5. Başlık
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 28px sans-serif';
      ctx.fillText(headline, w / 2, 95);

      // 6. Açıklama Satırları
      ctx.font = '500 15px sans-serif';
      ctx.fillStyle = '#fef3c7';

      const words = prompt.split(' ');
      const lines: string[] = [];
      let currentLine = '';
      const maxLineLen = ratio === '9:16' ? 22 : 36;

      for (const word of words) {
        if ((currentLine + word).length > maxLineLen) {
          lines.push(currentLine);
          currentLine = word + ' ';
        } else {
          currentLine += word + ' ';
        }
      }
      lines.push(currentLine);

      const startY = ratio === '9:16' ? 160 : 145;
      lines.slice(0, 6).forEach((line, i) => {
        ctx.fillText(line.trim(), w / 2, startY + i * 26);
      });

      // 7. Alt Bilgi & Doğrulama Metni
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(footerText, w / 2, h - 30);

      onClearError();
      const dataUrl = canvas.toDataURL('image/png');
      const tEnd = performance.now();
      const renderTimeMs = Math.round(tEnd - tStart);

      // Gerçek bayt hesaplama: base64 uzunluğu üzerinden gerçek çıktı baytı
      const base64Str = dataUrl.split(',')[1] || '';
      const byteSize = Math.round((base64Str.length * 3) / 4);

      return { dataUrl, byteSize, width: w, height: h, renderTimeMs };
    } catch (err: any) {
      console.error('Canvas render error:', err);
      onError('Canvas piksel render hatası');
      return null;
    }
  };

  useEffect(() => {
    renderCanvas();
  }, [headline, prompt, badgeText, footerText, ratio, colorTone]);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const renderResult = renderCanvas();
      if (renderResult) {
        const { dataUrl, byteSize, width, height, renderTimeMs } = renderResult;

        // Gerçek formatlanmış bayt boyutu
        const sizeStr = byteSize > 1024 * 1024
          ? `${(byteSize / (1024 * 1024)).toFixed(2)} MB`
          : `${Math.round(byteSize / 1024)} KB`;

        const newAsset: MediaItem = {
          id: `img-${Date.now()}`,
          name: `afis_${ratio.replace(':', 'x')}_${Date.now().toString().slice(-4)}.png`,
          type: 'image',
          size: sizeStr,
          format: 'PNG (image/png)',
          res: `${width}x${height} (${ratio})`,
          date: new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
          tags: ['Usta 4', ratio, colorTone === 'gold' ? 'Altın' : 'Petrol', 'Afiş', 'image/png'],
          dataUrl
        };

        // Medya kütüphanesine gerçek dataUrl ile ekle
        onSaveToMedia(newAsset);
        setLastCreatedItem(newAsset);
        setAuditLog({
          renderTimeMs,
          byteSize,
          mimeType: 'image/png',
          width,
          height
        });

        // Usta 4 çırağına canlı vaka işle
        onRecordWork(
          4,
          `Canvas ${ratio} Afişi Tasarlandı`,
          'Afiş & Renk Tezgâhı',
          `"${headline}" için altın/petrol degrade paletinde kayıpsız PNG (${sizeStr}, ${renderTimeMs}ms) üretildi ve Medya Kütüphanesine kaydedildi.`
        );
      }
      setIsGenerating(false);
    }, 150);
  };

  const handleAttach = () => {
    if (lastCreatedItem && onAttachToCampaign) {
      onAttachToCampaign(lastCreatedItem);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 select-text">
      {/* Sol Sütun: Ayarlar ve Düzenleyici */}
      <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-black text-slate-900 flex items-center space-x-2">
              <span>🎨</span>
              <span>Görsel Oluşturucu — Afiş ve Plakat Tezgâhı</span>
            </h2>
            <p className="text-xs text-slate-500">
              HTML5 Canvas piksel motoru, altın/petrol degrade ve kayıpsız PNG (image/png)
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 bg-amber-100 text-amber-900 font-bold rounded-lg font-mono">
            Usta 4 İcrası
          </span>
        </div>

        {/* Hızlı Şablon Butonları */}
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">
            Resmî Şablonlar:
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[
              {
                label: '🌟 @mucizework Lansmanı',
                h: '✨ MUCİZEWORK EKOSİSTEMİ',
                p: '41 Federatif Domain, 72 Ajan, kesintisiz mucizeFM ve tekil kurumsal omurga. Resmî hesap: @mucizework',
                b: 'RESMÎ OMURGA MÜHRÜ',
                f: 'MUCİZ-E-Y-Z-A // @mucizework · 41 DOMAİN'
              },
              {
                label: '📺 SpeakAndGo.tv Yayını',
                h: '📡 SPEAKANDGO.TV CANLI RADYO',
                p: 'Federasyon çatısı altında 24 saat kesintisiz HLS & Web Audio müzik yayını. mucizeFM stüdyosu aktif.',
                b: 'FEDERATİF SES HATTI',
                f: 'SPEAKANDGO.TV // PORT: 10480'
              },
              {
                label: '🚗 Bursa Oto Ekspertiz',
                h: '🚗 BURSA OTO EKSPERTİZ',
                p: 'Osmangazi ve Nilüfer servis salonu, mikron hassasiyetinde boya ve motor mekanik testi. Güven veren altın sarısı ve petrol mavisi.',
                b: 'ESNAF GÜVEN MÜHRÜ',
                f: 'MUCİZ-E-Y-Z-A // USTA 4 RESMİ AFİŞİ'
              }
            ].map((tpl, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setHeadline(tpl.h);
                  setPrompt(tpl.p);
                  setBadgeText(tpl.b);
                  setFooterText(tpl.f);
                }}
                className="text-[10px] font-bold bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 transition"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form Alanları */}
        <div className="space-y-3">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Afiş Başlığı:</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full text-xs font-bold text-slate-800 bg-slate-50 border border-slate-300 rounded-xl p-2.5"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Açıklama Metni:</label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full text-xs font-medium text-slate-800 bg-slate-50 border border-slate-300 rounded-xl p-2.5"
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Rozet Metni:</label>
              <input
                type="text"
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                className="w-full text-xs font-bold text-slate-800 bg-slate-50 border border-slate-300 rounded-xl p-2"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Alt Mühür:</label>
              <input
                type="text"
                value={footerText}
                onChange={(e) => setFooterText(e.target.value)}
                className="w-full text-xs font-bold text-slate-800 bg-slate-50 border border-slate-300 rounded-xl p-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Format / En-Boy Oranı:</label>
              <div className="grid grid-cols-3 gap-1">
                {(['1:1', '9:16', '16:9'] as const).map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRatio(r)}
                    className={`py-1.5 rounded-lg font-bold text-xs border transition ${
                      ratio === r ? 'bg-amber-500 text-white border-amber-600 shadow-sm' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Kurumsal Renk Tonu:</label>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => setColorTone('gold')}
                  className={`py-1.5 rounded-lg font-bold text-xs border transition ${
                    colorTone === 'gold' ? 'bg-amber-600 text-white border-amber-700 shadow-sm' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Altın Sarısı (#fbbf24)
                </button>
                <button
                  type="button"
                  onClick={() => setColorTone('teal')}
                  className={`py-1.5 rounded-lg font-bold text-xs border transition ${
                    colorTone === 'teal' ? 'bg-cyan-800 text-white border-cyan-900 shadow-sm' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Derin Petrol (#0E3A4D)
                </button>
              </div>
            </div>
          </div>
        </div>

        <button
          disabled={isGenerating}
          onClick={handleGenerate}
          className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center space-x-2 transition"
        >
          <span>🚀</span>
          <span>
            {isGenerating ? 'Canvas Render İşleniyor...' : 'Afişi Çiz & Medya Merkezine Kaydet (Usta 4)'}
          </span>
        </button>
      </div>

      {/* Sağ Sütun: Canlı Canvas Çizim Alanı & Denetim Kartı */}
      <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
            <h3 className="text-sm font-extrabold text-slate-900">Canlı Canvas Vitrini (Gerçek Piksel)</h3>
            <span className="text-xs font-mono text-slate-400">{ratio} Formatı</span>
          </div>

          <div className="flex justify-center items-center bg-slate-900 p-3 rounded-2xl shadow-inner min-h-[300px] relative">
            {hasError && (
              <div className="absolute inset-0 bg-red-950/80 flex items-center justify-center text-red-200 text-xs font-bold font-mono error-blink">
                ⚠️ {hasError}
              </div>
            )}
            <canvas
              ref={canvasRef}
              width={ratio === '1:1' ? 440 : ratio === '9:16' ? 300 : 480}
              height={ratio === '1:1' ? 440 : ratio === '9:16' ? 520 : 270}
              className="max-h-[360px] rounded-xl shadow-lg border border-amber-500/30"
            ></canvas>
          </div>
        </div>

        {/* Gerçek Çıktı & Denetim Bilgisi */}
        {auditLog && lastCreatedItem ? (
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-emerald-700 font-bold flex items-center space-x-1">
                <span>✓</span>
                <span>Medya Merkezine Kaydedildi</span>
              </span>
              <span className="text-slate-500">Render: {auditLog.renderTimeMs}ms</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px] font-mono text-slate-600 bg-white p-2 rounded-lg border border-slate-100">
              <div><strong>Tür:</strong> {auditLog.mimeType}</div>
              <div><strong>Boyut:</strong> {lastCreatedItem.size}</div>
              <div><strong>Piksel:</strong> {auditLog.width}x{auditLog.height}</div>
            </div>

            <div className="flex items-center space-x-2 pt-1">
              <a
                href={lastCreatedItem.dataUrl}
                download={lastCreatedItem.name}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-lg text-center transition"
              >
                ⬇️ PNG Dosyasını İndir
              </a>
              {onAttachToCampaign && (
                <button
                  onClick={handleAttach}
                  className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg text-center transition"
                >
                  🎯 Aktif Reklama Aktar
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center text-xs text-slate-500 p-3 bg-slate-50 rounded-xl border border-slate-200">
            Afişi Çiz butonuna basıldığında Canvas üzerinde gerçek piksel çizimi yapılır, kayıpsız image/png olarak Medya Merkezine kaydedilir.
          </div>
        )}
      </div>
    </div>
  );
};
