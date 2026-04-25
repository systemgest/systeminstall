import React, { createContext, useContext, useState, useEffect } from 'react';
import { StoreSettings, LicenseInfo } from '../types';

interface ConfigContextType {
  settings: StoreSettings;
  license: LicenseInfo;
  updateSettings: (newSettings: StoreSettings) => void;
  activateLicense: (key: string) => boolean;
  isReady: boolean;
}

const defaultSettings: StoreSettings = {
  name: 'Minha Loja',
  document: '',
  phone: '',
  address: '',
  terminalName: 'CAIXA 01',
  receiptHeader: 'OBRIGADO PELA PREFERÊNCIA',
  receiptFooter: 'SISTEMA VENDAMAIS - V1.0'
};

const ConfigContext = createContext<ConfigContextType | null>(null);

export function ConfigProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [license, setLicense] = useState<LicenseInfo>({ key: '', activated: false });
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const savedSettings = localStorage.getItem('store_settings');
    const savedLicense = localStorage.getItem('license_info');

    if (savedSettings) setSettings(JSON.parse(savedSettings));
    if (savedLicense) setLicense(JSON.parse(savedLicense));
    
    setIsReady(true);
  }, []);

  const updateSettings = (newSettings: StoreSettings) => {
    setSettings(newSettings);
    localStorage.setItem('store_settings', JSON.stringify(newSettings));
  };

  const activateLicense = (key: string) => {
    // Simple validation for demonstration: key must be 'VENDAMAIS-2024'
    if (key === 'VENDAMAIS-2024' || key === 'VENDAMAIS-PRO') {
      const newLicense = { key, activated: true };
      setLicense(newLicense);
      localStorage.setItem('license_info', JSON.stringify(newLicense));
      return true;
    }
    return false;
  };

  return (
    <ConfigContext.Provider value={{ settings, license, updateSettings, activateLicense, isReady }}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const context = useContext(ConfigContext);
  if (!context) throw new Error('useConfig must be used within ConfigProvider');
  return context;
}
