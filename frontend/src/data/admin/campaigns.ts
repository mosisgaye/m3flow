
import { CampaignTemplate } from '@/types/admin';

export const mockCampaignTemplates: CampaignTemplate[] = [
  {
    id: 1,
    name: 'Prospection Commerciale',
    icon: '📞',
    color: 'blue',
    description: 'Template optimisé pour qualifier prospects',
    type: 'prospection',
    parameters: { script: 'qualification', objections: 'standard' },
    conversionRate: '15-25%',
    duration: '5-8 min'
  },
  {
    id: 2,
    name: 'Satisfaction Client',
    icon: '⭐',
    color: 'green',
    description: 'Enquête satisfaction post-vente',
    type: 'satisfaction',
    parameters: { questionnaire: 'NPS', feedback: 'structured' },
    conversionRate: '60-80%',
    duration: '3-5 min'
  },
  {
    id: 3,
    name: 'Rappels & Relances',
    icon: '⏰',
    color: 'orange',
    description: 'Relance automatique clients',
    type: 'callback',
    parameters: { delays: 'auto', escalation: 'enabled' },
    conversionRate: '35-45%',
    duration: '2-4 min'
  },
  {
    id: 4,
    name: 'Formation & Onboarding',
    icon: '👥',
    color: 'purple',
    description: 'Accompagnement nouveaux clients',
    type: 'onboarding',
    parameters: { checklist: 'onboarding', follow: 'progression' },
    conversionRate: '70-90%',
    duration: '10-15 min'
  }
];
