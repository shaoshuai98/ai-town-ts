import { type Character, type InsertCharacter, type Conversation, type InsertConversation, type Memory, type InsertMemory, type GameState, type UpdateGameState } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Character operations
  getCharacter(id: string): Promise<Character | undefined>;
  getAllCharacters(): Promise<Character[]>;
  createCharacter(character: InsertCharacter): Promise<Character>;
  updateCharacter(id: string, updates: Partial<Character>): Promise<Character | undefined>;
  deleteCharacter(id: string): Promise<boolean>;

  // Conversation operations
  getConversation(id: string): Promise<Conversation | undefined>;
  getActiveConversations(): Promise<Conversation[]>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  updateConversation(id: string, updates: Partial<Conversation>): Promise<Conversation | undefined>;
  getConversationsByCharacter(characterId: string): Promise<Conversation[]>;

  // Memory operations
  getMemoriesByCharacter(characterId: string): Promise<Memory[]>;
  createMemory(memory: InsertMemory): Promise<Memory>;
  getRecentMemories(characterId: string, limit: number): Promise<Memory[]>;
  getMemoriesByImportance(characterId: string, minImportance: number): Promise<Memory[]>;

  // Game state operations
  getGameState(): Promise<GameState>;
  updateGameState(updates: UpdateGameState): Promise<GameState>;
}

export class MemStorage implements IStorage {
  private characters: Map<string, Character>;
  private conversations: Map<string, Conversation>;
  private memories: Map<string, Memory>;
  private gameStateData: GameState;

  constructor() {
    this.characters = new Map();
    this.conversations = new Map();
    this.memories = new Map();
    this.gameStateData = {
      id: "singleton",
      isRunning: false,
      simulationSpeed: 1.0,
      lastUpdate: new Date(),
      config: {
        movementSpeed: 5,
        interactionFreq: 8,
        collisionEnabled: true,
        memoryCapacity: 100,
        aiDelay: 1200,
      },
    };
  }

  // Character operations
  async getCharacter(id: string): Promise<Character | undefined> {
    return this.characters.get(id);
  }

  async getAllCharacters(): Promise<Character[]> {
    return Array.from(this.characters.values());
  }

  async createCharacter(insertCharacter: InsertCharacter): Promise<Character> {
    const id = randomUUID();
    const character: Character = {
      id,
      name: insertCharacter.name,
      personality: insertCharacter.personality,
      backstory: insertCharacter.backstory || null,
      interests: Array.isArray(insertCharacter.interests) ? insertCharacter.interests : null,
      position: insertCharacter.position,
      status: insertCharacter.status || 'idle',
      currentTarget: insertCharacter.currentTarget && typeof insertCharacter.currentTarget === 'object' && 'x' in insertCharacter.currentTarget && 'y' in insertCharacter.currentTarget ? insertCharacter.currentTarget : null,
      createdAt: new Date(),
    };
    this.characters.set(id, character);
    return character;
  }

  async updateCharacter(id: string, updates: Partial<Character>): Promise<Character | undefined> {
    const character = this.characters.get(id);
    if (!character) return undefined;
    
    const updated = { ...character, ...updates };
    this.characters.set(id, updated);
    return updated;
  }

  async deleteCharacter(id: string): Promise<boolean> {
    return this.characters.delete(id);
  }

  // Conversation operations
  async getConversation(id: string): Promise<Conversation | undefined> {
    return this.conversations.get(id);
  }

  async getActiveConversations(): Promise<Conversation[]> {
    return Array.from(this.conversations.values()).filter(conv => conv.isActive);
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const conversation: Conversation = {
      id,
      participants: Array.isArray(insertConversation.participants) ? insertConversation.participants : [],
      messages: Array.isArray(insertConversation.messages) ? insertConversation.messages : null,
      isActive: insertConversation.isActive !== undefined ? insertConversation.isActive : true,
      createdAt: new Date(),
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async updateConversation(id: string, updates: Partial<Conversation>): Promise<Conversation | undefined> {
    const conversation = this.conversations.get(id);
    if (!conversation) return undefined;
    
    const updated = { ...conversation, ...updates };
    this.conversations.set(id, updated);
    return updated;
  }

  async getConversationsByCharacter(characterId: string): Promise<Conversation[]> {
    return Array.from(this.conversations.values()).filter(
      conv => conv.participants.includes(characterId)
    );
  }

  // Memory operations
  async getMemoriesByCharacter(characterId: string): Promise<Memory[]> {
    return Array.from(this.memories.values()).filter(
      memory => memory.characterId === characterId
    );
  }

  async createMemory(insertMemory: InsertMemory): Promise<Memory> {
    const id = randomUUID();
    const memory: Memory = {
      id,
      characterId: insertMemory.characterId,
      content: insertMemory.content,
      importance: insertMemory.importance || 5,
      type: insertMemory.type,
      relatedCharacters: Array.isArray(insertMemory.relatedCharacters) ? insertMemory.relatedCharacters : null,
      timestamp: new Date(),
    };
    this.memories.set(id, memory);
    return memory;
  }

  async getRecentMemories(characterId: string, limit: number): Promise<Memory[]> {
    const characterMemories = await this.getMemoriesByCharacter(characterId);
    return characterMemories
      .sort((a, b) => new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime())
      .slice(0, limit);
  }

  async getMemoriesByImportance(characterId: string, minImportance: number): Promise<Memory[]> {
    const characterMemories = await this.getMemoriesByCharacter(characterId);
    return characterMemories.filter(memory => memory.importance >= minImportance);
  }

  // Game state operations
  async getGameState(): Promise<GameState> {
    return this.gameStateData;
  }

  async updateGameState(updates: UpdateGameState): Promise<GameState> {
    this.gameStateData = {
      ...this.gameStateData,
      ...updates,
      lastUpdate: new Date(),
    };
    return this.gameStateData;
  }
}

export const storage = new MemStorage();
