import React, { useState, useEffect } from 'react';
import { Character } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { UserPlus, Save, X, Plus } from 'lucide-react';

interface CharacterEditorProps {
  character?: Character | null;
  onSave: (character: Omit<Character, 'id' | 'createdAt'> | { id: string; data: Partial<Character> }) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const PERSONALITY_OPTIONS = [
  "开朗活泼",
  "内向思考",
  "友善热情",
  "冷静理性",
  "幽默风趣",
  "严肃认真",
  "温和体贴",
  "自信外向"
];

const INTERESTS_OPTIONS = [
  "阅读", "音乐", "运动", "绘画", "电影", "美食", "旅行", "摄影",
  "科技", "历史", "文学", "数学", "游戏", "舞蹈", "手工", "园艺"
];

export default function CharacterEditor({ 
  character, 
  onSave, 
  onCancel, 
  isLoading 
}: CharacterEditorProps) {
  const [formData, setFormData] = useState({
    name: '',
    personality: '',
    backstory: '',
    interests: [] as string[],
    position: { x: 200, y: 200 },
    status: 'idle' as const,
    currentTarget: null
  });

  const [newInterest, setNewInterest] = useState('');

  useEffect(() => {
    if (character) {
      setFormData({
        name: character.name,
        personality: character.personality,
        backstory: character.backstory || '',
        interests: character.interests || [],
        position: character.position,
        status: character.status as 'idle' | 'walking' | 'chatting' | 'thinking',
        currentTarget: character.currentTarget
      });
    } else {
      // Reset form for new character
      setFormData({
        name: '',
        personality: '',
        backstory: '',
        interests: [],
        position: { x: 200, y: 200 },
        status: 'idle',
        currentTarget: null
      });
    }
  }, [character]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.personality) {
      return;
    }

    if (character) {
      // Editing existing character
      onSave({
        id: character.id,
        data: {
          name: formData.name.trim(),
          personality: formData.personality,
          backstory: formData.backstory.trim() || undefined,
          interests: formData.interests,
        }
      });
    } else {
      // Creating new character
      onSave({
        name: formData.name.trim(),
        personality: formData.personality,
        backstory: formData.backstory.trim() || undefined,
        interests: formData.interests,
        position: formData.position,
        status: 'idle' as const,
        currentTarget: null
      });
    }
  };

  const addInterest = (interest: string) => {
    if (interest && !formData.interests.includes(interest)) {
      setFormData(prev => ({
        ...prev,
        interests: [...prev.interests, interest]
      }));
    }
    setNewInterest('');
  };

  const removeInterest = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
  };

  return (
    <div className="bg-card border-4 border-gray-800 rounded-lg">
      <div className="bg-primary text-primary-foreground px-4 py-2 border-b-4 border-gray-800">
        <h3 className="font-pixel text-sm flex items-center">
          <UserPlus className="h-4 w-4 mr-2" />
          {character ? '编辑角色' : '角色编辑器'}
        </h3>
      </div>
      
      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        <div>
          <Label htmlFor="character-name" className="block text-xs font-pixel mb-2">
            角色名称
          </Label>
          <Input
            id="character-name"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="输入角色名称"
            required
            data-testid="input-character-name"
          />
        </div>

        <div>
          <Label htmlFor="character-personality" className="block text-xs font-pixel mb-2">
            性格特征
          </Label>
          <Select
            value={formData.personality}
            onValueChange={(value) => setFormData(prev => ({ ...prev, personality: value }))}
          >
            <SelectTrigger data-testid="select-personality">
              <SelectValue placeholder="选择性格特征" />
            </SelectTrigger>
            <SelectContent>
              {PERSONALITY_OPTIONS.map(option => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="character-backstory" className="block text-xs font-pixel mb-2">
            背景故事
          </Label>
          <Textarea
            id="character-backstory"
            value={formData.backstory}
            onChange={(e) => setFormData(prev => ({ ...prev, backstory: e.target.value }))}
            placeholder="描述角色的背景故事..."
            className="h-20 resize-none"
            data-testid="textarea-backstory"
          />
        </div>

        <div>
          <Label className="block text-xs font-pixel mb-2">兴趣爱好</Label>
          <div className="flex flex-wrap gap-2 mb-2">
            {formData.interests.map(interest => (
              <Badge
                key={interest}
                variant="secondary"
                className="text-xs cursor-pointer"
                onClick={() => removeInterest(interest)}
                data-testid={`badge-interest-${interest}`}
              >
                {interest} ×
              </Badge>
            ))}
          </div>
          <div className="flex space-x-2">
            <Select value={newInterest} onValueChange={setNewInterest}>
              <SelectTrigger className="flex-1" data-testid="select-interests">
                <SelectValue placeholder="选择兴趣爱好" />
              </SelectTrigger>
              <SelectContent>
                {INTERESTS_OPTIONS
                  .filter(option => !formData.interests.includes(option))
                  .map(option => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={() => addInterest(newInterest)}
              disabled={!newInterest || formData.interests.includes(newInterest)}
              data-testid="button-add-interest"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="submit"
            disabled={!formData.name.trim() || !formData.personality || isLoading}
            data-testid="button-save-character"
          >
            <Save className="h-3 w-3 mr-2" />
            {isLoading ? '保存中...' : '保存'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            data-testid="button-cancel-edit"
          >
            <X className="h-3 w-3 mr-2" />
            取消
          </Button>
        </div>
      </form>
    </div>
  );
}
