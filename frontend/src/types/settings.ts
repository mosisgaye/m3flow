
export interface GlobalSettings {
  id: string;
  category: 'system' | 'communication' | 'security' | 'integrations' | 'ui';
  key: string;
  value: string | number | boolean;
  type: 'string' | 'number' | 'boolean' | 'json' | 'password';
  label: string;
  description: string;
  required: boolean;
  defaultValue?: any;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    options?: string[];
  };
  isSecret: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface SettingsCategory {
  key: string;
  label: string;
  icon: string;
  description: string;
  settings: GlobalSettings[];
}

export interface SystemConfiguration {
  // Système
  APP_NAME: string;
  APP_VERSION: string;
  ENVIRONMENT: 'development' | 'staging' | 'production';
  DEBUG_MODE: boolean;
  MAINTENANCE_MODE: boolean;
  
  // Communication
  DEFAULT_LANGUAGE: string;
  TIMEZONE: string;
  DATE_FORMAT: string;
  PHONE_COUNTRY_CODE: string;
  EMAIL_FROM: string;
  
  // Sécurité
  SESSION_TIMEOUT: number;
  PASSWORD_MIN_LENGTH: number;
  MAX_LOGIN_ATTEMPTS: number;
  TWO_FACTOR_REQUIRED: boolean;
  
  // Intégrations
  VONAGE_API_KEY?: string;
  VONAGE_API_SECRET?: string;
  OPENAI_API_KEY?: string;
  STRIPE_PUBLISHABLE_KEY?: string;
  STRIPE_SECRET_KEY?: string;
  
  // Interface
  THEME_MODE: 'light' | 'dark' | 'auto';
  PRIMARY_COLOR: string;
  LOGO_URL?: string;
  COMPANY_NAME: string;
  
  // Fonctionnalités
  ENABLE_RECORDING: boolean;
  ENABLE_AI_SUGGESTIONS: boolean;
  ENABLE_AUTO_DIALER: boolean;
  MAX_CONCURRENT_CALLS: number;
}
