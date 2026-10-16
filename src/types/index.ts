export type TabType = 
  | 'gorev' 
  | 'gorsel' 
  | 'video' 
  | 'radyo' 
  | 'medya' 
  | 'reklam' 
  | 'dj' 
  | 'domain'
  | 'ai' 
  | 'eyza';

export type RankType = 'Çırak' | 'Kalfa' | 'Usta Adayı' | 'Usta';

export interface ApprenticeCase {
  id: string;
  title: string;
  timestamp: string;
  category: string;
  score: number;
  details: string;
  verifiedByMaster: boolean;
}

export interface Apprentice {
  id: string;
  name: string;
  masterId: number;
  unit: string;
  rank: RankType;
  exp: number; // 0 to 5 (or higher)
  threshold: number; // default 5
  score: string;
  cases: ApprenticeCase[];
  ethicalNotes: string[];
}

export interface Master {
  id: number;
  title: string;
  role: string;
  birim: string;
  desc: string;
  badge: string;
  apprentices: Apprentice[];
}

export interface FederatedDomain {
  id: string;
  domain: string;
  status: 'ONLINE' | 'STANDBY' | 'SYNCING';
  ssl: boolean;
  hlsRelayPort: number;
  dnsPropagation: string;
  activeVisitors: number;
  lastPingMs: number;
  isOwned: boolean;
  roleTag?: string;
  alias?: string;
}

export interface TenantAccount {
  id: string;
  clientName: string;
  domain: string;
  apiKey: string;
  webhookUrl: string;
  status: 'ACTIVE' | 'PENDING' | 'REVOKED';
  adAccounts: string[];
  createdAt: string;
}

export interface MediaItem {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio' | 'doc';
  size: string;
  format: string;
  res: string;
  date: string;
  tags: string[];
  url?: string;
  dataUrl?: string;
  blob?: Blob;
  attachedToCampaign?: boolean;
}

export interface CampaignData {
  id: string;
  name: string;
  objective: string;
  region: string;
  dailyBudget: string;
  totalBudget: string;
  hook: string;
  desc: string;
  selectedChannels: string[];
  attachedMediaIds: string[];
  status: 'Taslak' | 'Mühürlendi & Yayında' | 'Dağıtıldı';
  sealHash?: string;
  dispatchedAt?: string;
}

export interface TaskItem {
  id: number;
  title: string;
  time: string;
  status: 'Devam Ediyor' | 'Tamamlandı' | 'Onaylandı';
  desc: string;
  masterId?: number;
  priority?: 'normal' | 'high' | 'urgent';
}

export interface MemoryLogItem {
  id: string;
  category: string;
  badge: string;
  text: string;
  date: string;
  note: string;
}

export interface CfelAuditLog {
  id: string;
  type: 'OK' | 'WARN' | 'ERR';
  text: string;
  time: string;
  hash: string;
  nonce?: string;
}

export interface EyzaAgentState {
  tenant_id: string;
  agent_id: string;
  ad: string;
  durum: 'ACTIVE' | 'QUARANTINE' | 'PROBATION';
  lisans_seviyesi: 'L0' | 'L1' | 'L2' | 'L3';
  iptal_edildi: boolean;
  guven_skoru: number;
  ceza_puani: number;
  tamamlanan_sinavlar: Array<{ sinav_kodu: string; puan: number }>;
}
