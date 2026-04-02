export interface Shloka {
  chapter: number;
  chapter_name: string;
  shloka_number: number;
  sanskrit: string;
  translation: string;
  meaning: string;
  guidance?: string;
  modern_example?: string;
  tags: string[];
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  shlokas?: Shloka[];
}

export interface Conversation {
  id: string;
  userId: string;
  timestamp: Date;
  messages: Message[];
}
