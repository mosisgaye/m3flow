# Conversation Module Implementation Notes

## Schema Design

The conversation module adds the following main models:

- `Workspace`: A container for conversations, agents, and knowledge sources
- `WorkspaceMember`: Mapping between users and workspaces with roles
- `AgentProfile`: Extended profile for users who can act as agents
- `ChatAgent`: An agent (AI, human, or hybrid) that can participate in conversations
- `ChatConversation`: A conversation containing messages between users and agents
- `ConversationMessage`: Individual messages within a conversation
- `MessageAttachment`: Files attached to messages
- `VoiceCall`: Voice call records linked to conversations
- `VoiceCallParticipant`: Participants in voice calls
- `ChatKnowledgeSource`: Knowledge sources that agents can access
- `ChatKnowledgeDocument`: Documents within knowledge sources
- `ChatDocumentChunk`: Chunks of documents for retrieval
- `ChatPhoneNumber`: Phone numbers for voice/SMS integration
- `ChatWebhook`: Webhook configurations for external integrations
- `ChatSecret`: Secure storage for API keys and other secrets

## Implementation Details

1. **Schema Migration**:
   - All models have been prefixed with "Chat" where needed to avoid conflicts
   - Models connect to existing User model where appropriate
   - Migration file is located at `/prisma/migrations-conversation/20250417000000_add_conversation_module/migration.sql`

2. **Backend Services**:
   - `ConversationsService`: Main service for conversation management
   - `MessagesService`: Service for creating and retrieving messages
   - `AgentsService`: Service for managing AI and human agents
   - `WorkspacesService`: Service for workspace management
   
3. **API Endpoints**:
   - `/workspaces`: Workspace management endpoints 
   - `/agents`: Agent management endpoints
   - `/conversations`: Conversation management endpoints
   - `/messages`: Message management endpoints

4. **Frontend Components**:
   - `ConversationList`: Displays list of conversations
   - `ConversationView`: Displays messages within a conversation
   - Conversation page: `/app/(dashboard)/conversations/page.tsx`

## Usage

Basic workflow:

1. Create a workspace
2. Set up agents (AI, human, or hybrid)
3. Create conversations or allow users to start them
4. Exchange messages within conversations

## Future Improvements

- Add real-time messaging with WebSockets
- Implement voice call integration
- Add knowledge source management
- Setup webhooks for external integrations
- Implement typing indicators
- Add "read" indicators
- Implement file upload/attachment handling