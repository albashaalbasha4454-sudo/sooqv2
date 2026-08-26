/**
 * Global Application Context & State Management
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import { AppContextType, ModalType, TabType, Notification } from './types';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [currentModal, setCurrentModal] = useState<ModalType>(null);
  const [modalData, setModalData] = useState<any>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notification, setNotification] = useState<Notification | null>(null);

  const openModal = useCallback((modal: ModalType, data?: any) => {
    setCurrentModal(modal);
    setModalData(data);
  }, []);

  const closeModal = useCallback(() => {
    setCurrentModal(null);
    setModalData(null);
  }, []);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => !prev);
    document.documentElement.classList.toggle('dark');
  }, []);

  const showNotification = useCallback((notif: Notification) => {
    setNotification(notif);
    if (notif.duration) {
      setTimeout(() => setNotification(null), notif.duration);
    }
  }, []);

  const value: AppContextType = {
    activeTab,
    setActiveTab,
    openModal,
    closeModal,
    currentModal,
    modalData,
    isDarkMode,
    toggleDarkMode,
    showNotification,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
