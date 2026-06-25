import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../api';
import type { HistoryItem } from '../../types';

export function ValidationTab() {
  const [scanRa, setScanRa] = useState("");
  const [scanStatus, setScanStatus] = useState<"idle" | "success" | "warning" | "error">("idle");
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

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanRa.trim()) return;

    try {
      setScanLoading(true);
      setScanStatus("idle");
      const response = await api.post("/marking/validate", { ra: scanRa.trim() });
      
      if (response.data.warning) {
        setScanStatus("warning");
      } else {
        setScanStatus("success");
      }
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

  return (
    <div className="view-container">
      <header className="view-header">
        <h2>Validação de Catraca</h2>
        <p className="subtitle">Valide os alunos na fila e visualize as estatísticas do dia</p>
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
            <div className={`feedback-box ${scanStatus === 'success' ? 'feedback-success' : scanStatus === 'warning' ? 'feedback-warning' : 'feedback-error'}`}>
              <h4 style={{ margin: 0, fontSize: '1.3rem' }}>
                {scanStatus === 'success' ? '✅ Sucesso!' : scanStatus === 'warning' ? '⚠️ Atenção!' : '❌ Ops!'}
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
              <span className="summary-number">{history.filter(h => h.presence).length}</span>
              <span className="summary-label">Total Reservado</span>
            </div>
            <div className="summary-item text-success">
              <span className="summary-number">{history.filter(h => h.consumed).length}</span>
              <span className="summary-label">Total Retirado</span>
            </div>
            <div className="summary-item text-warning">
              <span className="summary-number">{history.filter(h => h.presence && !h.consumed).length}</span>
              <span className="summary-label">Faltam (Reservados)</span>
            </div>
            <div className="summary-item" style={{ color: '#f57f17' }}>
              <span className="summary-number">{history.filter(h => !h.presence && h.consumed).length}</span>
              <span className="summary-label">Extras (Sem Reserva)</span>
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
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((item, idx) => (
                        <tr key={idx} className={item.consumed ? 'row-consumed' : 'row-pending'}>
                          <td><strong>{item.ra}</strong></td>
                          <td className="status-cell">
                            {item.consumed ? (
                              item.presence ? (
                                <span className="badge badge-success">✅ Consumiu</span>
                              ) : (
                                <span className="badge" style={{ backgroundColor: '#fff8e1', color: '#f57f17', border: '1px solid #ffecb3' }}>⚠️ Sem Reserva</span>
                              )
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
  );
}
