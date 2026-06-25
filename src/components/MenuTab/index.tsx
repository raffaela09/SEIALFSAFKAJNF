import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../api';
import type { MenuItem } from '../../types';

export function MenuTab() {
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

  useEffect(() => {
    fetchMenus();
  }, []);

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
      toast.error(error.response?.data?.detail || "Erro ao salvar cardápio.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (menu: MenuItem) => {
    if(menu.id) setEditingId(menu.id);
    setDate(menu.date);
    setMainDish(menu.main_course || menu.main_dish || "");
    setSideDish(menu.side_dish || "");
    setSalad(menu.salad || "");
    setDessert(menu.dessert || "");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Deseja realmente deletar este cardápio?")) return;
    try {
      await api.delete(`/menu/${id}`);
      toast.success("Cardápio deletado com sucesso!");
      fetchMenus();
    } catch (error) {
      toast.error("Erro ao deletar cardápio.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDate("");
    setMainDish("");
    setSideDish("");
    setSalad("");
    setDessert("");
  };

  // Lógica de Paginação
  const sortedMenus = [...menus].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const totalPages = Math.ceil(sortedMenus.length / ITEMS_PER_PAGE);
  const currentMenus = sortedMenus.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="view-container">
      <header className="view-header">
        <h2>Gerenciamento de Cardápios</h2>
        <p className="subtitle">Cadastre ou edite as refeições servidas diariamente</p>
      </header>

      <div className="view-grid">
        {/* Formulário */}
        <section className="card" style={{ alignSelf: 'start' }}>
          <h3 className="card-title">{editingId ? 'Editar Cardápio' : 'Novo Cardápio'}</h3>
          <form onSubmit={handleMenuSubmit} className="menu-form">
            <div className="form-group">
              <label className="form-label">Data da Refeição</label>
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
                placeholder="Ex: Strogonoff de Frango" 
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

            <div className="view-grid" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Salada</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Ex: Mix de Folhas" 
                  value={salad} 
                  onChange={(e) => setSalad(e.target.value)} 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Sobremesa</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Ex: Gelatina" 
                  value={dessert} 
                  onChange={(e) => setDessert(e.target.value)} 
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn-submit" disabled={loading} style={{ flex: 1 }}>
                {loading ? 'Salvando...' : (editingId ? 'Salvar Edição' : 'Cadastrar')}
              </button>
              {editingId && (
                <button type="button" className="btn-submit" onClick={cancelEdit} style={{ flex: 1, backgroundColor: '#757575' }}>
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Lista de Cardápios */}
        <section className="card">
          <h3 className="card-title">Cardápios Cadastrados</h3>
          {fetchLoading ? (
            <p>Carregando cardápios...</p>
          ) : (
            <div className="menu-list">
              {currentMenus.length > 0 ? (
                currentMenus.map((menu, idx) => {
                  const isPast = new Date(menu.date).setHours(0,0,0,0) < new Date().setHours(0,0,0,0);
                  return (
                  <div key={menu.id || idx} className={`menu-item ${isPast ? 'menu-served' : 'menu-upcoming'}`}>
                    <div className="menu-date-container">
                      <span className="menu-date">{new Date(menu.date).toLocaleDateString('pt-BR')}</span>
                      <div className="menu-actions">
                        <button className="btn-icon btn-edit" onClick={() => handleEdit(menu)}>Editar</button>
                        <button className="btn-icon btn-delete" onClick={() => menu.id && handleDelete(menu.id)}>Excluir</button>
                      </div>
                    </div>
                    <div className="menu-details">
                      <p><strong>Principal:</strong> {menu.main_course || menu.main_dish}</p>
                      <p><strong>Acompanha:</strong> {menu.side_dish}</p>
                      <p><strong>Salada:</strong> {menu.salad}</p>
                      <p><strong>Sobremesa:</strong> {menu.dessert}</p>
                    </div>
                  </div>
                  );
                })
              ) : (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>Nenhum cardápio cadastrado ainda.</p>
              )}

              {/* Paginação */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button 
                    className="btn-page"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => p - 1)}
                  >
                    Anterior
                  </button>
                  <span style={{ alignSelf: 'center', fontWeight: '500' }}>Página {currentPage} de {totalPages}</span>
                  <button 
                    className="btn-page"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => p + 1)}
                  >
                    Próxima
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
