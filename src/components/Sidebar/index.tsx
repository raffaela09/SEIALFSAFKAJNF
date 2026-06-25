import { Calendar, Search, Settings, LogOut, Cookie } from 'lucide-react';

interface SidebarProps {
  activeTab: 'menus' | 'validation' | 'settings';
  setActiveTab: (tab: 'menus' | 'validation' | 'settings') => void;
  handleLogout: () => void;
}

export function Sidebar({ activeTab, setActiveTab, handleLogout }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1 className="sidebar-title">
          <Cookie size={28} className="title-icon" color="#FFA000" /> biteByte
        </h1>
        <span className="sidebar-subtitle">Painel Admin</span>
      </div>
      
      <nav className="sidebar-nav">
        <button 
          className={`nav-item ${activeTab === 'menus' ? 'active' : ''}`}
          onClick={() => setActiveTab('menus')}
        >
          <Calendar size={20} className="nav-icon" /> Cardápios
        </button>
        <button 
          className={`nav-item ${activeTab === 'validation' ? 'active' : ''}`}
          onClick={() => setActiveTab('validation')}
        >
          <Search size={20} className="nav-icon" /> Validação
        </button>
        <button 
          className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <Settings size={20} className="nav-icon" /> Configurações
        </button>
      </nav>
      
      <div className="sidebar-footer">
        <button className="nav-item btn-logout" onClick={handleLogout}>
          <LogOut size={20} className="nav-icon" /> Sair
        </button>
      </div>
    </aside>
  );
}
