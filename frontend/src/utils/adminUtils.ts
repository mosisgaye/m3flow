
export const getStatusColor = (status: string) => {
  switch (status) {
    case 'operational': return 'text-green-400';
    case 'degraded': return 'text-orange-400';
    case 'down': return 'text-red-400';
    default: return 'text-gray-400';
  }
};

export const getStatusText = (status: string) => {
  switch (status) {
    case 'operational': return 'Système Opérationnel';
    case 'degraded': return 'Système Dégradé';
    case 'down': return 'Système Hors Service';
    default: return 'Statut Inconnu';
  }
};

export const getMetricTrendColor = (trend: string) => {
  switch (trend) {
    case 'up': return 'text-green-400';
    case 'down': return 'text-red-400';
    case 'stable': return 'text-gray-400';
    default: return 'text-gray-400';
  }
};

export const getUsageColor = (usage: number) => {
  if (usage > 85) return 'text-red-400';
  if (usage > 70) return 'text-orange-400';
  return 'text-green-400';
};

export const formatBytes = (bytes: number) => {
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  if (bytes === 0) return '0 B';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

export const formatUptime = (percentage: string) => {
  return `${percentage} disponibilité`;
};
