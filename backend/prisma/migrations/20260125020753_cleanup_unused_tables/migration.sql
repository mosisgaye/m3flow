/*
  Warnings:

  - You are about to drop the column `agentProfileId` on the `ChatAgent` table. All the data in the column will be lost.
  - You are about to drop the column `preferredSipTrunkId` on the `ChatAgent` table. All the data in the column will be lost.
  - You are about to drop the column `aud` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `confirmationSentAt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `confirmationToken` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `emailChange` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `emailChangeConfirmStatus` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `emailChangeSentAt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `emailChangeTokenCurrent` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `emailChangeTokenNew` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `invitedAt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `phoneChange` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `phoneChangeSentAt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `phoneChangeToken` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `reauthenticationSentAt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `reauthenticationToken` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `role` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `sipInvite` on the `VoiceCall` table. All the data in the column will be lost.
  - You are about to drop the column `conversationId` on the `WorkflowTrigger` table. All the data in the column will be lost.
  - You are about to drop the column `eventId` on the `WorkflowTrigger` table. All the data in the column will be lost.
  - You are about to drop the `Agent` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AgentProfile` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Alert` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `CallCampaign` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `CallTask` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ChatPhoneNumber` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ChatSecret` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ChatWebhook` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Conversation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Dashboard` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Dataset` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DocumentAnnotation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DocumentChunk` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DocumentComment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Embedding` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `EmbeddingConfig` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Event` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `EventParticipant` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `EventType` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `HealthCheck` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Identity` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `IntegrationLog` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Invitation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `KnowledgeSource` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Log` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Message` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MessageAttachment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MfaFactor` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Notification` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `OrganizationConfig` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PromptTemplate` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RagQuery` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RagSession` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SIPTrunk` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ScheduledReport` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ScheduledTask` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Ticket` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `VectorIndex` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Visualization` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `VoiceCallParticipant` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Widget` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Agent" DROP CONSTRAINT "Agent_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Agent" DROP CONSTRAINT "Agent_userId_fkey";

-- DropForeignKey
ALTER TABLE "AgentProfile" DROP CONSTRAINT "AgentProfile_userId_fkey";

-- DropForeignKey
ALTER TABLE "Alert" DROP CONSTRAINT "Alert_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "CallCampaign" DROP CONSTRAINT "CallCampaign_agentId_fkey";

-- DropForeignKey
ALTER TABLE "CallTask" DROP CONSTRAINT "CallTask_campaignId_fkey";

-- DropForeignKey
ALTER TABLE "ChatAgent" DROP CONSTRAINT "ChatAgent_agentProfileId_fkey";

-- DropForeignKey
ALTER TABLE "ChatAgent" DROP CONSTRAINT "ChatAgent_preferredSipTrunkId_fkey";

-- DropForeignKey
ALTER TABLE "ChatPhoneNumber" DROP CONSTRAINT "ChatPhoneNumber_ownerId_fkey";

-- DropForeignKey
ALTER TABLE "ChatPhoneNumber" DROP CONSTRAINT "ChatPhoneNumber_sipTrunkId_fkey";

-- DropForeignKey
ALTER TABLE "ChatPhoneNumber" DROP CONSTRAINT "ChatPhoneNumber_workspaceId_fkey";

-- DropForeignKey
ALTER TABLE "ChatSecret" DROP CONSTRAINT "ChatSecret_createdById_fkey";

-- DropForeignKey
ALTER TABLE "ChatSecret" DROP CONSTRAINT "ChatSecret_workspaceId_fkey";

-- DropForeignKey
ALTER TABLE "ChatWebhook" DROP CONSTRAINT "ChatWebhook_createdById_fkey";

-- DropForeignKey
ALTER TABLE "ChatWebhook" DROP CONSTRAINT "ChatWebhook_workspaceId_fkey";

-- DropForeignKey
ALTER TABLE "Conversation" DROP CONSTRAINT "Conversation_agentId_fkey";

-- DropForeignKey
ALTER TABLE "Conversation" DROP CONSTRAINT "Conversation_widgetId_fkey";

-- DropForeignKey
ALTER TABLE "Dashboard" DROP CONSTRAINT "Dashboard_creatorId_fkey";

-- DropForeignKey
ALTER TABLE "Dashboard" DROP CONSTRAINT "Dashboard_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Dataset" DROP CONSTRAINT "Dataset_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Dataset" DROP CONSTRAINT "Dataset_uploaderId_fkey";

-- DropForeignKey
ALTER TABLE "DocumentAnnotation" DROP CONSTRAINT "DocumentAnnotation_createdBy_fkey";

-- DropForeignKey
ALTER TABLE "DocumentAnnotation" DROP CONSTRAINT "DocumentAnnotation_documentId_fkey";

-- DropForeignKey
ALTER TABLE "DocumentChunk" DROP CONSTRAINT "DocumentChunk_documentId_fkey";

-- DropForeignKey
ALTER TABLE "DocumentComment" DROP CONSTRAINT "DocumentComment_createdBy_fkey";

-- DropForeignKey
ALTER TABLE "DocumentComment" DROP CONSTRAINT "DocumentComment_documentId_fkey";

-- DropForeignKey
ALTER TABLE "DocumentComment" DROP CONSTRAINT "DocumentComment_parentCommentId_fkey";

-- DropForeignKey
ALTER TABLE "Embedding" DROP CONSTRAINT "Embedding_documentChunkId_fkey";

-- DropForeignKey
ALTER TABLE "EmbeddingConfig" DROP CONSTRAINT "EmbeddingConfig_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Event" DROP CONSTRAINT "Event_creatorId_fkey";

-- DropForeignKey
ALTER TABLE "Event" DROP CONSTRAINT "Event_eventTypeId_fkey";

-- DropForeignKey
ALTER TABLE "Event" DROP CONSTRAINT "Event_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Event" DROP CONSTRAINT "Event_parentEventId_fkey";

-- DropForeignKey
ALTER TABLE "EventParticipant" DROP CONSTRAINT "EventParticipant_eventId_fkey";

-- DropForeignKey
ALTER TABLE "EventParticipant" DROP CONSTRAINT "EventParticipant_userId_fkey";

-- DropForeignKey
ALTER TABLE "EventType" DROP CONSTRAINT "EventType_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Identity" DROP CONSTRAINT "Identity_userId_fkey";

-- DropForeignKey
ALTER TABLE "IntegrationLog" DROP CONSTRAINT "IntegrationLog_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Invitation" DROP CONSTRAINT "Invitation_inviterId_fkey";

-- DropForeignKey
ALTER TABLE "Invitation" DROP CONSTRAINT "Invitation_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "KnowledgeSource" DROP CONSTRAINT "KnowledgeSource_createdBy_fkey";

-- DropForeignKey
ALTER TABLE "KnowledgeSource" DROP CONSTRAINT "KnowledgeSource_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Message" DROP CONSTRAINT "Message_conversationId_fkey";

-- DropForeignKey
ALTER TABLE "Message" DROP CONSTRAINT "Message_senderId_fkey";

-- DropForeignKey
ALTER TABLE "MessageAttachment" DROP CONSTRAINT "MessageAttachment_messageId_fkey";

-- DropForeignKey
ALTER TABLE "MfaFactor" DROP CONSTRAINT "MfaFactor_userId_fkey";

-- DropForeignKey
ALTER TABLE "Notification" DROP CONSTRAINT "Notification_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Notification" DROP CONSTRAINT "Notification_userId_fkey";

-- DropForeignKey
ALTER TABLE "OrganizationConfig" DROP CONSTRAINT "OrganizationConfig_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "PromptTemplate" DROP CONSTRAINT "PromptTemplate_createdBy_fkey";

-- DropForeignKey
ALTER TABLE "PromptTemplate" DROP CONSTRAINT "PromptTemplate_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "RagQuery" DROP CONSTRAINT "RagQuery_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "RagQuery" DROP CONSTRAINT "RagQuery_userId_fkey";

-- DropForeignKey
ALTER TABLE "RagSession" DROP CONSTRAINT "RagSession_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "RagSession" DROP CONSTRAINT "RagSession_userId_fkey";

-- DropForeignKey
ALTER TABLE "SIPTrunk" DROP CONSTRAINT "SIPTrunk_workspaceId_fkey";

-- DropForeignKey
ALTER TABLE "ScheduledReport" DROP CONSTRAINT "ScheduledReport_creatorId_fkey";

-- DropForeignKey
ALTER TABLE "ScheduledReport" DROP CONSTRAINT "ScheduledReport_dashboardId_fkey";

-- DropForeignKey
ALTER TABLE "ScheduledReport" DROP CONSTRAINT "ScheduledReport_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "ScheduledReport" DROP CONSTRAINT "ScheduledReport_visualizationId_fkey";

-- DropForeignKey
ALTER TABLE "Ticket" DROP CONSTRAINT "Ticket_assignedTo_fkey";

-- DropForeignKey
ALTER TABLE "Ticket" DROP CONSTRAINT "Ticket_createdBy_fkey";

-- DropForeignKey
ALTER TABLE "Ticket" DROP CONSTRAINT "Ticket_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "VectorIndex" DROP CONSTRAINT "VectorIndex_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Visualization" DROP CONSTRAINT "Visualization_creatorId_fkey";

-- DropForeignKey
ALTER TABLE "Visualization" DROP CONSTRAINT "Visualization_datasetId_fkey";

-- DropForeignKey
ALTER TABLE "Visualization" DROP CONSTRAINT "Visualization_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "VoiceCallParticipant" DROP CONSTRAINT "VoiceCallParticipant_callId_fkey";

-- DropForeignKey
ALTER TABLE "VoiceCallParticipant" DROP CONSTRAINT "VoiceCallParticipant_userId_fkey";

-- DropForeignKey
ALTER TABLE "Widget" DROP CONSTRAINT "Widget_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "WorkflowTrigger" DROP CONSTRAINT "WorkflowTrigger_conversationId_fkey";

-- DropForeignKey
ALTER TABLE "WorkflowTrigger" DROP CONSTRAINT "WorkflowTrigger_eventId_fkey";

-- AlterTable
ALTER TABLE "ChatAgent" DROP COLUMN "agentProfileId",
DROP COLUMN "preferredSipTrunkId";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "aud",
DROP COLUMN "confirmationSentAt",
DROP COLUMN "confirmationToken",
DROP COLUMN "emailChange",
DROP COLUMN "emailChangeConfirmStatus",
DROP COLUMN "emailChangeSentAt",
DROP COLUMN "emailChangeTokenCurrent",
DROP COLUMN "emailChangeTokenNew",
DROP COLUMN "invitedAt",
DROP COLUMN "phoneChange",
DROP COLUMN "phoneChangeSentAt",
DROP COLUMN "phoneChangeToken",
DROP COLUMN "reauthenticationSentAt",
DROP COLUMN "reauthenticationToken",
DROP COLUMN "role";

-- AlterTable
ALTER TABLE "VoiceCall" DROP COLUMN "sipInvite";

-- AlterTable
ALTER TABLE "WorkflowTrigger" DROP COLUMN "conversationId",
DROP COLUMN "eventId";

-- DropTable
DROP TABLE "Agent";

-- DropTable
DROP TABLE "AgentProfile";

-- DropTable
DROP TABLE "Alert";

-- DropTable
DROP TABLE "CallCampaign";

-- DropTable
DROP TABLE "CallTask";

-- DropTable
DROP TABLE "ChatPhoneNumber";

-- DropTable
DROP TABLE "ChatSecret";

-- DropTable
DROP TABLE "ChatWebhook";

-- DropTable
DROP TABLE "Conversation";

-- DropTable
DROP TABLE "Dashboard";

-- DropTable
DROP TABLE "Dataset";

-- DropTable
DROP TABLE "DocumentAnnotation";

-- DropTable
DROP TABLE "DocumentChunk";

-- DropTable
DROP TABLE "DocumentComment";

-- DropTable
DROP TABLE "Embedding";

-- DropTable
DROP TABLE "EmbeddingConfig";

-- DropTable
DROP TABLE "Event";

-- DropTable
DROP TABLE "EventParticipant";

-- DropTable
DROP TABLE "EventType";

-- DropTable
DROP TABLE "HealthCheck";

-- DropTable
DROP TABLE "Identity";

-- DropTable
DROP TABLE "IntegrationLog";

-- DropTable
DROP TABLE "Invitation";

-- DropTable
DROP TABLE "KnowledgeSource";

-- DropTable
DROP TABLE "Log";

-- DropTable
DROP TABLE "Message";

-- DropTable
DROP TABLE "MessageAttachment";

-- DropTable
DROP TABLE "MfaFactor";

-- DropTable
DROP TABLE "Notification";

-- DropTable
DROP TABLE "OrganizationConfig";

-- DropTable
DROP TABLE "PromptTemplate";

-- DropTable
DROP TABLE "RagQuery";

-- DropTable
DROP TABLE "RagSession";

-- DropTable
DROP TABLE "SIPTrunk";

-- DropTable
DROP TABLE "ScheduledReport";

-- DropTable
DROP TABLE "ScheduledTask";

-- DropTable
DROP TABLE "Ticket";

-- DropTable
DROP TABLE "VectorIndex";

-- DropTable
DROP TABLE "Visualization";

-- DropTable
DROP TABLE "VoiceCallParticipant";

-- DropTable
DROP TABLE "Widget";

-- DropEnum
DROP TYPE "AgentStatus";

-- DropEnum
DROP TYPE "ChatUserRole";

-- DropEnum
DROP TYPE "ParticipantRole";

-- DropEnum
DROP TYPE "PhoneCapability";

-- DropEnum
DROP TYPE "PhoneProvider";

-- DropEnum
DROP TYPE "TicketPriority";

-- DropEnum
DROP TYPE "TicketStatus";

-- DropEnum
DROP TYPE "WebhookEvent";
