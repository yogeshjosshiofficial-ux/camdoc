export interface Scan {
  id: number;
  name: string;
  image_data: string;
  ocr_text: string | null;
  created_at: string;
}

export type AppState = 'history' | 'camera' | 'editor' | 'viewer';
