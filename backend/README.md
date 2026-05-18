# Autoflow Backend

Backend API for the Autoflow application.

## About

This is the backend service for the Autoflow application, built with NestJS and Prisma.

## Features

- User authentication and authorization
- Organization management
- Document management with versioning
- Workflow management
- Conversation management
- Voice synthesis with ElevenLabs integration

## Conversation Module

The conversation module provides an advanced chat system with:

- Workspaces to organize conversations
- AI, human, and hybrid agents
- Real-time messaging
- Knowledge sources for agents
- Voice call capabilities with ElevenLabs integration

For detailed information, see [CONVERSATION_MODULE_NOTES.md](./prisma/CONVERSATION_MODULE_NOTES.md).

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL

### Setup

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Set up environment variables:
   ```
   cp .env.example .env.development
   ```
   and edit `.env.development` with your database and other configuration

4. Set up ElevenLabs API key:
   - Create an account on [ElevenLabs](https://elevenlabs.io/)
   - Get your API key from the ElevenLabs dashboard
   - Add it to your `.env.development` file:
     ```
     ELEVENLABS_API_KEY="your-api-key"
     ```

5. Run database migrations:
   ```
   npm run migrate:dev
   ```
   
6. Start the development server:
   ```
   npm run start:dev
   ```

## Voice Synthesis with ElevenLabs

The application integrates with the ElevenLabs API for high-quality text-to-speech. The integration provides:

### API Endpoints

- `GET /api/v1/voice/voices` - Get available voices from ElevenLabs
- `POST /api/v1/voice/tts` - Convert text to speech

### Text-to-Speech Conversion

To convert text to audio, send a POST request to `/api/v1/voice/tts` with:

```json
{
  "text": "Text to convert to speech",
  "voiceId": "ElevenLabs-voice-ID", // Optional
  "model": "eleven_monolingual_v1" // Optional
}
```

### Frontend Integration

The TextToSpeech component has been updated to support ElevenLabs. Usage:

```jsx
import { TextToSpeech } from '@/components/voice';

<TextToSpeech 
  text="Text to convert to speech" 
  provider="elevenlabs"
  autoPlay={true}
/>
```

## API Documentation

When running in development mode, API documentation is available at `/api/docs`.

## Database Schema

The database schema is managed through Prisma. The main schema file is `prisma/schema.prisma`.

## Development

### Available Scripts

- `npm run start:dev` - Start the development server
- `npm run build` - Build the application
- `npm run start:prod` - Start the production server
- `npm run test` - Run tests
- `npm run test:e2e` - Run end-to-end tests
- `npm run prisma:studio:dev` - Open Prisma Studio for database management
- `npm run migrate:dev` - Run database migrations

### Adding New Features

1. Create new models in the Prisma schema if needed
2. Generate a migration: `npm run migrate:dev:create`
3. Create DTOs, services, and controllers
4. Update the module and integrate with the app module