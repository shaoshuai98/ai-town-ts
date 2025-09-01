import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GameState, Character, Conversation, GameUpdate } from '../types/game';
import { apiRequest } from '../lib/queryClient';
import { useWebSocket } from './useWebSocket';

export function useGameState() {
  const [localGameState, setLocalGameState] = useState<GameState | null>(null);
  const [recentMessages, setRecentMessages] = useState<Array<{
    speakerId: string;
    speakerName: string;
    listenerName: string;
    content: string;
    timestamp: string;
  }>>([]);
  
  const queryClient = useQueryClient();

  // Fetch initial game state
  const { data: gameState, isLoading: isGameStateLoading } = useQuery<GameState>({
    queryKey: ['/api/game-state'],
  });

  // Fetch characters
  const { data: characters = [], isLoading: isCharactersLoading } = useQuery<Character[]>({
    queryKey: ['/api/characters'],
  });

  // Fetch conversations
  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ['/api/conversations'],
  });

  // WebSocket handling
  const { isConnected, sendMessage } = useWebSocket({
    onMessage: (update: GameUpdate) => {
      switch (update.type) {
        case 'game_state':
          setLocalGameState(update.data);
          queryClient.invalidateQueries({ queryKey: ['/api/characters'] });
          break;

        case 'character_move':
          queryClient.setQueryData<Character[]>(['/api/characters'], (prev = []) => 
            prev.map(char => 
              char.id === update.data.characterId 
                ? { ...char, position: update.data.position }
                : char
            )
          );
          break;

        case 'conversation_update':
          setRecentMessages(prev => {
            const newMessage = {
              speakerId: update.data.message.speakerId,
              speakerName: update.data.participants[0], // This could be improved with proper mapping
              listenerName: update.data.participants[1],
              content: update.data.message.content,
              timestamp: update.data.message.timestamp,
            };
            return [...prev.slice(-9), newMessage]; // Keep last 10 messages
          });
          queryClient.invalidateQueries({ queryKey: ['/api/conversations'] });
          break;
      }
    },
  });

  // Mutations
  const startSimulationMutation = useMutation({
    mutationFn: () => apiRequest('PUT', '/api/game-state', { isRunning: true }),
    onSuccess: () => {
      sendMessage({ type: 'start_simulation' });
    },
  });

  const pauseSimulationMutation = useMutation({
    mutationFn: () => apiRequest('PUT', '/api/game-state', { isRunning: false }),
    onSuccess: () => {
      sendMessage({ type: 'pause_simulation' });
    },
  });

  const updateSimulationSpeedMutation = useMutation({
    mutationFn: (speed: number) => apiRequest('PUT', '/api/game-state', { simulationSpeed: speed }),
    onSuccess: (_, speed) => {
      sendMessage({ type: 'update_simulation_speed', data: { speed } });
    },
  });

  const createCharacterMutation = useMutation({
    mutationFn: (character: Omit<Character, 'id' | 'createdAt'>) => 
      apiRequest('POST', '/api/characters', character),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/characters'] });
    },
  });

  const updateCharacterMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Character> }) => 
      apiRequest('PUT', `/api/characters/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/characters'] });
    },
  });

  const deleteCharacterMutation = useMutation({
    mutationFn: (id: string) => apiRequest('DELETE', `/api/characters/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/characters'] });
    },
  });

  // Use local game state from WebSocket if available, otherwise fallback to API data
  const currentGameState = localGameState || gameState;

  return {
    gameState: currentGameState,
    characters,
    conversations,
    recentMessages,
    isLoading: isGameStateLoading || isCharactersLoading,
    isConnected,
    actions: {
      startSimulation: startSimulationMutation.mutate,
      pauseSimulation: pauseSimulationMutation.mutate,
      updateSimulationSpeed: updateSimulationSpeedMutation.mutate,
      createCharacter: createCharacterMutation.mutate,
      updateCharacter: updateCharacterMutation.mutate,
      deleteCharacter: deleteCharacterMutation.mutate,
    },
    mutations: {
      startSimulation: startSimulationMutation,
      pauseSimulation: pauseSimulationMutation,
      updateSimulationSpeed: updateSimulationSpeedMutation,
      createCharacter: createCharacterMutation,
      updateCharacter: updateCharacterMutation,
      deleteCharacter: deleteCharacterMutation,
    },
  };
}
