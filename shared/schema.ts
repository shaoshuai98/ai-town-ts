import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const characters = pgTable("characters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  personality: text("personality").notNull(),
  backstory: text("backstory"),
  interests: jsonb("interests").$type<string[]>().default([]),
  position: jsonb("position").$type<{ x: number; y: number }>().notNull(),
  status: text("status").notNull().default("idle"), // idle, walking, chatting, thinking
  currentTarget: jsonb("current_target").$type<{ x: number; y: number } | null>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  participants: jsonb("participants").$type<string[]>().notNull(),
  messages: jsonb("messages").$type<Array<{
    speakerId: string;
    content: string;
    timestamp: string;
  }>>().default([]),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const memories = pgTable("memories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  characterId: varchar("character_id").notNull().references(() => characters.id),
  content: text("content").notNull(),
  importance: integer("importance").notNull().default(5), // 1-10 scale
  type: text("type").notNull(), // conversation, observation, action
  relatedCharacters: jsonb("related_characters").$type<string[]>().default([]),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const gameState = pgTable("game_state", {
  id: varchar("id").primaryKey().default("singleton"),
  isRunning: boolean("is_running").default(false),
  simulationSpeed: real("simulation_speed").default(1.0),
  lastUpdate: timestamp("last_update").defaultNow(),
  config: jsonb("config").$type<{
    movementSpeed: number;
    interactionFreq: number;
    collisionEnabled: boolean;
    memoryCapacity: number;
    aiDelay: number;
  }>().default({
    movementSpeed: 5,
    interactionFreq: 8,
    collisionEnabled: true,
    memoryCapacity: 100,
    aiDelay: 1200,
  }),
});

export const insertCharacterSchema = createInsertSchema(characters).omit({
  id: true,
  createdAt: true,
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export const insertMemorySchema = createInsertSchema(memories).omit({
  id: true,
  timestamp: true,
});

export const updateGameStateSchema = createInsertSchema(gameState).omit({
  id: true,
  lastUpdate: true,
});

export type Character = typeof characters.$inferSelect;
export type InsertCharacter = z.infer<typeof insertCharacterSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Memory = typeof memories.$inferSelect;
export type InsertMemory = z.infer<typeof insertMemorySchema>;
export type GameState = typeof gameState.$inferSelect;
export type UpdateGameState = z.infer<typeof updateGameStateSchema>;
