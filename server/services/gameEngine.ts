import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { Character, GameState } from '@shared/schema';
import { storage } from '../storage';
import { aiService } from './aiService';

export interface GameUpdate {
  type: 'character_move' | 'character_chat' | 'game_state' | 'conversation_update';
  data: any;
  timestamp: string;
}

export class GameEngine {
  private wss: WebSocketServer | null = null;
  private gameLoop: NodeJS.Timeout | null = null;
  private gameState: GameState | null = null;
  private lastUpdate: number = Date.now();

  async initialize(server: Server): Promise<void> {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    this.gameState = await storage.getGameState();

    this.wss.on('connection', (ws: WebSocket) => {
      console.log('Client connected to game engine');
      
      // Send current game state to new client
      this.sendToClient(ws, {
        type: 'game_state',
        data: this.gameState,
        timestamp: new Date().toISOString(),
      });

      ws.on('message', async (message) => {
        try {
          const data = JSON.parse(message.toString());
          await this.handleClientMessage(ws, data);
        } catch (error) {
          console.error('Error handling client message:', error);
        }
      });

      ws.on('close', () => {
        console.log('Client disconnected from game engine');
      });
    });

    // Start game loop
    this.startGameLoop();
  }

  private async startGameLoop(): Promise<void> {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
    }

