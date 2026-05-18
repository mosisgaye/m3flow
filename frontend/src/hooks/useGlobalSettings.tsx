
import { useState, useEffect } from 'react';
import { settingsService } from '@/services/settingsService';
import { SettingsCategory, GlobalSettings, SystemConfiguration } from '@/types/settings';
import { toast } from '@/hooks/use-toast';

export const useGlobalSettings = () => {
  const [settingsCategories, setSettingsCategories] = useState<SettingsCategory[]>([]);
  const [systemConfig, setSystemConfig] = useState<SystemConfiguration | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('system');

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const [categories, config] = await Promise.all([
        settingsService.getSettingsByCategory(),
        settingsService.getSystemConfiguration()
      ]);
      
      setSettingsCategories(categories);
      setSystemConfig(config);
      console.log('✅ Settings loaded successfully');
    } catch (error) {
      console.error('❌ Failed to load settings:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les paramètres",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateSetting = async (key: string, value: any) => {
    setIsUpdating(true);
    try {
      const updatedSetting = await settingsService.updateSetting(key, value);
      
      // Mettre à jour localement
      setSettingsCategories(prev => 
        prev.map(category => ({
          ...category,
          settings: category.settings.map(setting => 
            setting.key === key ? updatedSetting : setting
          )
        }))
      );

      toast({
        title: "Paramètre mis à jour",
        description: `${updatedSetting.label} a été modifié avec succès.`,
      });

      console.log(`✅ Setting ${key} updated successfully`);
    } catch (error) {
      console.error(`❌ Failed to update setting ${key}:`, error);
      toast({
        title: "Erreur de mise à jour",
        description: "Impossible de modifier le paramètre",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const updateMultipleSettings = async (settings: Record<string, any>) => {
    setIsUpdating(true);
    try {
      const updatedSettings = await settingsService.updateMultipleSettings(settings);
      
      // Recharger les paramètres
      await fetchSettings();

      toast({
        title: "Paramètres mis à jour",
        description: `${Object.keys(settings).length} paramètres ont été modifiés.`,
      });

      console.log('✅ Multiple settings updated successfully');
    } catch (error) {
      console.error('❌ Failed to update multiple settings:', error);
      toast({
        title: "Erreur de mise à jour",
        description: "Impossible de modifier les paramètres",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const resetToDefaults = async (category?: string) => {
    try {
      await settingsService.resetToDefaults(category);
      await fetchSettings();

      toast({
        title: "Paramètres réinitialisés",
        description: category 
          ? `Les paramètres de ${category} ont été réinitialisés.`
          : "Tous les paramètres ont été réinitialisés.",
      });

      console.log(`✅ Settings reset for category: ${category || 'all'}`);
    } catch (error) {
      console.error('❌ Failed to reset settings:', error);
      toast({
        title: "Erreur de réinitialisation",
        description: "Impossible de réinitialiser les paramètres",
        variant: "destructive",
      });
    }
  };

  const exportConfiguration = async () => {
    try {
      const blob = await settingsService.exportConfiguration();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `config-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Configuration exportée",
        description: "Le fichier de configuration a été téléchargé.",
      });

      console.log('✅ Configuration exported successfully');
    } catch (error) {
      console.error('❌ Failed to export configuration:', error);
      toast({
        title: "Erreur d'export",
        description: "Impossible d'exporter la configuration",
        variant: "destructive",
      });
    }
  };

  const importConfiguration = async (file: File) => {
    try {
      await settingsService.importConfiguration(file);
      await fetchSettings();

      toast({
        title: "Configuration importée",
        description: "La configuration a été importée avec succès.",
      });

      console.log('✅ Configuration imported successfully');
    } catch (error) {
      console.error('❌ Failed to import configuration:', error);
      toast({
        title: "Erreur d'import",
        description: "Impossible d'importer la configuration",
        variant: "destructive",
      });
    }
  };

  const validateConfiguration = async () => {
    try {
      const result = await settingsService.validateConfiguration();
      
      if (result.valid) {
        toast({
          title: "Configuration valide",
          description: "Tous les paramètres sont correctement configurés.",
        });
      } else {
        toast({
          title: "Configuration invalide",
          description: `${result.errors.length} erreur(s) détectée(s).`,
          variant: "destructive",
        });
      }

      return result;
    } catch (error) {
      console.error('❌ Failed to validate configuration:', error);
      toast({
        title: "Erreur de validation",
        description: "Impossible de valider la configuration",
        variant: "destructive",
      });
      return { valid: false, errors: ['Erreur de validation'] };
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return {
    // Data
    settingsCategories,
    systemConfig,
    selectedCategory,
    setSelectedCategory,
    
    // Loading states
    isLoading,
    isUpdating,
    
    // Actions
    fetchSettings,
    updateSetting,
    updateMultipleSettings,
    resetToDefaults,
    exportConfiguration,
    importConfiguration,
    validateConfiguration
  };
};
