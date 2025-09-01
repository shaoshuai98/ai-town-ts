import React from 'react';
import { Character } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Eye, Edit } from 'lucide-react';

interface CharacterPanelProps {
  characters: Character[];
  onViewCharacter: (character: Character) => void;
  onEditCharacter: (character: Character) => void;
  onAddCharacter: () => void;
  systemStats: {
    fps: number;
    memoryUsage: string;
    aiResponseTime: string;
    systemHealth: number;
  };
}

export default function CharacterPanel({
  characters,
  onViewCharacter,
  onEditCharacter,
  onAddCharacter,
  systemStats
}: CharacterPanelProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'walking': return 'bg-blue-500';
      case 'chatting': return 'bg-yellow-500';
      case 'thinking': return 'bg-purple-500';
      default: return 'bg-green-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'walking': return '移动中';
      case 'chatting': return '聊天中';
      case 'thinking': return '思考中';
      default: return '空闲';
    }
  };

  return (
    <div className="space-y-4">
      {/* Active Characters */}
      <div className="bg-card border-4 border-gray-800 rounded-lg">
        <div className="bg-primary text-primary-foreground px-4 py-2 border-b-4 border-gray-800">
          <h3 className="font-pixel text-sm">AI角色</h3>
        </div>
        <div className="p-4 space-y-3">
          {characters.map((character) => (
            <div 
              key={character.id} 
              className="bg-muted border-2 border-gray-700 rounded p-3"
              data-testid={`card-character-${character.id}`}
            >
              <div className="flex items-center space-x-3">
                <div className="character-sprite shrink-0"></div>
                <div className="flex-1 min-w-0">
                  <div className="font-pixel text-xs text-foreground" data-testid={`text-character-name-${character.id}`}>
                    {character.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    性格：{character.personality}
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center">
                    状态：
                    <Badge 
                      className={`ml-1 text-xs ${getStatusColor(character.status)} text-white`}
                      data-testid={`status-${character.id}`}
                    >
                      {getStatusText(character.status)}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="mt-2 flex space-x-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onViewCharacter(character)}
                  data-testid={`button-view-character-${character.id}`}
                >
                  <Eye className="h-3 w-3 mr-1" />
                  查看
                </Button>
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => onEditCharacter(character)}
                  data-testid={`button-edit-character-${character.id}`}
                >
                  <Edit className="h-3 w-3 mr-1" />
                  编辑
                </Button>
              </div>
            </div>
          ))}

          <Button
            className="w-full font-pixel text-xs"
            onClick={onAddCharacter}
            data-testid="button-add-character"
          >
            <Plus className="h-4 w-4 mr-2" />
            添加角色
          </Button>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-card border-4 border-gray-800 rounded-lg">
        <div className="bg-primary text-primary-foreground px-4 py-2 border-b-4 border-gray-800">
          <h3 className="font-pixel text-sm">系统状态</h3>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs">FPS</span>
            <span className="text-xs font-pixel text-primary" data-testid="text-fps">
              {systemStats.fps}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs">内存使用</span>
            <span className="text-xs font-pixel text-secondary" data-testid="text-memory-usage">
              {systemStats.memoryUsage}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs">AI响应时间</span>
            <span className="text-xs font-pixel text-accent" data-testid="text-ai-response-time">
              {systemStats.aiResponseTime}
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2 border border-gray-700">
            <div 
              className="bg-primary h-2 rounded-full border-r border-gray-700" 
              style={{ width: `${systemStats.systemHealth}%` }}
              data-testid="progress-system-health"
            />
          </div>
          <div className="text-xs text-muted-foreground text-center">
            系统健康度: <span data-testid="text-system-health">{systemStats.systemHealth}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
