import { useState, useEffect } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import './App.css';

// Configuração básica do Axios
const api = axios.create({
  baseURL: 'http://localhost:8000', // Servidor interno local
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('admin_token');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

type MenuItem = {
  id?: number;
  date: string;
  main_course?: string;
  main_dish?: string;
  side_dish: string;
  salad: string;
  dessert: string;
};

type HistoryItem = {
  ra: number;
  name: string;
  consumed: boolean;
};

function App() {
  const [token, setToken] = useState(localStorage.getItem("admin_token"));
  const [activeTab, setActiveTab] = useState<'menus' | 'validation' | 'settings'>('menus');

  // Login
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Menus
  const [date, setDate] = useState("");
  const [mainDish, setMainDish] = useState("");
  const [sideDish, setSideDish] = useState("");
  const [salad, setSalad] = useState("");
  const [dessert, setDessert] = useState("");
  const [loading, setLoading] = useState(false);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 3;

  // Configuração
  const [configStartHour, setConfigStartHour] = useState("06:00");
  const [configEndHour, setConfigEndHour] = useState("18:00");
  const [configLoading, setConfigLoading] = useState(false);

  // Validação & Histórico
  const [scanRa, setScanRa] = useState("");
  const [scanStatus, setScanStatus] = useState<"idle" | "success" | "error">("idle");
  const [scanMessage, setScanMessage] = useState("");
  const [scanLoading, setScanLoading] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchHistory = async () => {
    try {
      setHistoryLoading(true);
      const res = await api.get('/marking/today_history');
      setHistory(res.data);
    } catch (err) {
      console.error("Erro ao buscar histórico", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchMenus = async () => {
    try {
      setFetchLoading(true);
      const response = await api.get("/menu/all");
      const menuData = Array.isArray(response.data) ? response.data : [response.data];
      setMenus(menuData);
    } catch (error) {
      console.error("Erro ao buscar cardápios", error);
    } finally {
      setFetchLoading(false);
    }
  };

  const fetchConfig = async () => {
    try {
      const res = await api.get('/config/');
      if(res.data) {
        setConfigStartHour(res.data.start_hour);
        setConfigEndHour(res.data.end_hour);
      }
    } catch (err) {
      console.error("Erro ao buscar configurações", err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchMenus();
      fetchConfig();
      fetchHistory();
    }
  }, [token]);

  // Se a aba mudar para 'validation', recarrega o histórico
  useEffect(() => {
    if (activeTab === 'validation' && token) {
      fetchHistory();
    }
  }, [activeTab, token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoginLoading(true);
      const response = await api.post("/auth/login", { email, password });
      const { access_token } = response.data;
      localStorage.setItem("admin_token", access_token);
      setToken(access_token);
      toast.success("Login realizado com sucesso!");
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Erro ao fazer login");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setToken(null);
  };

  const handleConfigSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setConfigLoading(true);
      await api.put('/config/', { start_hour: configStartHour, end_hour: configEndHour });
      toast.success("Configurações atualizadas!");
    } catch(err: any) {
      toast.error(err.response?.data?.detail || "Erro ao salvar config");
    } finally {
      setConfigLoading(false);
    }
  };

  const handleMenuSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !mainDish) {
      toast.error("Preencha pelo menos a data e o prato principal.");
      return;
    }

    try {
      setLoading(true);
      if (editingId) {
        await api.put(`/menu/${editingId}`, {
          date,
          main_dish: mainDish,
          side_dish: sideDish,
          salad,
          salad_dish: salad, // Just in case backend expects it differently
          dessert,
        });
        toast.success("Cardápio atualizado com sucesso!");
        setEditingId(null);
      } else {
        await api.post("/menu", {
          date,
          main_dish: mainDish,
          side_dish: sideDish,
          salad,
          dessert,
        });
        toast.success("Cardápio cadastrado com sucesso!");
      }
      
      setDate("");
      setMainDish("");
      setSideDish("");
      setSalad("");
      setDessert("");
      fetchMenus();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Erro ao salvar cardápio");
    } finally {
      setLoading(false);
    }
  };

  const handleEditMenu = (menu: MenuItem) => {
    if (menu.id) {
      setEditingId(menu.id);
      setDate(menu.date);
      setMainDish(menu.main_course || menu.main_dish || "");
      setSideDish(menu.side_dish || "");
      setSalad(menu.salad || "");
      setDessert(menu.dessert || "");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDeleteMenu = async (id?: number) => {
    if (!id) return;
    if (!window.confirm("Tem certeza que deseja apagar este cardápio?")) return;

    try {
      await api.delete(`/menu/${id}`);
      toast.success("Cardápio apagado!");
      fetchMenus();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Erro ao apagar cardápio");
    }
  };

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanRa.trim()) return;

    try {
      setScanLoading(true);
      setScanStatus("idle");
      const response = await api.post("/marking/validate", { ra: scanRa.trim() });
      
      setScanStatus("success");
      setScanMessage(response.data.message || `RA ${scanRa} liberado!`);
      setScanRa("");
      fetchHistory(); // Recarrega histórico
    } catch (error: any) {
      setScanStatus("error");
      setScanMessage(error.response?.data?.detail || "Erro: Não reservou ou já retirou.");
      setScanRa("");
    } finally {
      setScanLoading(false);
    }
  };

  const getMenuStatusClass = (menuDate: string) => {
    const today = new Date().toISOString().split('T')[0];
    if (menuDate < today) return 'menu-served';
    return 'menu-upcoming';
  };

  const totalPages = Math.ceil(menus.length / ITEMS_PER_PAGE);
  const currentMenus = menus.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  if (!token) {
    return (
      <>
        <Toaster position="top-right" />
        <div className="login-container">
          <section className="card login-card">
            <h2 className="card-title" style={{ textAlign: 'center' }}>Login Admin</h2>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">E-mail</label>
                <input 
                  type="email" 
                  className="form-input" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Senha</label>
                <input 
                  type="password" 
                  className="form-input" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                />
              </div>
              <button type="submit" className="btn-submit" disabled={loginLoading}>
                {loginLoading ? 'Entrando...' : 'Entrar'}
              </button>
            </form>
          </section>
        </div>
      </>
    );
  }

  return (
    <>
      <Toaster position="top-right" />
      <div className="app-layout">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-header">
            <h1 className="sidebar-title">biteByte</h1>
            <span className="sidebar-subtitle">Painel Admin</span>
          </div>
          
          <nav className="sidebar-nav">
            <button 
              className={`nav-item ${activeTab === 'menus' ? 'active' : ''}`}
              onClick={() => setActiveTab('menus')}
            >
              <span className="nav-icon">📅</span> Cardápios
            </button>
            <button 
              className={`nav-item ${activeTab === 'validation' ? 'active' : ''}`}
              onClick={() => setActiveTab('validation')}
            >
              <span className="nav-icon">🔍</span> Validação
            </button>
            <button 
              className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <span className="nav-icon">⚙️</span> Configurações
            </button>
          </nav>
          
          <div className="sidebar-footer">
            <button className="nav-item btn-logout" onClick={handleLogout}>
              <span className="nav-icon">🚪</span> Sair
            </button>
          </div>
        </aside>

        {/* CONTEÚDO PRINCIPAL */}
        <main className="main-content">
          
          {/* ABA: CARDÁPIOS */}
          {activeTab === 'menus' && (
            <div className="view-container">
              <header className="view-header">
                <h2>Gerenciamento de Cardápios</h2>
                <p>Cadastre e visualize os cardápios oferecidos aos alunos.</p>
              </header>

              <div className="view-grid">
                <section className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 className="card-title" style={{ marginBottom: 0 }}>{editingId ? 'Editar Cardápio' : 'Cadastrar Novo Cardápio'}</h3>
                  </div>
                  <form onSubmit={handleMenuSubmit}>
                    <div className="form-group">
                      <label className="form-label">Data (YYYY-MM-DD)</label>
                      <input 
                        type="date" 
                        className="form-input" 
                        value={date} 
                        onChange={(e) => setDate(e.target.value)} 
                        required 
                      />
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">Prato Principal</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="Ex: Frango Assado" 
                        value={mainDish} 
                        onChange={(e) => setMainDish(e.target.value)} 
                        required 
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Acompanhamento</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="Ex: Arroz e Feijão" 
                        value={sideDish} 
                        onChange={(e) => setSideDish(e.target.value)} 
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Salada</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="Ex: Alface e Tomate" 
                        value={salad} 
                        onChange={(e) => setSalad(e.target.value)} 
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Sobremesa</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="Ex: Fruta da Estação" 
                        value={dessert} 
                        onChange={(e) => setDessert(e.target.value)} 
                      />
                    </div>

                    <button type="submit" className="btn-submit" disabled={loading}>
                      {loading ? 'Salvando...' : (editingId ? 'Atualizar Cardápio' : 'Salvar Cardápio')}
                    </button>
                    {editingId && (
                      <button 
                        type="button" 
                        className="btn-cancel" 
                        onClick={() => {
                          setEditingId(null);
                          setDate("");
                          setMainDish("");
                          setSideDish("");
                          setSalad("");
                          setDessert("");
                        }}
                      >
                        Cancelar Edição
                      </button>
                    )}
                  </form>
                </section>

                <section className="card">
                  <h3 className="card-title">Cardápios Cadastrados</h3>
                  {fetchLoading ? (
                    <p>Carregando...</p>
                  ) : (
                    <div className="menu-list">
                      {currentMenus.map((m, index) => (
                        <div key={m.id || index} className={`menu-item ${getMenuStatusClass(m.date)}`}>
                          <div className="menu-date-container">
                            <div className="menu-date">{m.date}</div>
                            <div className="menu-actions">
                              <button className="btn-icon btn-edit" onClick={() => handleEditMenu(m)}>Editar</button>
                              <button className="btn-icon btn-delete" onClick={() => handleDeleteMenu(m.id)}>Apagar</button>
                            </div>
                          </div>
                          <div className="menu-details">
                            <p><span>Principal:</span> {m.main_course || m.main_dish}</p>
                            {m.side_dish && <p><span>Acompanhamento:</span> {m.side_dish}</p>}
                            {m.salad && <p><span>Salada:</span> {m.salad}</p>}
                            {m.dessert && <p><span>Sobremesa:</span> {m.dessert}</p>}
                          </div>
                        </div>
                      ))}
                      {menus.length === 0 && <p style={{color: 'var(--text-muted)'}}>Nenhum cardápio cadastrado ainda.</p>}

                      {totalPages > 1 && (
                        <div className="pagination">
                          {Array.from({ length: totalPages }).map((_, idx) => (
                            <button
                              key={idx}
                              className={`btn-page ${currentPage === idx + 1 ? 'active' : ''}`}
                              onClick={() => setCurrentPage(idx + 1)}
                            >
                              {idx + 1}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* ABA: VALIDAÇÃO E HISTÓRICO */}
          {activeTab === 'validation' && (
            <div className="view-container">
              <header className="view-header">
                <h2>Validação e Histórico</h2>
                <p>Valide as refeições dos alunos e acompanhe o fluxo do refeitório.</p>
              </header>

              <div className="view-grid">
                {/* Leitor */}
                <section className="card" style={{ alignSelf: 'start' }}>
                  <h3 className="card-title">Leitor de Código de Barras</h3>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                    Passe o leitor de código de barras ou digite o RA manualmente.
                  </p>
                  
                  <form onSubmit={handleScanSubmit}>
                    <input
                      type="text"
                      className="form-input scan-input"
                      autoFocus
                      value={scanRa}
                      onChange={(e) => setScanRa(e.target.value)}
                      placeholder="Aguardando leitura..."
                      disabled={scanLoading}
                    />
                    <button 
                      type="submit" 
                      className="btn-submit" 
                      style={{ marginTop: '15px' }}
                      disabled={scanLoading || !scanRa.trim()}
                    >
                      {scanLoading ? 'Validando...' : 'Confirmar Leitura'}
                    </button>
                  </form>

                  {!scanLoading && scanStatus !== "idle" && (
                    <div className={`feedback-box ${scanStatus === 'success' ? 'feedback-success' : 'feedback-error'}`}>
                      <h4 style={{ margin: 0, fontSize: '1.3rem' }}>
                        {scanStatus === 'success' ? '✅ Sucesso!' : '❌ Ops!'}
                      </h4>
                      <p style={{ marginTop: '10px', fontSize: '1.1rem', fontWeight: 600 }}>{scanMessage}</p>
                    </div>
                  )}
                </section>

                {/* Histórico */}
                <section className="card">
                  <h3 className="card-title">Reservas para Hoje ({new Date().toLocaleDateString('pt-BR')})</h3>
                  <div className="history-summary">
                    <div className="summary-item">
                      <span className="summary-number">{history.length}</span>
                      <span className="summary-label">Total Reservado</span>
                    </div>
                    <div className="summary-item text-success">
                      <span className="summary-number">{history.filter(h => h.consumed).length}</span>
                      <span className="summary-label">Já Retiraram</span>
                    </div>
                    <div className="summary-item text-warning">
                      <span className="summary-number">{history.filter(h => !h.consumed).length}</span>
                      <span className="summary-label">Faltam</span>
                    </div>
                  </div>

                  {historyLoading ? (
                    <p>Carregando histórico...</p>
                  ) : (
                    <div className="history-list">
                      {history.length > 0 ? (
                        <div className="table-responsive">
                          <table className="history-table">
                            <thead>
                              <tr>
                                <th>RA</th>
                                <th>Nome</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {history.map((item, idx) => (
                                <tr key={idx} className={item.consumed ? 'row-consumed' : 'row-pending'}>
                                  <td><strong>{item.ra}</strong></td>
                                  <td>{item.name}</td>
                                  <td className="status-cell">
                                    {item.consumed ? (
                                      <span className="badge badge-success">✅ Consumiu</span>
                                    ) : (
                                      <span className="badge badge-warning">⏳ Pendente</span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>
                          Nenhuma reserva encontrada para hoje.
                        </p>
                      )}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* ABA: CONFIGURAÇÕES */}
          {activeTab === 'settings' && (
            <div className="view-container">
              <header className="view-header">
                <h2>Configurações do Sistema</h2>
                <p>Ajuste os parâmetros de funcionamento do aplicativo móvel.</p>
              </header>

              <section className="card" style={{ maxWidth: '600px' }}>
                <h3 className="card-title" style={{ marginBottom: '1.5rem' }}>Horário de Marcação</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                  Defina o intervalo em que os alunos podem usar o aplicativo para marcar, desmarcar ou alterar suas refeições para o dia seguinte.
                </p>
                <form onSubmit={handleConfigSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Hora de Início (Abertura)</label>
                    <input 
                      type="time" 
                      className="form-input" 
                      value={configStartHour} 
                      onChange={(e) => setConfigStartHour(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Hora de Fim (Encerramento)</label>
                    <input 
                      type="time" 
                      className="form-input" 
                      value={configEndHour} 
                      onChange={(e) => setConfigEndHour(e.target.value)} 
                      required 
                    />
                  </div>
                  <button type="submit" className="btn-submit" disabled={configLoading}>
                    {configLoading ? 'Salvando...' : 'Salvar Horários'}
                  </button>
                </form>
              </section>
            </div>
          )}

        </main>
      </div>
    </>
  );
}

export default App;
