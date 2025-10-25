import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, setAuth } from '../api/client';

type User = { id: number; nombre: string; email: string; rol: string };

type AuthCtx = {
  user?: User;
  role?: string;
  token?: string;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const Ctx = createContext<AuthCtx>({} as any);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | undefined>();
  const [user, setUser] = useState<User | undefined>();
  const [role, setRole] = useState<string | undefined>();

  useEffect(() => {
    const t = localStorage.getItem('token') || undefined;
    const u = localStorage.getItem('user');
    const r = localStorage.getItem('role') || undefined;
    if (t) {
      setToken(t); setAuth(t);
      if (u) setUser(JSON.parse(u));
      if (r) setRole(r);
    }
  }, []);

  async function login(email: string, password: string) {
    const res = await api.post('/api/auth/login', { email, password });
    const { token, user, role } = res.data.data;
    
    setToken(token); 
    setRole(role); 
    setUser(user);
    setAuth(token);
    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    localStorage.setItem('user', JSON.stringify(user));
  }

  function logout() {
    setToken(undefined); setRole(undefined); setUser(undefined);
    setAuth(undefined);
    localStorage.clear();
  }

  return <Ctx.Provider value={{ user, role, token, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() { return useContext(Ctx); }
