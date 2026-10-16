import React, { useState } from 'react';
import { Apprentice, Master } from '../types';

interface ApprenticeDetailModalProps {
  apprentice: Apprentice | null;
  master: Master | null;
  onClose: () => void;
  onAddCase: (apprenticeId: string, title: string, category: string, details: string) => void;
}

export const ApprenticeDetailModal: React.FC<ApprenticeDetailModalProps> = ({
  apprentice,
  master,
  onClose,
  onAddCase
}) => {
  const [newCaseTitle, setNewCaseTitle] = useState('');
  const [newCaseCategory, setNewCaseCategory] = useState('Esnaf Hassasiyeti');
  const [newCaseDetails, setNewCaseDetails] = useState('');
  const [activeTab, setActiveTab] = useState<'cases' | 'train' | 'ethics'>('cases');

  if (!apprentice || !master) return null;

  const handleTrainSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaseTitle.trim()) return;
    onAddCase(
      apprentice.id,
      newCaseTitle.trim(),
      newCaseCategory,
      newCaseDetails.trim() || 'Ahilik ocağı tezgâhında eğitildi.'
    );
    setNewCaseTitle('');
    setNewCaseDetails('');
    setActiveTab('cases');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col">
        {/* Başlık */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl">👨‍🎓</span>
              <h3 className="text-base font-black text-slate-900">
                {apprentice.name} — Ahilik Sicil Defteri
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Bağlı Olduğu Usta: <strong className="text-slate-800">{master.title} ({master.role})</strong> · Tezgâh: <strong className="text-amber-800">{master.birim}</strong>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition font-bold"
          >
            ✕
          </button>
        </div>

        {/* Rozet ve Metrikler */}
        <div className="grid grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Mevcut Rütbe</span>
            <span className={`font-black text-sm mt-0.5 inline-block ${
              apprentice.rank === 'Usta Adayı' ? 'text-amber-700' :
              apprentice.rank === 'Kalfa' ? 'text-sky-700' : 'text-slate-700'
            }`}>
              {apprentice.rank}
            </span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Deneyim / Eşik</span>
            <span className="font-mono font-black text-sm mt-0.5 inline-block text-slate-800">
              {apprentice.exp} / {apprentice.threshold} Vaka
            </span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Ahilik Skoru</span>
            <span className="font-mono font-black text-sm mt-0.5 inline-block text-emerald-700">
              {apprentice.score}
            </span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Kayıtlı Canlı Vaka</span>
            <span className="font-mono font-black text-sm mt-0.5 inline-block text-slate-800">
              {apprentice.cases.length} Adet
            </span>
          </div>
        </div>

        {/* Eşik Barı */}
        <div>
          <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
            <span>Terfi İlerlemesi (Threshold: {apprentice.threshold} Vaka)</span>
            <span>{apprentice.exp >= apprentice.threshold ? '✓ Terfi Tamamlandı (Usta Adayı)' : `${apprentice.threshold - apprentice.exp} Vaka Kaldı`}</span>
          </div>
          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                apprentice.rank === 'Usta Adayı' ? 'bg-amber-500' :
                apprentice.rank === 'Kalfa' ? 'bg-sky-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, (apprentice.exp / apprentice.threshold) * 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Sekmeler */}
        <div className="flex space-x-2 border-b border-slate-200 pb-1 text-xs">
          <button
            onClick={() => setActiveTab('cases')}
            className={`px-3 py-1.5 font-bold rounded-lg transition ${
              activeTab === 'cases' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            📚 Kayıtlı Canlı Vakalar ({apprentice.cases.length})
          </button>
          <button
            onClick={() => setActiveTab('train')}
            className={`px-3 py-1.5 font-bold rounded-lg transition ${
              activeTab === 'train' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            🔥 Sıfır KM Çırağı Eğit (Yeni Vaka)
          </button>
          <button
            onClick={() => setActiveTab('ethics')}
            className={`px-3 py-1.5 font-bold rounded-lg transition ${
              activeTab === 'ethics' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            ⚖️ Ahilik Etik Kuralları
          </button>
        </div>

        {/* Sekme İçerikleri */}
        <div className="flex-1 overflow-y-auto pr-1">
          {activeTab === 'cases' && (
            <div className="space-y-2 text-xs">
              {apprentice.cases.length === 0 ? (
                <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-xl">
                  Bu çırağa henüz iş emri veya vaka verilmedi. Tezgâhta işlem yaptıkça burada listelenecektir.
                </div>
              ) : (
                apprentice.cases.map(c => (
                  <div key={c.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-800">{c.title}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] text-slate-400 font-mono">{c.timestamp}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-emerald-100 text-emerald-800">
                          Puan: {c.score}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-600">{c.details}</p>
                    <div className="text-[10px] text-amber-800 font-mono pt-1">
                      Kategori: {c.category} · Usta Onaylı: ✓
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'train' && (
            <form onSubmit={handleTrainSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Vaka Başlığı *</label>
                <input
                  type="text"
                  required
                  value={newCaseTitle}
                  onChange={(e) => setNewCaseTitle(e.target.value)}
                  placeholder="Örn: Osmangazi Oto Ekspertiz 9:16 Video Kanca Metni Doğrulaması"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-800 font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Vaka Kategorisi</label>
                <select
                  value={newCaseCategory}
                  onChange={(e) => setNewCaseCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-700 font-bold"
                >
                  <option>Esnaf Hassasiyeti</option>
                  <option>Reklam Kancası & Ritim</option>
                  <option>Afiş Tipografi & Kontrast</option>
                  <option>Video 0-3s Kurgu Standardı</option>
                  <option>Radyo Spotu & Jingle Senkronu</option>
                  <option>Merkle CFEL Doğrulaması</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Vaka Detayı ve Öğrenilen Kural</label>
                <textarea
                  rows={3}
                  value={newCaseDetails}
                  onChange={(e) => setNewCaseDetails(e.target.value)}
                  placeholder="Bu çırağın tezgâhta neyi öğrendiğini, esnafın hakkını nasıl koruduğunu ve hangi hatadan kaçındığını yazın..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-800 font-medium"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-white font-extrabold rounded-xl shadow-md transition"
              >
                ✓ Vakayı Çırağın Hafızasına İşle & Terfi Ettir
              </button>
            </form>
          )}

          {activeTab === 'ethics' && (
            <div className="space-y-2 text-xs">
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                <span className="font-bold text-amber-900 block">1. Esnaf Hakkaniyet İlkesi</span>
                <p className="text-[11px] text-slate-700">
                  Her reklam bütçesi (%0 sapma) ile harcanmalıdır. Gereksiz veya aldatıcı gösterimler engellenir.
                </p>
              </div>
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                <span className="font-bold text-amber-900 block">2. Doğru Söz ve Şeffaflık</span>
                <p className="text-[11px] text-slate-700">
                  Afişlerde ve videolarda yanıltıcı clickbait yasaktır. Kanca başlığı doğrudan hizmet gerçeğine dayanmalıdır.
                </p>
              </div>
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                <span className="font-bold text-amber-900 block">3. Çift-Nüsha CFEL Mührü</span>
                <p className="text-[11px] text-slate-700">
                  Çırağın ürettiği her iş Usta onayından geçer ve Merkle köküne kriptografik HMAC imzasıyla işlenir.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Alt Kapatma */}
        <div className="pt-2 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
