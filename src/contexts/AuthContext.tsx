import { createContext, useContext, useState, type ReactNode } from 'react';
import { z } from 'zod';
import { userApi } from '../services/api';
import type { LoginFields } from '../schemas/user';
const KEY = 'hmz.session';
const sessionSchema = z.object({ token: z.string().min(1), email: z.string().email() });
type Session = z.infer<typeof sessionSchema>;
function readSession(): Session | null {
  try {
    return sessionSchema.parse(JSON.parse(sessionStorage.getItem(KEY) || 'null'));
  } catch {
    return null;
  }
}
const AuthContext = createContext<{
  session: Session | null;
  sessionWarning: string;
  login: (fields: LoginFields) => Promise<void>;
  logout: () => void;
} | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(readSession);
  const [sessionWarning, setSessionWarning] = useState('');
  async function login(fields: LoginFields) {
    const token = await userApi.login(fields);
    const next = { token, email: fields.email };
    try {
      sessionStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* In-memory session remains available if storage is restricted. */
    }
    setSessionWarning('');
    setSession(next);
  }
  function logout() {
    setSession(null);
    setSessionWarning('');
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      try {
        // Invalidates the saved session when removal alone is blocked.
        sessionStorage.setItem(KEY, 'null');
        setSessionWarning(
          'Sessão encerrada. O navegador bloqueou a remoção, mas a sessão salva foi invalidada.',
        );
      } catch {
        setSessionWarning(
          'Sessão encerrada nesta tela. O navegador impediu a limpeza da sessão salva; ela poderá reaparecer ao recarregar. Limpe os dados deste site nas configurações do navegador.',
        );
      }
    }
  }
  return (
    <AuthContext.Provider value={{ session, sessionWarning, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('AuthProvider ausente.');
  return context;
}
