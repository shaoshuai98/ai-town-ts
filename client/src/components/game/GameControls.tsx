import React from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Play, Pause, RotateCcw, Save, Download, Upload, Settings } from 'lucide-react';
import { GameState } from '@/types/game';

interface GameControlsProps {
  gameState: GameState;
  onStartSimulation: () => void;
  onPauseSimulation: () => void;
  onResetSimulation: () => void;
  onSaveState: () => void;
  onExportData: () => void;
  onImportData: () => void;
  onUpdateConfig: (config: Partial<GameState['config']>) => void;
  isLoading?: boolean;
}

export default function GameControls({
  gameState,
  onStartSimulation,
  onPauseSimulation,
  onResetSimulation,
  onSaveState,
  onExportData,
  onImportData,
  onUpdateConfig,
  isLoading
}: GameControlsProps) {
  const handleConfigChange = (key: keyof GameState['config'], value: any) => {
    onUpdateConfig({ [key]: value });
  };

  return (
    <div className="space-y-6">
      {/* Game Controls Panel */}
      <div className="bg-card border-4 border-gray-800 rounded-lg">
        <div className="bg-primary text-primary-foreground px-4 py-2 border-b-4 border-gray-800">
          <h3 className="font-pixel text-sm">游戏控制</h3>
        </div>
        <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button
            onClick={onStartSimulation}
            disabled={gameState.isRunning || isLoading}
            className="font-pixel text-xs"
            data-testid="button-start-simulation"
          >
            <Play className="h-3 w-3 mr-2" />
            开始模拟
          </Button>
          <Button
            onClick={onPauseSimulation}
            disabled={!gameState.isRunning || isLoading}
            variant="destructive"
            className="font-pixel text-xs"
            data-testid="button-pause-simulation"
          >
            <Pause className="h-3 w-3 mr-2" />
            暂停
          </Button>
          <Button
            onClick={onResetSimulation}
            variant="secondary"
            className="font-pixel text-xs"
            data-testid="button-reset-simulation"
          >
            <RotateCcw className="h-3 w-3 mr-2" />
            重置
          </Button>
          <Button
            onClick={onSaveState}
            variant="default"
            className="font-pixel text-xs"
            data-testid="button-save-state"
          >
            <Save className="h-3 w-3 mr-2" />
            保存
          </Button>
        </div>
      </div>

      {/* Advanced Settings */}
      <div className="bg-card border-4 border-gray-800 rounded-lg">
        <div className="bg-primary text-primary-foreground px-4 py-2 border-b-4 border-gray-800">
          <h3 className="font-pixel text-sm flex items-center">
            <Settings className="h-4 w-4 mr-2" />
            高级设置
          </h3>
        </div>
        <div className="p-4 grid md:grid-cols-3 gap-6">
          {/* AI Configuration */}
          <div className="space-y-4">
            <h4 className="font-pixel text-xs text-primary">AI配置</h4>
            <div className="space-y-3">
              <div>
                <Label htmlFor="llm-model" className="block text-xs mb-1">LLM模型</Label>
                <Select defaultValue="llama3">
                  <SelectTrigger data-testid="select-llm-model">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="llama3">Llama3 (本地)</SelectItem>
                    <SelectItem value="gpt-4">GPT-5</SelectItem>
                    <SelectItem value="claude-3">Claude-3</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="ai-delay" className="block text-xs mb-1">
                  响应延迟 ({gameState.config.aiDelay}ms)
                </Label>
                <Slider
                  value={[gameState.config.aiDelay]}
                  onValueChange={(value) => handleConfigChange('aiDelay', value[0])}
                  min={500}
                  max={5000}
                  step={100}
                  className="w-full"
                  data-testid="slider-ai-delay"
                />
              </div>
            </div>
          </div>

          {/* Simulation Settings */}
          <div className="space-y-4">
            <h4 className="font-pixel text-xs text-secondary">模拟设置</h4>
            <div className="space-y-3">
              <div>
                <Label htmlFor="movement-speed" className="block text-xs mb-1">
                  移动速度 ({gameState.config.movementSpeed})
                </Label>
                <Slider
                  value={[gameState.config.movementSpeed]}
                  onValueChange={(value) => handleConfigChange('movementSpeed', value[0])}
                  min={1}
                  max={10}
                  step={1}
                  className="w-full"
                  data-testid="slider-movement-speed"
                />
              </div>
              <div>
                <Label htmlFor="interaction-freq" className="block text-xs mb-1">
                  互动频率 ({gameState.config.interactionFreq})
                </Label>
                <Slider
                  value={[gameState.config.interactionFreq]}
                  onValueChange={(value) => handleConfigChange('interactionFreq', value[0])}
                  min={1}
                  max={20}
                  step={1}
                  className="w-full"
                  data-testid="slider-interaction-freq"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="collision-enabled"
                  checked={gameState.config.collisionEnabled}
                  onCheckedChange={(checked) => handleConfigChange('collisionEnabled', checked)}
                  data-testid="checkbox-collision-enabled"
                />
                <Label htmlFor="collision-enabled" className="text-xs">
                  启用碰撞检测
                </Label>
              </div>
            </div>
          </div>

          {/* Memory & Data */}
          <div className="space-y-4">
            <h4 className="font-pixel text-xs text-accent">记忆与数据</h4>
            <div className="space-y-3">
              <div>
                <Label htmlFor="memory-capacity" className="block text-xs mb-1">记忆容量</Label>
                <Input
                  id="memory-capacity"
                  type="number"
                  value={gameState.config.memoryCapacity}
                  onChange={(e) => handleConfigChange('memoryCapacity', parseInt(e.target.value) || 100)}
                  min={10}
                  max={1000}
                  className="text-sm"
                  data-testid="input-memory-capacity"
                />
              </div>
              <div className="space-y-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full text-xs"
                  onClick={onExportData}
                  data-testid="button-export-data"
                >
                  <Download className="h-3 w-3 mr-2" />
                  导出数据
                </Button>
                <Button
                  size="sm"
                  variant="default"
                  className="w-full text-xs"
                  onClick={onImportData}
                  data-testid="button-import-data"
                >
                  <Upload className="h-3 w-3 mr-2" />
                  导入数据
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
