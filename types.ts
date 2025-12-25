
export type IdeaType = 'besedilo' | 'slika' | 'glas' | 'produkt';

export interface IdeaVersion {
  content: string;
  timestamp: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface MarketStep {
  title: string;
  description: string;
}

export interface Idea {
  id: string;
  type: IdeaType;
  rawContent: string; 
  analysis?: IdeaAnalysis;
  businessData?: BusinessIdea;
  sourceIdeaIds?: string[]; // ID-ji idej, iz katerih je nastal produkt
  timestamp: number;
  versions?: IdeaVersion[]; // Zgodovina prejšnjih vsebin
  isProductBasis?: boolean; // Ali je ideja označena kot osnova za produkt
  imageUrl?: string; // URL ali base64 generirane slike
  blueprint?: string; // Tehnični načrt ali "blueprint" v markdown formatu
}

export interface BusinessIdea {
  productName: string;
  valueProposition: string;
  targetMarket: string;
  roadmap: string[];
}

export interface IdeaAnalysis {
  summary: string;
  tags: string[];
  sentiment: string;
  themes: string[];
  expandedThoughts?: string[];
  marketPath?: MarketStep[]; // Koraki od ideje do trga za vsako misel
}

export interface Connection {
  source: string;
  target: string;
  strength: number;
  reason: string;
}

export interface IdeaEcosystem {
  ideas: Idea[];
  connections: Connection[];
  lastSyncedAt?: number;
  syncId?: string;
}

export interface AIResponse {
  analysis: IdeaAnalysis;
  newConnections: Connection[];
}

export interface SyncResponse {
  success: boolean;
  ecosystem?: IdeaEcosystem;
  error?: string;
}
