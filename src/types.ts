export type Role = 'user' | 'assistant' | 'system';

export type AppMode = 'chat' | 'image' | 'slides' | 'video' | 'code' | 'prompt' | 'file';

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl?: string;
  textSnippet?: string;
}

export interface GeneratedImage {
  id: string;
  prompt: string;
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3';
  style?: string;
  dataUrl: string;
  createdAt: number;
  revisedPrompt?: string;
}

export interface SlideData {
  title: string;
  subtitle?: string;
  bullets: string[];
  layout?: 'title' | 'bullet' | 'split' | 'highlight' | 'table';
  speakerNotes?: string;
  keyMetric?: string;
  tableData?: { headers: string[]; rows: string[][] };
}

export interface PresentationPackage {
  id: string;
  topic: string;
  language: string;
  style: 'modern' | 'corporate' | 'creative' | 'minimal';
  slides: SlideData[];
  createdAt: number;
}

export interface VideoScene {
  sceneNumber: number;
  durationSeconds: number;
  visualDescription: string;
  cameraMovement: string;
  lightingAndStyle: string;
  narrationVoiceover: string;
  subtitles: string;
  soundEffectsAndMusic: string;
  imagePrompt: string;
  videoPrompt: string;
}

export interface VideoProductionPackage {
  id: string;
  title: string;
  concept: string;
  targetPlatform: 'youtube' | 'reels' | 'cinema' | 'tutorial';
  aspectRatio: '16:9' | '9:16' | '1:1';
  totalDurationSeconds: number;
  style: string;
  scenes: VideoScene[];
  musicStyle: string;
  editingTips: string[];
  createdAt: number;
}

export interface FileExportItem {
  filename: string;
  format: 'pptx' | 'pdf' | 'docx' | 'xlsx' | 'csv' | 'txt' | 'md' | 'json';
  content?: string;
  data?: any;
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  attachments?: Attachment[];
  generatedImages?: GeneratedImage[];
  presentation?: PresentationPackage;
  videoPackage?: VideoProductionPackage;
  downloadableFiles?: FileExportItem[];
  isStreaming?: boolean;
  isError?: boolean;
  errorMessage?: string;
  modelUsed?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  pinned?: boolean;
  mode?: AppMode;
  systemPromptAddon?: string;
}

export interface UserSettings {
  theme: 'dark' | 'light' | 'system';
  model: string;
  temperature: number;
  personaTone: 'friendly_fast' | 'creative_warm' | 'expert_precise' | 'concise';
  preferredLanguage: string; // 'auto' | 'kk' | 'ru' | 'en' | 'tr' | 'zh' | etc.
  speechVoice: string;
  speechRate: number;
  autoSpeak: boolean;
  soundEffects: boolean;
  streamResponses: boolean;
}
