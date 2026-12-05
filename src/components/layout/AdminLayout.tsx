import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Menu, Users, ChevronRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
const mobileQuery = '(max-width: 767px)';
function subscribeMobile(callback: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}
export function AdminLayout({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth();
  const mobile = useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia(mobileQuery).matches,
    () => false,
  );
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const expanded = mobile ? mobileOpen : !collapsed;
  const toggleLabel = mobile
    ? mobileOpen
      ? 'Fechar navegação'
      : 'Abrir navegação'
    : collapsed
      ? 'Expandir navegação'
      : 'Recolher navegação';
  return (
    <div className={`admin-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <a href="#main" className="skip-link">
        Ir para o conteúdo
      </a>
      <header className="header">
        <div className="brand">
          <strong>
            HMZ<span> solutions</span>
          </strong>
          <span className="brand-caption">SUPPLY CHAIN</span>
        </div>
        <button
          ref={toggle}
          className="icon-button menu-toggle"
          aria-label={toggleLabel}
          title={toggleLabel}
          aria-expanded={expanded}
          aria-controls="navigation"
          onClick={() => (mobile ? setMobileOpen(!mobileOpen) : setCollapsed(!collapsed))}
        >
          <Menu size={20} />
        </button>
        <span className="header-context">Administração</span>
        <div className="session">
          <span className="session-avatar">AD</span>
          <div>
            <strong>Administrador</strong>
            <span title={session?.email}>{session?.email}</span>
          </div>
        </div>
        <button
          className="icon-button"
          onClick={logout}
          aria-label="Sair da conta"
          title="Sair da conta"
        >
          <LogOut size={19} />
        </button>
      </header>
      <aside
        id="navigation"
        className={`sidebar ${mobileOpen ? 'expanded' : ''}`}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && mobileOpen && mobile) {
            setMobileOpen(false);
            toggle.current?.focus();
          }
        }}
      >
        <p className="eyebrow">GERENCIAMENTO</p>
        <nav aria-label="Navegação principal">
          <Link
            to="/usuarios"
            className="nav-active"
            aria-current="page"
            aria-label="Usuários"
            title={!expanded ? 'Usuários' : undefined}
            onClick={() => {
              if (mobile) {
                setMobileOpen(false);
                document.getElementById('main')?.focus();
              }
            }}
          >
            <Users size={19} />
            <span className="nav-label">Usuários</span>
            <ChevronRight className="nav-chevron" size={15} />
          </Link>
        </nav>
        <div className="sidebar-bottom">
          <span className="status-dot" /> Ambiente demonstrativo
          <span>Desafio Front-end · HMZ Solutions</span>
        </div>
      </aside>
      <main id="main" className="main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
