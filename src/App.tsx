import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import './App.css';

import api from './api';
import { LoginScreen } from './components/LoginScreen';
import { Sidebar } from './components/Sidebar';
import { MenuTab } from './components/MenuTab';
import { ValidationTab } from './components/ValidationTab';
import { SettingsTab } from './components/SettingsTab';

function App() {
  const [token, setToken] = useState(localStorage.getItem("admin_token"));
  const [activeTab, setActiveTab] = useState<'menus' | 'validation' | 'settings'>('menus');

  // Verify token on mount just in case
  useEffect(() => {
    // Basic verification is handled by axios interceptors intercepting 401s, 
    // but we can trigger a light request if we wanted.
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setToken(null);
  };

  if (!token) {
    return (
      <>
        <Toaster position="top-right" />
        <LoginScreen setToken={setToken} />
      </>
    );
  }

  return (
    <div className="app-layout">
      <Toaster position="top-right" />
      
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        handleLogout={handleLogout} 
      />

      <main className="main-content">
        {activeTab === 'menus' && <MenuTab />}
        {activeTab === 'validation' && <ValidationTab />}
        {activeTab === 'settings' && <SettingsTab />}
      </main>
    </div>
  );
}

export default App;
