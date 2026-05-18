import { MessageCircle, Phone, Mail, MessageSquare } from 'lucide-react';
import { Conversation, Contact, KnowledgeBase } from '@/types/agent';
import React from 'react';

export const getChannelIcon = (channel: string): React.ReactElement => {
  switch(channel) {
    case 'chat': return React.createElement(MessageCircle);
    case 'phone': return React.createElement(Phone);
    case 'email': return React.createElement(Mail);
    case 'whatsapp': return React.createElement(MessageSquare);
    case 'sms': return React.createElement(MessageCircle);
    default: return React.createElement(MessageCircle);
  }
};

export const getChannelColor = (channel: string) => {
  switch(channel) {
    case 'chat': return 'bg-blue-500';
    case 'phone': return 'bg-green-500';
    case 'email': return 'bg-purple-500';
    case 'whatsapp': return 'bg-emerald-500';
    case 'sms': return 'bg-yellow-500';
    default: return 'bg-gray-500';
  }
};

export const getPriorityColor = (priority: string) => {
  switch(priority) {
    case 'urgent': return 'bg-red-500';
    case 'high': return 'bg-orange-500';
    case 'normal': return 'bg-blue-500';
    case 'low': return 'bg-gray-500';
    default: return 'bg-gray-500';
  }
};

export const getTierColor = (tier: string) => {
  switch(tier) {
    case 'Enterprise': return 'text-blue-400';
    case 'Premium': return 'text-purple-400';
    case 'Standard': return 'text-gray-400';
    default: return 'text-gray-400';
  }
};

export const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// Filter functions
export const getFilteredConversations = (
  conversations: Conversation[],
  searchTerm: string,
  filter: string,
  channelFilter: string,
  priorityFilter: string
) => {
  return conversations.filter(conv => {
    const matchesSearch = conv.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.lastMessage.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.company.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filter === 'all' || 
                         (filter === 'active' && conv.status === 'active') ||
                         (filter === 'waiting' && conv.status === 'waiting') ||
                         (filter === 'resolved' && conv.status === 'resolved') ||
                         (filter === 'mine' && conv.assignedAgent === 'current-agent');
    
    const matchesChannel = channelFilter === 'all' || conv.channel === channelFilter;
    const matchesPriority = priorityFilter === 'all' || conv.priority === priorityFilter;
    
    return matchesSearch && matchesFilter && matchesChannel && matchesPriority;
  });
};

export const getFilteredContacts = (
  contacts: Contact[],
  searchTerm: string,
  category: string
) => {
  return contacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.phone.includes(searchTerm);
    
    const matchesCategory = category === 'all' || 
                           contact.category.toLowerCase() === category;
    
    return matchesSearch && matchesCategory;
  });
};

export const getFilteredKnowledgeBase = (
  knowledgeBase: KnowledgeBase[],
  searchTerm: string,
  category: string
) => {
  return knowledgeBase.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = category === 'all' || 
                           article.category.toLowerCase() === category;
    
    return matchesSearch && matchesCategory;
  });
};
