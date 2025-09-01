export interface Position {
  x: number;
  y: number;
}

export interface Character {
  id: string;
  name: string;
  personality: string;
  backstory?: string;
  interests: string[];
  position: Position;
  status: 'idle' | 'walking' | 'chatting' | 'thinking';
  currentTarget?: Position | null;
  createdAt: Date;
}

export interface GameState {
  id: string;
  isRunning: boolean;
  simulationSpeed: number;
  lastUpdate: Date;
  config: {
    movementSpeed: number;
    interactionFreq: number;
    collisionEnabled: boolean;
    memoryCapacity: number;
    aiDelay: number;
  };
  characters?: Character[];
}

export interface ChatMessage {
  speakerId: string;
  content: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  participants: string[];
  messages: ChatMessage[];
  isActive: boolean;
  createdAt: Date;
}

export interface Memory {
  id: string;
  characterId: string;
  content: string;
  importance: number;
  type: 'conversation' | 'observation' | 'action';
  relatedCharacters: string[];
  timestamp: Date;
}

export interface GameUpdate {
  type: 'character_move' | 'character_chat' | 'game_state' | 'conversation_update';
  data: any;
  timestamp: string;
}
