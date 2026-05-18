
export const getAgentStatusColor = (status: string) => {
  switch(status) {
    case 'available': return 'bg-green-500';
    case 'busy': return 'bg-orange-500';
    case 'break': return 'bg-yellow-500';
    case 'offline': return 'bg-gray-500';
    default: return 'bg-gray-500';
  }
};

export const getAgentStatusText = (status: string) => {
  switch(status) {
    case 'available': return 'Disponible';
    case 'busy': return 'Occupé';
    case 'break': return 'Pause';
    case 'offline': return 'Hors ligne';
    default: return 'Inconnu';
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

export const getChannelIcon = (channel: string) => {
  const icons = {
    'chat': '💬',
    'phone': '📞',
    'email': '📧',
    'whatsapp': '💚',
    'sms': '📱'
  };
  return icons[channel as keyof typeof icons] || '💬';
};

export const formatDuration = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m ${secs}s`;
};

export const calculateSLAStatus = (remaining: string) => {
  const minutes = parseInt(remaining);
  if (minutes <= 5) return 'critical';
  if (minutes <= 15) return 'warning';
  return 'normal';
};

export const getSLAColor = (status: string) => {
  switch(status) {
    case 'critical': return 'text-red-400';
    case 'warning': return 'text-orange-400';
    case 'normal': return 'text-green-400';
    default: return 'text-gray-400';
  }
};
