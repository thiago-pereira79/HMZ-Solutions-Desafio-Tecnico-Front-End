import type { Ref } from 'react';
import { Pencil, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import type { User } from '../../types/user';
import { Avatar } from '../ui/Avatar';
export function UsersTable({
  tableRef,
  users,
  page,
  total,
  onPage,
  pageSize,
  onPageSize,
  onEdit,
  loading,
  busy,
}: {
  tableRef?: Ref<HTMLElement>;
  users: User[];
  page: number;
  total: number;
  onPage: (page: number) => void;
  pageSize: number;
  onPageSize: (size: number) => void;
  onEdit: (user: User, trigger: HTMLButtonElement) => void;
  loading: boolean;
  busy: boolean;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <section
      ref={tableRef}
      className="table-card"
      aria-label="Lista de usuários"
      aria-busy={loading}
    >
      <div
        className="table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Tabela de usuários, role horizontalmente em telas pequenas"
      >
        <table>
          <colgroup>
            <col className="col-name" />
            <col className="col-surname" />
            <col className="col-email" />
            <col className="col-id" />
            <col className="col-actions" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Usuário</th>
              <th scope="col">Sobrenome</th>
              <th scope="col">E-mail</th>
              <th scope="col">ID</th>
              <th scope="col" className="align-right">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: pageSize }, (_, i) => (
                  <tr key={i}>
                    <td colSpan={5}>
                      <div className="skeleton" aria-label="Carregando usuários" />
                    </td>
                  </tr>
                ))
              : users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <Avatar user={user} />
                        <strong>{user.first_name}</strong>
                      </div>
                    </td>
                    <td>{user.last_name}</td>
                    <td className="email-cell">{user.email}</td>
                    <td>
                      <span className="id-tag">#{user.id}</span>
                    </td>
                    <td className="align-right">
                      <button
                        className="icon-button edit-button"
                        aria-label={`Editar ${user.first_name} ${user.last_name}`}
                        disabled={busy}
                        onClick={(event) => {
                          event.currentTarget.focus();
                          onEdit(user, event.currentTarget);
                        }}
                      >
                        <Pencil size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      {!loading && users.length === 0 && (
        <div className="empty-state">
          <Users size={32} />
          <h3>Nenhum usuário encontrado</h3>
          <p>Consulte outro ID ou adicione um novo usuário.</p>
        </div>
      )}
      <footer className="pagination">
        <span>
          {loading
            ? 'Carregando…'
            : `${total === 0 ? 0 : (page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} de ${total} usuários`}
        </span>
        <div>
          <label className="page-size">
            Por página
            <select
              aria-label="Registros por página"
              value={pageSize}
              disabled={loading || busy}
              onChange={(event) => onPageSize(Number(event.target.value))}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
            </select>
          </label>
          <button
            className="icon-button"
            aria-label="Página anterior"
            disabled={loading || page <= 1}
            onClick={() => onPage(page - 1)}
          >
            <ChevronLeft size={19} />
          </button>
          <span aria-live="polite">
            {page} / {pages}
          </span>
          <button
            className="icon-button"
            aria-label="Próxima página"
            disabled={loading || page >= pages}
            onClick={() => onPage(page + 1)}
          >
            <ChevronRight size={19} />
          </button>
        </div>
      </footer>
    </section>
  );
}
