import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Layers3 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFields } from '../schemas/user';
import { useAuth } from '../contexts/AuthContext';
import { Field } from '../components/ui/Field';
import { errorMessage } from '../utils/errors';
export function LoginPage() {
  const { session, sessionWarning, login } = useAuth();
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  if (session) return <Navigate to="/usuarios" replace />;
  const submit = handleSubmit(async (fields) => {
    setError('');
    try {
      await login(fields);
    } catch (e) {
      setError(errorMessage(e));
    }
  });
  return (
    <main className="login-layout">
      <section className="institutional" aria-label="HMZ Solutions">
        <div className="login-brand">
          HMZ<span> solutions</span>
        </div>
        <div className="institutional-message">
          <div className="institutional-icon">
            <Layers3 size={28} strokeWidth={1.4} />
          </div>
          <p className="eyebrow">CONEXÕES QUE TRANSFORMAM</p>
          <h1>
            Simplificamos
            <br />
            <span>juntos.</span>
          </h1>
          <p>
            Pessoas conectadas.
            <br />
            Operações mais simples.
          </p>
        </div>
        <footer>
          Supply Chain <span>|</span> Industrial <span>|</span> Systems
        </footer>
      </section>
      <section className="login-area">
        <div className="login-card">
          <span className="tag">PORTAL ADMINISTRATIVO</span>
          <h2>Bem-vindo de volta</h2>
          <p className="muted login-description">Acesse sua conta para gerenciar usuários.</p>
          <form onSubmit={submit} noValidate>
            <Field
              label="E-mail"
              type="email"
              autoComplete="username"
              placeholder="seu.email@empresa.com"
              {...register('email')}
              error={errors.email?.message}
              disabled={isSubmitting}
            />
            <div className="password-field">
              <Field
                label="Senha"
                type={visible ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Digite sua senha"
                {...register('password')}
                error={errors.password?.message}
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="icon-button password-toggle"
                aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
                aria-pressed={visible}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            {sessionWarning && (
              <p className="error-box" role="alert">
                {sessionWarning}
              </p>
            )}
            {error && (
              <p className="error-box" role="alert">
                {error}
              </p>
            )}
            <button className="button primary login-submit" disabled={isSubmitting}>
              {isSubmitting ? 'Entrando…' : 'Entrar'}
              <ArrowRight size={18} />
            </button>
          </form>
          <details className="demo-help">
            <summary>Como acessar a demonstração?</summary>
            <p>
              E-mail: <strong>eve.holt@reqres.in</strong>
              <br />
              Senha pública: <strong>Hmz#26Demo8!</strong>
            </p>
            <p>A autenticação é demonstrativa. Use apenas estas credenciais públicas.</p>
          </details>
          <p className="login-note">
            Desafio técnico Front-end
            <br />
            Integração com a API ReqRes
          </p>
        </div>
        <footer className="login-footer">HMZ Solutions · Gerenciamento de usuários</footer>
      </section>
    </main>
  );
}
