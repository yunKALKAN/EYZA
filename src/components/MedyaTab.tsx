import React, { useState, useRef } from 'react';
import { MediaItem } from '../types';
import { SovereignAudioEngine } from '../services/audioEngine';

interface MedyaTabProps {
  mediaItems: MediaItem[];
  audioEngine: SovereignAudioEngine;
  onAttachToCampaign: (item: MediaItem) => void;
  onUploadMedia: (item: MediaItem) => void;
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
}

export const MedyaTab: React.FC<MedyaTabProps> = ({
  mediaItems,
  audioEngine,
  onAttachToCampaign,
  onUploadMedia,
  onRecordWork
}) => {
  const [filter, setFilter] = useState<'all' | 'image' | 'video' | 'audio' | 'doc'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [search, setSearch] = useState('');
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileType = file.type.startsWith('image/')
      ? 'image'
      : file.type.startsWith('video/')
      ? 'video'
      : file.type.startsWith('audio/')
      ? 'audio'
      : 'doc';

    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const dataUrl = loadEvt.target?.result as string;
      const newItem: MediaItem = {
        id: `usr-${Date.now()}`,
        name: file.name,
        type: fileType,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        format: file.name.split('.').pop()?.toUpperCase() || fileType.toUpperCase(),
        res: fileType === 'image' ? '1080x1080 (1:1)' : fileType === 'audio' ? 'Stereo 48kHz' : '1080x1920 (9:16)',
        date: new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        tags: ['Kullanıcı Varlığı', fileType.toUpperCase(), '@mucizework'],
        dataUrl
      };
      onUploadMedia(newItem);
      onRecordWork(6, `Kullanıcı Varlığı Eklendi (${file.name})`, 'Medya Arşivi', `Yerel CDN kütüphanesine ${file.name} tescillendi.`);
    };

    if (fileType === 'image' || fileType === 'audio' || fileType === 'video') {
      reader.readAsDataURL(file);
    } else {
      const newItem: MediaItem = {
        id: `usr-${Date.now()}`,
        name: file.name,
        type: fileType,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        format: file.name.split('.').pop()?.toUpperCase() || fileType.toUpperCase(),
        res: 'Arşiv Paketi',
        date: new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        tags: ['Kullanıcı Yüklemesi', fileType]
      };
      onUploadMedia(newItem);
    }
  };

  const handlePlayAudio = (item: MediaItem) => {
    if (playingAudioId === item.id) {
      setPlayingAudioId(null);
      return;
    }
    setPlayingAudioId(item.id);
    audioEngine.playPadSound('jingle');
    setTimeout(() => {
      setPlayingAudioId(null);
    }, 2000);
  };

  const handleDownloadItem = (item: MediaItem) => {
    const a = document.createElement('a');
    if (item.dataUrl) {
      a.href = item.dataUrl;
    } else {
      const blob = new Blob([JSON.stringify(item, null, 2)], { type: 'application/json' });
      a.href = URL.createObjectURL(blob);
    }
    a.download = item.name;
    a.click();
  };

  const filteredItems = mediaItems
    .filter(item => filter === 'all' || item.type === filter)
    .filter(
      item =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
    );

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6 select-text">
      {/* Başlık ve Varlık Sayısı */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-black text-slate-900 flex items-center space-x-2">
            <span>📁</span>
            <span>Medya Merkezi — Renkli Varlık Galerisi ve Arşiv Kartları</span>
          </h2>
          <p className="text-xs text-slate-500">
            Afişler, dikey videolar, radyo jingle'ları ve kampanya paketleri için yaşayan yerel CDN (Usta 6 İcrası)
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-white font-extrabold text-xs rounded-xl shadow-sm transition flex items-center space-x-1.5"
          >
            <span>+</span>
            <span>Yeni Medya Yükle</span>
          </button>

          {/* Görünüm Modu Değiştirici */}
          <div className="bg-slate-100 p-1 rounded-xl flex space-x-1 border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center space-x-1 ${
                viewMode === 'grid' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>🖼️</span>
              <span>Galeri Kartları</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center space-x-1 ${
                viewMode === 'table' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>📋</span>
              <span>Liste Tablosu</span>
            </button>
          </div>

          <span className="text-xs font-mono font-bold px-3 py-1.5 bg-amber-50 text-amber-900 rounded-xl border border-amber-200">
            Toplam: {mediaItems.length} Varlık
          </span>
        </div>
      </div>

      {/* Filtre ve Arama */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex space-x-1.5">
          {[
            { id: 'all', label: 'Tümü', icon: '🗂️' },
            { id: 'image', label: 'Görseller (Afiş)', icon: '🖼️' },
            { id: 'video', label: 'Videolar (9:16)', icon: '🎬' },
            { id: 'audio', label: 'Ses & Jingle', icon: '🎵' },
            { id: 'doc', label: 'Paket & Rapor', icon: '📦' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as any)}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center space-x-1 ${
                filter === f.id
                  ? 'bg-slate-900 text-amber-400 shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <span>{f.icon}</span>
              <span>{f.label}</span>
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="İsim, format veya etiket ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-1.5 text-xs w-72 focus:ring-2 focus:ring-amber-500 focus:outline-none"
        />
      </div>

      {/* ====================================================================== */}
      {/* 1. RENKLİ GALERİ KARTLARI (GRID GÖRÜNÜMÜ) */}
      {/* ====================================================================== */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredItems.map(item => {
            const isImage = item.type === 'image';
            const isVideo = item.type === 'video';
            const isAudio = item.type === 'audio';

            // Kart Renk Temaları
            const headerGradient = isImage
              ? 'from-amber-500 to-amber-600 text-white'
              : isVideo
              ? 'from-indigo-600 to-purple-600 text-white'
              : isAudio
              ? 'from-emerald-600 to-teal-600 text-white'
              : 'from-sky-600 to-blue-700 text-white';

            const typeBadgeBg = isImage
              ? 'bg-amber-100 text-amber-900 border-amber-300'
              : isVideo
              ? 'bg-purple-100 text-purple-900 border-purple-300'
              : isAudio
              ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
              : 'bg-sky-100 text-sky-900 border-sky-300';

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group hover:border-amber-400"
              >
                {/* Kart Üst Başlık Şeridi */}
                <div className={`p-3 bg-gradient-to-r ${headerGradient} flex items-center justify-between text-xs`}>
                  <div className="flex items-center space-x-1.5 font-black truncate">
                    <span>{isImage ? '🖼️' : isVideo ? '🎬' : isAudio ? '🎵' : '📦'}</span>
                    <span className="truncate">{item.format}</span>
                  </div>
                  <span className="font-mono text-[10px] bg-black/30 backdrop-blur px-2 py-0.5 rounded-full font-bold">
                    {item.size}
                  </span>
                </div>

                {/* Kart Medya Önizleme Sahnesi */}
                <div className="p-3 bg-slate-50 flex flex-col items-center justify-center min-h-[140px] relative overflow-hidden">
                  {isImage && item.dataUrl ? (
                    <img
                      src={item.dataUrl}
                      alt={item.name}
                      className="w-full h-32 object-contain rounded-xl shadow-sm border border-slate-200 bg-white cursor-pointer"
                      onClick={() => setPreviewItem(item)}
                    />
                  ) : isImage ? (
                    <div
                      onClick={() => setPreviewItem(item)}
                      className="w-full h-32 rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 border border-amber-300 flex flex-col items-center justify-center p-3 text-center cursor-pointer"
                    >
                      <span className="text-3xl mb-1">🎨</span>
                      <span className="text-xs font-black text-amber-950">HTML5 Canvas Afiş</span>
                      <span className="text-[10px] font-mono text-amber-800">{item.res}</span>
                    </div>
                  ) : isVideo && item.dataUrl ? (
                    <div className="relative w-full h-32 rounded-xl overflow-hidden shadow-sm border border-indigo-200 bg-black flex items-center justify-center">
                      <video
                        src={item.dataUrl}
                        controls
                        muted
                        playsInline
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : isVideo ? (
                    <div
                      onClick={() => setPreviewItem(item)}
                      className="w-full h-32 rounded-xl bg-gradient-to-br from-indigo-900 to-purple-950 border border-indigo-700 flex flex-col items-center justify-center p-3 text-center cursor-pointer text-white"
                    >
                      <span className="text-3xl mb-1">🎬</span>
                      <span className="text-xs font-black text-indigo-200">15sn Dikey Render</span>
                      <span className="text-[10px] font-mono text-indigo-300">1080x1920 (9:16)</span>
                    </div>
                  ) : isAudio ? (
                    <div className="w-full h-32 rounded-xl bg-gradient-to-br from-emerald-900 to-teal-950 border border-emerald-700 flex flex-col items-center justify-center p-3 text-white">
                      <button
                        onClick={() => handlePlayAudio(item)}
                        className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-base shadow-lg transition active:scale-95 ${
                          playingAudioId === item.id ? 'bg-amber-400 text-slate-950 animate-pulse' : 'bg-emerald-500 text-white hover:bg-emerald-400'
                        }`}
                      >
                        {playingAudioId === item.id ? '⏸' : '▶'}
                      </button>
                      <span className="text-[10px] font-mono mt-2 text-emerald-300">
                        {playingAudioId === item.id ? 'CANLI SES ÇALIYOR' : '48kHz / -14LUFS Master'}
                      </span>
                    </div>
                  ) : (
                    <div
                      onClick={() => setPreviewItem(item)}
                      className="w-full h-32 rounded-xl bg-gradient-to-br from-sky-50 to-blue-100 border border-sky-300 flex flex-col items-center justify-center p-3 text-center cursor-pointer"
                    >
                      <span className="text-3xl mb-1">📦</span>
                      <span className="text-xs font-black text-sky-950">{item.name}</span>
                      <span className="text-[10px] font-mono text-sky-800">Mühürlü Paket</span>
                    </div>
                  )}
                </div>

                {/* Kart Bilgileri */}
                <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-extrabold text-xs text-slate-900 line-clamp-1 group-hover:text-amber-800 transition" title={item.name}>
                      {item.name}
                    </h3>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                      <span className="font-mono">{item.res}</span>
                      <span>{item.date}</span>
                    </div>
                  </div>

                  {/* Etiketler */}
                  <div className="flex flex-wrap gap-1">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${typeBadgeBg}`}>
                      {item.type.toUpperCase()}
                    </span>
                    {item.tags.slice(0, 2).map((tg, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded-full text-[9px] bg-slate-100 text-slate-600 font-medium">
                        {tg}
                      </span>
                    ))}
                  </div>

                  {/* Aksiyon Butonları */}
                  <div className="pt-2 border-t border-slate-100 flex items-center space-x-1.5">
                    <button
                      onClick={() => onAttachToCampaign(item)}
                      className="flex-1 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-[10px] rounded-lg transition shadow-sm text-center"
                    >
                      🎯 Reklama Ekle
                    </button>
                    <button
                      onClick={() => handleDownloadItem(item)}
                      className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition"
                      title="İndir"
                    >
                      ⬇️
                    </button>
                    <button
                      onClick={() => setPreviewItem(item)}
                      className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition"
                      title="İncele"
                    >
                      🔍
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ====================================================================== */}
      {/* 2. LİSTE TABLOSU GÖRÜNÜMÜ */}
      {/* ====================================================================== */}
      {viewMode === 'table' && (
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-mono border-b border-slate-200">
              <tr>
                <th className="p-3">Tür & Önizleme</th>
                <th className="p-3">Dosya Adı</th>
                <th className="p-3">Format</th>
                <th className="p-3">Çözünürlük</th>
                <th className="p-3">Boyut</th>
                <th className="p-3">Tarih</th>
                <th className="p-3 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map(item => (
                <tr key={item.id} className="hover:bg-slate-50 transition">
                  <td className="p-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-base">
                        {item.type === 'image' ? '🖼️' : item.type === 'video' ? '🎬' : item.type === 'audio' ? '🎵' : '📦'}
                      </span>
                      <span className="font-bold text-[11px] uppercase">{item.type}</span>
                    </div>
                  </td>
                  <td className="p-3 font-semibold text-slate-800">{item.name}</td>
                  <td className="p-3 font-mono text-slate-600">{item.format}</td>
                  <td className="p-3 font-mono text-slate-600">{item.res}</td>
                  <td className="p-3 font-mono text-slate-500">{item.size}</td>
                  <td className="p-3 text-slate-400 text-[11px]">{item.date}</td>
                  <td className="p-3 text-right space-x-1.5">
                    {item.type === 'audio' && (
                      <button
                        onClick={() => handlePlayAudio(item)}
                        className="px-2 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-900 rounded font-bold text-[10px]"
                      >
                        {playingAudioId === item.id ? '⏸ Durdur' : '▶ Dinle'}
                      </button>
                    )}
                    <button
                      onClick={() => onAttachToCampaign(item)}
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded font-bold text-[10px]"
                    >
                      🎯 Reklama Ekle
                    </button>
                    <button
                      onClick={() => handleDownloadItem(item)}
                      className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-bold text-[10px]"
                    >
                      ⬇️ İndir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* DETAY VE ÖNİZLEME MODALI */}
      {previewItem && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <span className="text-xl">
                  {previewItem.type === 'image' ? '🖼️' : previewItem.type === 'video' ? '🎬' : '🎵'}
                </span>
                <h3 className="font-black text-sm text-slate-900">{previewItem.name}</h3>
              </div>
              <button
                onClick={() => setPreviewItem(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            {/* Medya Görüntüleyici */}
            <div className="bg-slate-900 rounded-xl p-3 flex items-center justify-center min-h-[220px]">
              {previewItem.dataUrl && previewItem.type === 'image' ? (
                <img src={previewItem.dataUrl} alt={previewItem.name} className="max-h-72 object-contain rounded-lg" />
              ) : previewItem.dataUrl && previewItem.type === 'video' ? (
                <video src={previewItem.dataUrl} controls autoPlay loop playsInline className="max-h-72 object-contain rounded-lg" />
              ) : (
                <div className="text-center text-white space-y-2">
                  <span className="text-4xl block">✨</span>
                  <p className="text-xs font-mono text-amber-400">{previewItem.res}</p>
                  <p className="text-xs text-slate-400">Önizleme Aktif</p>
                </div>
              )}
            </div>

            {/* Ayrıntılar */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div><strong className="text-slate-500">Boyut:</strong> {previewItem.size}</div>
              <div><strong className="text-slate-500">Format:</strong> {previewItem.format}</div>
              <div><strong className="text-slate-500">Çözünürlük:</strong> {previewItem.res}</div>
              <div><strong className="text-slate-500">Tarih:</strong> {previewItem.date}</div>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => {
                  onAttachToCampaign(previewItem);
                  setPreviewItem(null);
                }}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs rounded-xl shadow-sm transition text-center"
              >
                🎯 Aktif Kampanyaya İliştir
              </button>
              <button
                onClick={() => handleDownloadItem(previewItem)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition"
              >
                ⬇️ İndir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
