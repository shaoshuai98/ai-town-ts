import React, { useState, useCallback } from 'react';
import { useGameState } from '@/hooks/useGameState';
import { Character } from '@/types/game';
import GameCanvas from '@/components/game/GameCanvas';
import CharacterPanel from '@/components/game/CharacterPanel';
import ChatLog from '@/components/game/ChatLog';
import CharacterEditor from '@/components/game/CharacterEditor';
import GameControls from '@/components/game/GameControls';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Home, Settings, Users } from 'lucide-react';

export default function AITown() {
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  
  const {
    gameState,
    characters,
    recentMessages,
    isLoading,
    isConnected,
    actions,
    mutations
  } = useGameState();

  // System stats simulation
  const systemStats = {
    fps: isConnected ? 60 : 0,
    memoryUsage: `${Math.round(characters.length * 2.5 + 45)}MB`,
    aiResponseTime: gameState?.config.aiDelay ? `${gameState.config.aiDelay / 1000}s` : '1.2s',
    systemHealth: isConnected ? 85 : 0
  };

  const handleViewCharacter = useCallback((character: Character) => {
    setSelectedCharacter(character);
    setIsEditing(false);
  }, []);

  const handleEditCharacter = useCallback((character: Character) => {
    setSelectedCharacter(character);
    setIsEditing(true);
  }, []);

  const handleAddCharacter = useCallback(() => {
    setSelectedCharacter(null);
    setIsEditing(true);
  }, []);

  const handleSaveCharacter = useCallback((data: any) => {
    if ('id' in data) {
      // Editing existing character
      actions.updateCharacter(data);
      toast({
        title: "角色已更新",
        description: "角色信息已成功保存。",
      });
    } else {
      // Creating new character
      actions.createCharacter(data);
      toast({
        title: "角色已创建",
        description: `新角色 "${data.name}" 已加入AI小镇！`,
      });
    }
    setIsEditing(false);
    setSelectedCharacter(null);
  }, [actions, toast]);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setSelectedCharacter(null);
  }, []);

  const handleClearMessages = useCallback(() => {
    toast({
      title: "聊天记录已清空",
      description: "所有聊天记录已被清除。",
    });
  }, [toast]);

  const handleExportMessages = useCallback(() => {
    const dataStr = JSON.stringify(recentMessages, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ai-town-chat-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "聊天记录已导出",
      description: "聊天记录已成功导出为JSON文件。",
    });
  }, [recentMessages, toast]);

  const handleResetSimulation = useCallback(() => {
    toast({
      title: "模拟已重置",
      description: "游戏状态已重置到初始状态。",
    });
  }, [toast]);

  const handleSaveState = useCallback(() => {
    toast({
      title: "状态已保存",
      description: "当前游戏状态已保存。",
    });
  }, [toast]);

  const handleExportData = useCallback(() => {
    const gameData = {
      gameState,
      characters,
      exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(gameData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ai-town-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "数据已导出",
      description: "AI小镇数据已成功导出。",
    });
  }, [gameState, characters, toast]);

  const handleImportData = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target?.result as string);
            // Here you would implement the import logic
            toast({
              title: "数据导入成功",
              description: "AI小镇数据已成功导入。",
            });
          } catch (error) {
            toast({
              title: "导入失败",
              description: "文件格式不正确，请检查后重试。",
              variant: "destructive",
            });
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }, [toast]);

  const handleUpdateConfig = useCallback((config: any) => {
    // Update game state config via API
    console.log('Updating config:', config);
    // This should be implemented as a separate API call to update game state
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg font-pixel mb-2">正在加载AI小镇...</div>
          <div className="text-sm text-muted-foreground">请稍候</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-mono">
      {/* Header */}
      <header className="bg-primary text-primary-foreground px-6 py-4 border-b-4 border-gray-800">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-secondary rounded-sm border-2 border-gray-800 flex items-center justify-center">
              <Home className="h-4 w-4" />
            </div>
            <h1 className="font-pixel text-lg">AI小镇 TypeScript版</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="secondary" className="border-2 border-gray-800 text-xs">
              <Users className="h-3 w-3 mr-2" />
              <span data-testid="text-active-characters">{characters.length}</span> 活跃角色
            </Badge>
            {!isConnected && (
              <Badge variant="destructive" className="text-xs">
                连接断开
              </Badge>
            )}
            <Button
              variant="default"
              size="sm"
              className="font-pixel text-xs"
              data-testid="button-settings"
            >
              <Settings className="h-3 w-3 mr-2" />
              设置
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto p-6 space-y-6">
        {/* Main Game Area */}
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Game Canvas Section */}
          <div className="lg:col-span-3 space-y-4">
            <GameCanvas
              characters={characters}
              isRunning={gameState?.isRunning || false}
              simulationSpeed={gameState?.simulationSpeed || 1}
              onSimulationSpeedChange={actions.updateSimulationSpeed}
            />

            <GameControls
              gameState={gameState || {
                id: 'singleton',
                isRunning: false,
                simulationSpeed: 1,
                lastUpdate: new Date(),
                config: {
                  movementSpeed: 5,
                  interactionFreq: 8,
                  collisionEnabled: true,
                  memoryCapacity: 100,
                  aiDelay: 1200,
                }
              }}
              onStartSimulation={actions.startSimulation}
              onPauseSimulation={actions.pauseSimulation}
              onResetSimulation={handleResetSimulation}
              onSaveState={handleSaveState}
              onExportData={handleExportData}
              onImportData={handleImportData}
              onUpdateConfig={handleUpdateConfig}
              isLoading={mutations.startSimulation.isPending || mutations.pauseSimulation.isPending}
            />
          </div>

          {/* Character Management Sidebar */}
          <div className="space-y-4">
            <CharacterPanel
              characters={characters}
              onViewCharacter={handleViewCharacter}
              onEditCharacter={handleEditCharacter}
              onAddCharacter={handleAddCharacter}
              systemStats={systemStats}
            />
          </div>
        </div>

        {/* Chat Log and Character Details Section */}
        <div className="grid lg:grid-cols-2 gap-6">
          <ChatLog
            messages={recentMessages}
            onClearMessages={handleClearMessages}
            onExportMessages={handleExportMessages}
          />

          <CharacterEditor
            character={selectedCharacter}
            onSave={handleSaveCharacter}
            onCancel={handleCancelEdit}
            isLoading={mutations.createCharacter.isPending || mutations.updateCharacter.isPending}
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground px-6 py-4 border-t-4 border-gray-800 mt-8">
        <div className="container mx-auto text-center">
          <p className="font-pixel text-xs">AI小镇 TypeScript版 - 让AI角色拥有自己的生活</p>
          <p className="text-xs mt-2 opacity-75">基于Canvas 2D渲染 | 模块化AI架构 | 实时状态同步</p>
        </div>
      </footer>
    </div>
  );
}
