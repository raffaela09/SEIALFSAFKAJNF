import React, { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api';

interface LoginScreenProps {
  setToken: (token: string) => void;
}

export function LoginScreen({ setToken }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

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

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Administração</h2>
        <p className="login-subtitle">Entre com suas credenciais para gerenciar o RU</p>
        
        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label className="form-label">E-mail Institucional</label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="admin@ifsp.edu.br"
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
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-submit" disabled={loginLoading}>
            {loginLoading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
