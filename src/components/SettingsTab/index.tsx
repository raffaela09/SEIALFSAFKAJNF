import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../api';

export function SettingsTab() {
  const [configStartHour, setConfigStartHour] = useState("06:00");
  const [configEndHour, setConfigEndHour] = useState("18:00");
  const [configLoading, setConfigLoading] = useState(false);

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
    fetchConfig();
  }, []);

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

  return (
    <div className="view-container">
      <header className="view-header">
        <h2>Configurações do Sistema</h2>
        <p className="subtitle">Ajuste os horários e parâmetros gerais</p>
      </header>

      <div className="view-grid">
        <section className="card">
          <h3 className="card-title">Horário de Reservas</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Defina o intervalo em que os alunos podem fazer reservas no app.
          </p>

          <form onSubmit={handleConfigSubmit}>
            <div className="form-group">
              <label className="form-label">Horário de Início</label>
              <input 
                type="time" 
                className="form-input" 
                value={configStartHour}
                onChange={(e) => setConfigStartHour(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Horário de Término</label>
              <input 
                type="time" 
                className="form-input" 
                value={configEndHour}
                onChange={(e) => setConfigEndHour(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-submit" disabled={configLoading}>
              {configLoading ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
