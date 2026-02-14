import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { GatewayConfig } from '../types';
import { DEFAULT_API_URL } from '../constants';

interface SettingsContextType {
  config: GatewayConfig;
  updateConfig: (newConfig: Partial<GatewayConfig>) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

// Explicitly type the component as React.FC to correctly handle children props in strict mode
export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<GatewayConfig>({
    baseUrl: DEFAULT_API_URL,
  });

  useEffect(() => {
    const savedConfig = localStorage.getItem('ayasya_config');
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig));
    }
  }, []);

  const updateConfig = (newConfig: Partial<GatewayConfig>) => {
    setConfig(prev => {
      const updated = { ...prev, ...newConfig };
      localStorage.setItem('ayasya_config', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <SettingsContext.Provider value={{ config, updateConfig }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};