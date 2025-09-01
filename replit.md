# AI Town Simulation

## Overview

An interactive AI-powered social simulation platform where autonomous virtual characters live, interact, and form relationships in a shared virtual environment. The application features a real-time 2D world where AI characters move around, engage in conversations, form memories, and develop personalities through emergent gameplay. Users can create and customize characters, control simulation parameters, and observe the evolving social dynamics in real-time.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack Architecture
The application follows a modern full-stack TypeScript architecture with clear separation between client and server responsibilities. The frontend uses React with Vite for fast development and hot module replacement, while the backend runs on Express.js with WebSocket support for real-time communication.

### Frontend Architecture
- **React SPA**: Single-page application built with React 18 and TypeScript
- **Styling**: TailwindCSS with shadcn/ui component library for consistent design
- **State Management**: TanStack Query for server state and React hooks for local state
- **Real-time Updates**: WebSocket client for receiving live game updates
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite with ESM modules for fast development and optimized production builds

### Backend Architecture
- **Express.js Server**: RESTful API with middleware for logging, error handling, and request parsing
- **Game Engine**: Custom simulation engine that runs character AI logic, movement, and interactions
- **WebSocket Integration**: Real-time bidirectional communication for live game state updates
- **Memory Storage**: In-memory data store with interfaces for future database migration
- **AI Integration**: OpenAI API integration for character dialogue generation and decision making

### Data Architecture
The system uses Drizzle ORM with PostgreSQL schema definitions but currently operates with an in-memory storage layer. This design allows for easy migration to persistent storage while maintaining type safety.

**Core Entities**:
- **Characters**: AI agents with personality, backstory, interests, position, and status
- **Conversations**: Multi-participant dialogue sessions with message history
- **Memories**: Character recollections with importance scoring and relationship tracking
- **Game State**: Global simulation configuration and runtime parameters

### AI Decision System
Characters make autonomous decisions using OpenAI's GPT models, considering their personality, recent memories, current situation, and interaction history. The AI service generates natural dialogue and behavioral decisions that drive emergent storytelling.

### Real-Time Simulation
The game engine runs a continuous loop that:
- Updates character positions and states
- Processes AI decision making
- Manages character interactions and conversations
- Broadcasts updates to connected clients via WebSocket
- Maintains simulation consistency across all connected users

### Component Architecture
The frontend is organized into specialized components:
- **Game Canvas**: 2D rendering of the virtual world with character visualization
- **Character Management**: Creation, editing, and configuration of AI characters
- **Chat System**: Real-time conversation display and history
- **Control Panel**: Simulation parameters and system monitoring
- **WebSocket Integration**: Real-time state synchronization

This architecture enables scalable real-time AI simulation with the flexibility to add persistent storage, additional AI providers, and extended gameplay features.

## External Dependencies

### Core Framework Dependencies
- **React 18**: Frontend framework with hooks and modern patterns
- **Express.js**: Backend web application framework
- **TypeScript**: Type-safe development across full stack
- **Vite**: Fast development server and build tool
- **TailwindCSS**: Utility-first CSS framework

### UI and Styling
- **shadcn/ui**: Comprehensive React component library built on Radix UI
- **Radix UI**: Unstyled, accessible UI primitives
- **class-variance-authority**: Utility for creating type-safe component variants
- **Lucide React**: Icon library for consistent iconography

### Data and State Management
- **TanStack Query**: Powerful data synchronization and caching
- **Drizzle ORM**: Type-safe SQL ORM with PostgreSQL dialect
- **Drizzle Kit**: Database migrations and schema management
- **Zod**: Runtime type validation and schema definition

### Real-Time Communication
- **WebSocket (ws)**: Real-time bidirectional communication
- **Socket integration**: Custom WebSocket handling for game updates

### AI and External Services
- **OpenAI API**: GPT models for character dialogue and decision generation
- **@neondatabase/serverless**: Serverless PostgreSQL database connection

### Development and Build Tools
- **ESBuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution for development
- **PostCSS**: CSS processing with Autoprefixer
- **Wouter**: Minimalist client-side routing

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **nanoid**: Compact URL-safe unique ID generator
- **clsx**: Conditional CSS class composition
- **embla-carousel**: Touch-friendly carousel component

The application is designed to work with Neon Database for PostgreSQL hosting, with Drizzle providing the database abstraction layer for type-safe queries and migrations.