    this.gameLoop = setInterval(async () => {
      try {
        await this.updateGameState();
      } catch (error) {
        console.error('Error in game loop:', error);
      }
    }, 1000); // Update every second
  }

  private async updateGameState(): Promise<void> {
    const currentState = await storage.getGameState();
    if (!currentState.isRunning) return;

    const now = Date.now();
    const deltaTime = (now - this.lastUpdate) / 1000; // Convert to seconds
    this.lastUpdate = now;

    const characters = await storage.getAllCharacters();
    
    // Update each character
    for (const character of characters) {
      await this.updateCharacter(character, deltaTime, characters);
    }

    // Broadcast updates
    this.broadcastGameState();
  }

  private async updateCharacter(character: Character, deltaTime: number, allCharacters: Character[]): Promise<void> {
    const gameState = await storage.getGameState();
    const speedMultiplier = (gameState.simulationSpeed || 1) * (gameState.config?.movementSpeed || 5) * deltaTime;

    // Get nearby characters (within 100 units)
    const nearbyCharacters = allCharacters.filter(c => 
      c.id !== character.id && 
      this.getDistance(character.position, c.position) < 100
    );

    // Get recent memories
    const recentMemories = await storage.getRecentMemories(character.id, 5);

    // AI Decision making (with delay based on config)
    if (Math.random() < 0.1) { // 10% chance per update to make a decision
      const decision = await aiService.generateCharacterDecision(character, {
        nearbyCharacters,
        recentMemories,
        currentTime: new Date().toISOString(),
      });

      await this.executeCharacterDecision(character, decision, nearbyCharacters);
    }

    // Handle movement if character has a target
    if (character.currentTarget && character.status === 'walking') {
      const distance = this.getDistance(character.position, character.currentTarget);
      
      if (distance < 10) {
        // Reached destination
        await storage.updateCharacter(character.id, {
          status: 'idle',
          currentTarget: null,
        });
      } else {
        // Move towards target
        const direction = {
          x: (character.currentTarget.x - character.position.x) / distance,
          y: (character.currentTarget.y - character.position.y) / distance,
        };

        const newPosition = {
          x: character.position.x + direction.x * speedMultiplier,
          y: character.position.y + direction.y * speedMultiplier,
        };

        await storage.updateCharacter(character.id, { position: newPosition });
        
        this.broadcast({
          type: 'character_move',
          data: { characterId: character.id, position: newPosition },
          timestamp: new Date().toISOString(),
        });
      }
    }
  }

  private async executeCharacterDecision(
    character: Character, 
    decision: any, 
    nearbyCharacters: Character[]
  ): Promise<void> {
    switch (decision.action) {
      case 'move':
        if (decision.target && typeof decision.target === 'object') {
          await storage.updateCharacter(character.id, {
            status: 'walking',
            currentTarget: decision.target,
          });
        }
        break;

      case 'chat':
        const targetCharacter = nearbyCharacters.find(c => c.id === decision.target);
        if (targetCharacter && decision.message) {
          await this.initiateConversation(character, targetCharacter, decision.message);
        }
        break;

      case 'think':
        await storage.updateCharacter(character.id, { status: 'thinking' });
        // Create a memory about thinking
        await storage.createMemory({
          characterId: character.id,
          content: `${character.name} took some time to think and reflect.`,
          type: 'action',
          importance: 3,
          relatedCharacters: [],
        });
        break;

      case 'idle':
      default:
        await storage.updateCharacter(character.id, { status: 'idle' });
        break;
    }
  }

  private async initiateConversation(speaker: Character, listener: Character, message: string): Promise<void> {
    // Find existing conversation or create new one
    const existingConversations = await storage.getConversationsByCharacter(speaker.id);
    let conversation = existingConversations.find(conv => 
      conv.participants.includes(listener.id) && conv.isActive
    );

    if (!conversation) {
      conversation = await storage.createConversation({
        participants: [speaker.id, listener.id],
        messages: [],
        isActive: true,
      });
    }

    // Add speaker's message
    const newMessage = {
      speakerId: speaker.id,
      content: message,
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...(conversation.messages || []), newMessage];
    await storage.updateConversation(conversation.id, { messages: updatedMessages });

    // Update character statuses
    await storage.updateCharacter(speaker.id, { status: 'chatting' });
    await storage.updateCharacter(listener.id, { status: 'chatting' });

    // Create memories for both characters
    await storage.createMemory({
      characterId: speaker.id,
      content: `${speaker.name} said to ${listener.name}: "${message}"`,
      type: 'conversation',
      importance: await aiService.generateMemoryImportance(message, speaker),
      relatedCharacters: [listener.id],
    });

    await storage.createMemory({
      characterId: listener.id,
      content: `${speaker.name} said: "${message}"`,
      type: 'conversation',
      importance: await aiService.generateMemoryImportance(message, listener),
      relatedCharacters: [speaker.id],
    });

    // Broadcast conversation update
    this.broadcast({
      type: 'conversation_update',
      data: {
        conversationId: conversation.id,
        message: newMessage,
        participants: [speaker.name, listener.name],
      },
      timestamp: new Date().toISOString(),
    });

    // Generate AI response from listener (with delay)
    setTimeout(async () => {
      const recentMemories = await storage.getRecentMemories(listener.id, 5);
      const response = await aiService.generateDialogue({
        speaker: listener,
        listener: speaker,
        recentMemories,
        currentSituation: `${speaker.name} just said: "${message}"`,
        conversationHistory: updatedMessages,
      });

      const responseMessage = {
        speakerId: listener.id,
        content: response,
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...updatedMessages, responseMessage];
      await storage.updateConversation(conversation!.id, { messages: finalMessages });

      // Create memory for response
      await storage.createMemory({
        characterId: listener.id,
        content: `${listener.name} replied to ${speaker.name}: "${response}"`,
        type: 'conversation',
        importance: await aiService.generateMemoryImportance(response, listener),
        relatedCharacters: [speaker.id],
      });

      this.broadcast({
        type: 'conversation_update',
        data: {
          conversationId: conversation!.id,
          message: responseMessage,
          participants: [speaker.name, listener.name],
        },
        timestamp: new Date().toISOString(),
      });
    }, 2000); // 2 second delay for AI response
  }

  private getDistance(pos1: { x: number; y: number }, pos2: { x: number; y: number }): number {
    return Math.sqrt(Math.pow(pos2.x - pos1.x, 2) + Math.pow(pos2.y - pos1.y, 2));
  }

  private async handleClientMessage(ws: WebSocket, message: any): Promise<void> {
    switch (message.type) {
      case 'start_simulation':
        await storage.updateGameState({ isRunning: true });
        this.broadcastGameState();
        break;

      case 'pause_simulation':
        await storage.updateGameState({ isRunning: false });
        this.broadcastGameState();
        break;

      case 'update_simulation_speed':
        await storage.updateGameState({ simulationSpeed: message.data.speed });
        this.broadcastGameState();
        break;

      case 'create_character':
        const newCharacter = await storage.createCharacter(message.data);
        this.broadcast({
          type: 'game_state',
          data: { characters: [newCharacter] },
          timestamp: new Date().toISOString(),
        });
        break;
    }
  }

  private broadcast(update: GameUpdate): void {
    if (!this.wss) return;

    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(update));
      }
    });
  }

  private sendToClient(ws: WebSocket, update: GameUpdate): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(update));
    }
  }

  private async broadcastGameState(): Promise<void> {
    const gameState = await storage.getGameState();
    const characters = await storage.getAllCharacters();
    
    this.broadcast({
      type: 'game_state',
      data: { ...gameState, characters },
      timestamp: new Date().toISOString(),
    });
  }

  async stop(): Promise<void> {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
    
    if (this.wss) {
      this.wss.close();
      this.wss = null;
    }
  }
}

export const gameEngine = new GameEngine();
