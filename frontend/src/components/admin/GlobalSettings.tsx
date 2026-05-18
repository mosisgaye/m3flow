
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useGlobalSettings } from '@/hooks/useGlobalSettings';
import { GlobalSettings as SettingsType } from '@/types/settings';
import { 
  Settings, 
  Save, 
  RotateCcw, 
  Download, 
  Upload, 
  CheckCircle, 
  Shield, 
  Smartphone, 
  Palette, 
  Zap,
  Eye,
  EyeOff
} from 'lucide-react';

const GlobalSettings = () => {
  const {
    settingsCategories,
    selectedCategory,
    setSelectedCategory,
    isLoading,
    isUpdating,
    updateSetting,
    updateMultipleSettings,
    resetToDefaults,
    exportConfiguration,
    importConfiguration,
    validateConfiguration
  } = useGlobalSettings();

  const [pendingChanges, setPendingChanges] = useState<Record<string, any>>({});
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'system': return Settings;
      case 'security': return Shield;
      case 'communication': return Smartphone;
      case 'ui': return Palette;
      case 'integrations': return Zap;
      default: return Settings;
    }
  };

  const handleInputChange = (setting: SettingsType, value: any) => {
    setPendingChanges(prev => ({
      ...prev,
      [setting.key]: value
    }));
  };

  const handleSavePendingChanges = async () => {
    if (Object.keys(pendingChanges).length > 0) {
      await updateMultipleSettings(pendingChanges);
      setPendingChanges({});
    }
  };

  const handleResetCategory = async () => {
    await resetToDefaults(selectedCategory);
    setPendingChanges({});
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      importConfiguration(file);
    }
  };

  const toggleSecretVisibility = (key: string) => {
    setShowSecrets(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const renderSettingInput = (setting: SettingsType) => {
    const currentValue = pendingChanges[setting.key] ?? setting.value;
    const isSecret = setting.isSecret;
    const showSecret = showSecrets[setting.key];

    switch (setting.type) {
      case 'boolean':
        return (
          <div className="flex items-center space-x-2">
            <Switch
              checked={currentValue}
              onCheckedChange={(checked) => handleInputChange(setting, checked)}
            />
            <Label className="text-sm text-muted-foreground">
              {currentValue ? 'Activé' : 'Désactivé'}
            </Label>
          </div>
        );

      case 'number':
        return (
          <Input
            type="number"
            value={currentValue}
            onChange={(e) => handleInputChange(setting, Number(e.target.value))}
            min={setting.validation?.min}
            max={setting.validation?.max}
          />
        );

      case 'password':
        return (
          <div className="relative">
            <Input
              type={showSecret ? 'text' : 'password'}
              value={currentValue}
              onChange={(e) => handleInputChange(setting, e.target.value)}
              placeholder="••••••••"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
              onClick={() => toggleSecretVisibility(setting.key)}
            >
              {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>
        );

      case 'json':
        return (
          <Textarea
            value={typeof currentValue === 'object' ? JSON.stringify(currentValue, null, 2) : currentValue}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                handleInputChange(setting, parsed);
              } catch {
                handleInputChange(setting, e.target.value);
              }
            }}
            rows={4}
          />
        );

      default:
        if (setting.validation?.options) {
          return (
            <Select
              value={currentValue}
              onValueChange={(value) => handleInputChange(setting, value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {setting.validation.options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        }

        return (
          <Input
            type={isSecret && !showSecret ? 'password' : 'text'}
            value={currentValue}
            onChange={(e) => handleInputChange(setting, e.target.value)}
            pattern={setting.validation?.pattern}
          />
        );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Settings className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Chargement des paramètres...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Paramètres Globaux</h2>
          <p className="text-muted-foreground">
            Configuration système et intégrations
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={validateConfiguration}
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Valider
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={exportConfiguration}
          >
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
          
          <div>
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
              id="import-config"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => document.getElementById('import-config')?.click()}
            >
              <Upload className="h-4 w-4 mr-2" />
              Importer
            </Button>
          </div>
          
          {Object.keys(pendingChanges).length > 0 && (
            <Button
              onClick={handleSavePendingChanges}
              disabled={isUpdating}
            >
              <Save className="h-4 w-4 mr-2" />
              Sauvegarder ({Object.keys(pendingChanges).length})
            </Button>
          )}
        </div>
      </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-5">
          {settingsCategories.map((category) => {
            const IconComponent = getCategoryIcon(category.key);
            return (
              <TabsTrigger key={category.key} value={category.key} className="flex items-center gap-2">
                <IconComponent className="h-4 w-4" />
                {category.label}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {settingsCategories.map((category) => (
          <TabsContent key={category.key} value={category.key} className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {React.createElement(getCategoryIcon(category.key), { className: "h-5 w-5" })}
                      {category.label}
                    </CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </div>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Réinitialiser
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Réinitialiser les paramètres</AlertDialogTitle>
                        <AlertDialogDescription>
                          Êtes-vous sûr de vouloir réinitialiser tous les paramètres de cette catégorie ? 
                          Cette action est irréversible.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={handleResetCategory}>
                          Réinitialiser
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {category.settings.map((setting) => (
                  <div key={setting.key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="flex items-center gap-2">
                          {setting.label}
                          {setting.required && <Badge variant="secondary" className="text-xs">Requis</Badge>}
                          {setting.isSecret && <Badge variant="outline" className="text-xs">Secret</Badge>}
                          {pendingChanges[setting.key] !== undefined && (
                            <Badge variant="default" className="text-xs">Modifié</Badge>
                          )}
                        </Label>
                        {setting.description && (
                          <p className="text-sm text-muted-foreground">{setting.description}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="max-w-md">
                      {renderSettingInput(setting)}
                    </div>
                    
                    {setting.validation && (
                      <div className="text-xs text-muted-foreground">
                        {setting.validation.min && setting.validation.max && (
                          <span>Entre {setting.validation.min} et {setting.validation.max}</span>
                        )}
                        {setting.validation.pattern && (
                          <span>Format: {setting.validation.pattern}</span>
                        )}
                      </div>
                    )}
                    
                    <Separator />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default GlobalSettings;
