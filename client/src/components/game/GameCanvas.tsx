import React, { useRef, useEffect, useState } from 'react';
import { Character } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { ZoomIn, ZoomOut, Crosshair } from 'lucide-react';

interface GameCanvasProps {
  characters: Character[];
  isRunning: boolean;
  simulationSpeed: number;
  onSimulationSpeedChange: (speed: number) => void;
}

interface ChatBubble {
  characterId: string;
  message: string;
  timestamp: number;
}

export default function GameCanvas({ 
  characters, 
  isRunning, 
  simulationSpeed, 
  onSimulationSpeedChange 
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [chatBubbles, setChatBubbles] = useState<ChatBubble[]>([]);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const render = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Save context for transformations
      ctx.save();
      
      // Apply zoom and offset
      ctx.scale(zoom, zoom);
      ctx.translate(offset.x, offset.y);

      // Draw background pattern (grass-like)
      drawBackground(ctx, canvas);

      // Draw environment objects
      drawEnvironment(ctx);

      // Draw characters
      characters.forEach(character => {
        drawCharacter(ctx, character);
      });

      // Draw chat bubbles
      drawChatBubbles(ctx, chatBubbles, characters);

      ctx.restore();

      if (isRunning) {
        animationFrameRef.current = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [characters, zoom, offset, chatBubbles, isRunning]);

  // Clean up old chat bubbles
  useEffect(() => {
    const interval = setInterval(() => {
      setChatBubbles(prev => prev.filter(bubble => Date.now() - bubble.timestamp < 5000));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const drawBackground = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    // Draw grass background with pattern
    const tileSize = 32;
    const tilesX = Math.ceil(canvas.width / (tileSize * zoom)) + 2;
    const tilesY = Math.ceil(canvas.height / (tileSize * zoom)) + 2;
    
    for (let x = 0; x < tilesX; x++) {
      for (let y = 0; y < tilesY; y++) {
        const tileX = x * tileSize - (offset.x % tileSize);
        const tileY = y * tileSize - (offset.y % tileSize);
        
        // Grass base
        ctx.fillStyle = '#86efac';
        ctx.fillRect(tileX, tileY, tileSize, tileSize);
        
        // Grass pattern
        if ((x + y) % 2 === 0) {
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(tileX, tileY, tileSize / 2, tileSize / 2);
          ctx.fillRect(tileX + tileSize / 2, tileY + tileSize / 2, tileSize / 2, tileSize / 2);
        }
      }
    }
  };

  const drawEnvironment = (ctx: CanvasRenderingContext2D) => {
    // Draw house
    ctx.fillStyle = '#d97706';
    ctx.fillRect(50, 300, 64, 64);
    
    // House roof
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(50, 300, 64, 8);
    
    // House door
    ctx.fillStyle = '#92400e';
    ctx.fillRect(74, 332, 16, 32);
    
    // Draw tree
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(450, 350, 24, 0, Math.PI * 2);
    ctx.fill();
    
    // Tree trunk
    ctx.fillStyle = '#92400e';
    ctx.fillRect(446, 362, 8, 16);
  };

  const drawCharacter = (ctx: CanvasRenderingContext2D, character: Character) => {
    const { x, y } = character.position;
    
    // Character body
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(x - 8, y - 8, 16, 16);
    
    // Character border
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 8, y - 8, 16, 16);
    
    // Character face
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x - 4, y - 6, 4, 4);
    
    // Character mouth
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(x - 2, y - 2, 4, 1);
    
    // Status indicator
    let statusColor = '#10b981'; // idle - green
    if (character.status === 'walking') statusColor = '#3b82f6'; // blue
    if (character.status === 'chatting') statusColor = '#f59e0b'; // yellow
    if (character.status === 'thinking') statusColor = '#8b5cf6'; // purple
    
    ctx.fillStyle = statusColor;
    ctx.beginPath();
    ctx.arc(x + 10, y - 10, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Character name
    ctx.fillStyle = '#1f2937';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(character.name, x, y + 20);
    
    // Movement target line
    if (character.currentTarget && character.status === 'walking') {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(character.currentTarget.x, character.currentTarget.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };

  const drawChatBubbles = (
    ctx: CanvasRenderingContext2D, 
    bubbles: ChatBubble[], 
    characters: Character[]
  ) => {
    bubbles.forEach(bubble => {
      const character = characters.find(c => c.id === bubble.characterId);
      if (!character) return;
      
      const { x, y } = character.position;
      
      // Bubble background
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 1;
      
      const bubbleWidth = Math.min(bubble.message.length * 6 + 16, 120);
      const bubbleHeight = 24;
      const bubbleX = x - bubbleWidth / 2;
      const bubbleY = y - 40;
      
      ctx.fillRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight);
      ctx.strokeRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight);
      
      // Bubble tail
      ctx.beginPath();
      ctx.moveTo(x - 4, bubbleY + bubbleHeight);
      ctx.lineTo(x, bubbleY + bubbleHeight + 6);
      ctx.lineTo(x + 4, bubbleY + bubbleHeight);
      ctx.fill();
      ctx.stroke();
      
      // Bubble text
      ctx.fillStyle = '#1f2937';
      ctx.font = '8px monospace';
      ctx.textAlign = 'center';
      
      // Wrap text if too long
      const words = bubble.message.split(' ');
      let line = '';
      let lineY = bubbleY + 12;
      
      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        if (ctx.measureText(testLine).width > bubbleWidth - 8 && i > 0) {
          ctx.fillText(line, x, lineY);
          line = words[i] + ' ';
          lineY += 10;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, x, lineY);
    });
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.2, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev / 1.2, 0.5));
  const handleCenterView = () => {
    setOffset({ x: 0, y: 0 });
    setZoom(1);
  };

  // Add chat bubble when new message arrives
  useEffect(() => {
    // This would be triggered by WebSocket messages
    // For now, we'll simulate it based on character status changes
    characters.forEach(character => {
      if (character.status === 'chatting') {
        const existingBubble = chatBubbles.find(b => b.characterId === character.id);
        if (!existingBubble) {
          // Add a sample chat bubble (in real app, this would come from WebSocket)
          const messages = [
            "Hello there!",
            "How are you?",
            "Nice weather today!",
            "What are you up to?",
            "Let's chat!"
          ];
          const randomMessage = messages[Math.floor(Math.random() * messages.length)];
          
          setChatBubbles(prev => [...prev, {
            characterId: character.id,
            message: randomMessage,
            timestamp: Date.now()
          }]);
        }
      }
    });
  }, [characters.map(c => c.status).join(',')]);

  return (
    <div className="bg-card border-4 border-gray-800 rounded-lg overflow-hidden">
      <div className="bg-primary text-primary-foreground px-4 py-2 border-b-4 border-gray-800">
        <h2 className="font-pixel text-sm flex items-center">
          <i className="fas fa-map mr-2"></i>AI小镇地图
        </h2>
      </div>
      
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="w-full h-96 bg-green-100 pixel-box cursor-crosshair"
          data-testid="game-canvas"
        />
        
        {/* Canvas Controls */}
        <div className="absolute bottom-4 left-4 flex space-x-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={handleZoomIn}
            data-testid="button-zoom-in"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={handleZoomOut}
            data-testid="button-zoom-out"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="default"
            onClick={handleCenterView}
            data-testid="button-center-view"
          >
            <Crosshair className="h-4 w-4" />
          </Button>
        </div>

        {/* Speed Control */}
        <div className="absolute bottom-4 right-4 bg-card border-2 border-gray-800 rounded px-3 py-2">
          <div className="text-xs mb-1">模拟速度</div>
          <Slider
            value={[simulationSpeed]}
            onValueChange={(value) => onSimulationSpeedChange(value[0])}
            min={0.5}
            max={3}
            step={0.5}
            className="w-20"
            data-testid="slider-simulation-speed"
          />
          <div className="text-xs text-center mt-1">
            <span data-testid="text-speed-value">{simulationSpeed}x</span>
          </div>
        </div>
      </div>
    </div>
  );
}
