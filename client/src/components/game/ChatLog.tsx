import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageCircle, Download, Trash2 } from 'lucide-react';

interface ChatMessage {
  speakerId: string;
  speakerName: string;
  listenerName: string;
  content: string;
  timestamp: string;
}

interface ChatLogProps {
  messages: ChatMessage[];
  onClearMessages: () => void;
  onExportMessages: () => void;
}

export default function ChatLog({ messages, onClearMessages, onExportMessages }: ChatLogProps) {
  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-card border-4 border-gray-800 rounded-lg">
      <div className="bg-primary text-primary-foreground px-4 py-2 border-b-4 border-gray-800">
        <h3 className="font-pixel text-sm flex items-center">
          <MessageCircle className="h-4 w-4 mr-2" />
          聊天记录
        </h3>
      </div>
      
      <ScrollArea className="h-64 p-4" data-testid="scroll-chat-messages">
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground text-sm py-8">
              暂无聊天记录
            </div>
          ) : (
            messages.map((message, index) => (
              <div 
                key={index} 
                className="bg-muted border border-gray-700 rounded p-3"
                data-testid={`message-${index}`}
              >
                <div className="flex items-center space-x-2 mb-2">
                  <div className="character-sprite w-4 h-4"></div>
                  <span className="font-pixel text-xs text-foreground" data-testid={`text-speaker-${index}`}>
                    {message.speakerName}
                  </span>
                  <span className="text-xs text-muted-foreground">→</span>
                  <div className="character-sprite w-4 h-4"></div>
                  <span className="font-pixel text-xs text-foreground" data-testid={`text-listener-${index}`}>
                    {message.listenerName}
                  </span>
                  <span className="text-xs text-muted-foreground ml-auto" data-testid={`text-timestamp-${index}`}>
                    {formatTime(message.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-foreground" data-testid={`text-message-content-${index}`}>
                  "{message.content}"
                </p>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
      
      <div className="border-t-4 border-gray-800 p-4">
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={onClearMessages}
            disabled={messages.length === 0}
            data-testid="button-clear-messages"
          >
            <Trash2 className="h-3 w-3 mr-1" />
            清空记录
          </Button>
          <Button
            size="sm"
            variant="default"
            onClick={onExportMessages}
            disabled={messages.length === 0}
            data-testid="button-export-messages"
          >
            <Download className="h-3 w-3 mr-1" />
            导出记录
          </Button>
        </div>
      </div>
    </div>
  );
}
