import OpenAI from "openai";
import { Character, Memory } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface DialogueContext {
  speaker: Character;
  listener: Character;
  recentMemories: Memory[];
  currentSituation: string;
  conversationHistory: Array<{ speakerId: string; content: string; timestamp: string }>;
}

export interface AIDecision {
  action: 'move' | 'chat' | 'idle' | 'think';
  target?: { x: number; y: number } | string; // coordinates for move, character ID for chat
  message?: string;
  reasoning?: string;
}

export class AIService {
  async generateDialogue(context: DialogueContext): Promise<string> {
    try {
      const prompt = this.buildDialoguePrompt(context);
      
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are an AI that generates natural dialogue for virtual characters. Respond with only the dialogue text, no quotes or additional formatting. Keep responses conversational and in character."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 150,
        temperature: 0.8,
      });

      return response.choices[0].message.content || "...";
    } catch (error) {
      console.error("Error generating dialogue:", error);
      return "...";
    }
  }

  async generateCharacterDecision(character: Character, context: {
    nearbyCharacters: Character[];
    recentMemories: Memory[];
    currentTime: string;
  }): Promise<AIDecision> {
    try {
      const prompt = this.buildDecisionPrompt(character, context);
      
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are an AI that makes decisions for virtual characters. Respond with JSON in this format: { \"action\": \"move|chat|idle|think\", \"target\": coordinates_or_character_id, \"message\": \"optional_dialogue\", \"reasoning\": \"brief_explanation\" }"
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 200,
        temperature: 0.7,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      return {
        action: result.action || 'idle',
        target: result.target,
        message: result.message,
        reasoning: result.reasoning,
      };
    } catch (error) {
      console.error("Error generating character decision:", error);
      return { action: 'idle' };
    }
  }

  async generateMemoryImportance(memoryContent: string, character: Character): Promise<number> {
    try {
      const prompt = `Rate the importance of this memory for character "${character.name}" (personality: ${character.personality}) on a scale of 1-10:
      
Memory: "${memoryContent}"

Consider:
- How relevant is this to the character's personality and interests?
- How likely is this to influence future decisions?
- How emotionally significant is this event?

Respond with JSON: { "importance": number, "reasoning": "brief explanation" }`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 100,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      return Math.max(1, Math.min(10, result.importance || 5));
    } catch (error) {
      console.error("Error generating memory importance:", error);
      return 5; // Default importance
    }
  }

  private buildDialoguePrompt(context: DialogueContext): string {
    const { speaker, listener, recentMemories, currentSituation, conversationHistory } = context;
    
    let prompt = `Character "${speaker.name}" is talking to "${listener.name}".

Speaker Profile:
- Name: ${speaker.name}
- Personality: ${speaker.personality}
- Backstory: ${speaker.backstory || "No specific backstory"}
- Interests: ${speaker.interests?.join(", ") || "Various topics"}

Listener Profile:
- Name: ${listener.name}
- Personality: ${listener.personality}

Current Situation: ${currentSituation}

Recent Memories (Speaker):
${recentMemories.slice(0, 3).map(m => `- ${m.content}`).join("\n") || "- No recent memories"}

Recent Conversation:
${conversationHistory.slice(-3).map(msg => 
  `${msg.speakerId === speaker.id ? speaker.name : listener.name}: ${msg.content}`
).join("\n") || "- This is the start of the conversation"}

Generate a natural response that ${speaker.name} would say in this situation, staying true to their personality and incorporating their memories when relevant.`;

    return prompt;
  }

  private buildDecisionPrompt(character: Character, context: {
    nearbyCharacters: Character[];
    recentMemories: Memory[];
    currentTime: string;
  }): string {
    return `Character Decision Making:

Character: "${character.name}"
- Personality: ${character.personality}
- Current Position: x=${character.position.x}, y=${character.position.y}
- Current Status: ${character.status}
- Interests: ${character.interests?.join(", ") || "Various"}

Nearby Characters:
${context.nearbyCharacters.map(c => 
  `- ${c.name} at (${c.position.x}, ${c.position.y}) - ${c.status}`
).join("\n") || "- No other characters nearby"}

Recent Memories:
${context.recentMemories.slice(0, 3).map(m => `- ${m.content}`).join("\n") || "- No recent memories"}

Current Time: ${context.currentTime}

Based on the character's personality, current situation, and memories, decide what they should do next.

Actions available:
- "move": Walk to a new location (provide x,y coordinates)
- "chat": Start a conversation with a nearby character (provide character ID)
- "idle": Stay in place and observe
- "think": Reflect on recent events

Respond with a decision that fits the character's personality and current context.`;
  }
}

export const aiService = new AIService();
