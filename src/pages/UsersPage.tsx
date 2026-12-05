import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Plus, Search, RotateCcw, Info, RefreshCw } from 'lucide-react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { UsersTable } from '../components/users/UsersTable';
import { UserForm } from '../components/users/UserForm';
import { ConfirmDialog } from '../components/ui/Dialog';
import { useUsers } from '../hooks/useUsers';
import type { User } from '../types/user';
import { userIdSchema, type UserFields } from '../schemas/user';
import { errorMessage } from '../utils/errors';
export function UsersPage() {
  const data = useUsers();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<User | null | undefined>(undefined);
  const [editing, setEditing] = useState<User | null | undefined>(undefined);
  const [formTrigger, setFormTrigger] = useState<HTMLElement | null>(null);
  const [deleting, setDeleting] = useState<User | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const tableRef = useRef<HTMLElement>(null);
  const newUserRef = useRef<HTMLButtonElement>(null);
  const focusAfterDelete = useRef<{ index: number; page: number } | null>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const filtered =
    result === undefined
      ? data.users
      : result === null
        ? []
        : data.users.filter((u) => u.id === result.id).length
          ? data.users.filter((u) => u.id === result.id)
          : [result];
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  useEffect(() => {
    const pending = focusAfterDelete.current;
    if (!pending || deleting || editing !== undefined) return;
    focusAfterDelete.current = null;
    const actions = tableRef.current?.querySelectorAll<HTMLButtonElement>('tbody button');
    const index = pending.page === currentPage ? pending.index : (actions?.length ?? 0) - 1;
    const target = actions?.[Math.min(index, actions.length - 1)] ?? newUserRef.current;
    target?.focus({ preventScroll: true });
    if (target) {
      const rect = target.getBoundingClientRect();
      if (
        rect.top < 84 ||
        rect.bottom > window.innerHeight ||
        rect.left < 0 ||
        rect.right > window.innerWidth
      )
        target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [currentPage, deleting, editing]);
  function clearSearch() {
    controller.current?.abort();
    controller.current = null;
    setBusy(false);
    setResult(undefined);
    setQuery('');
    setError('');
    setPage(1);
  }
  function refresh() {
    clearSearch();
    void data.reload();
  }
  async function edit(user: User, trigger: HTMLElement) {
    setFormTrigger(trigger);
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    setBusy(true);
    setError('');
    try {
      const found = await data.get(user.id, request.signal);
      if (!request.signal.aborted) setEditing(found);
    } catch (e) {
      if (!request.signal.aborted) setError(errorMessage(e));
    } finally {
      if (!request.signal.aborted) setBusy(false);
    }
  }
  async function search(event: FormEvent) {
    event.preventDefault();
    if (!query.trim()) {
      clearSearch();
      return;
    }
    const id = userIdSchema.safeParse(query.trim());
    if (!id.success) {
      setError('Informe um ID numérico válido.');
      return;
    }
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    setBusy(true);
    setError('');
    try {
      const user = await data.get(id.data, request.signal);
      if (!request.signal.aborted) {
        setResult(user);
        setPage(1);
      }
    } catch (e) {
      if (!request.signal.aborted) {
        setResult(null);
        setError(errorMessage(e));
      }
    } finally {
      if (!request.signal.aborted) setBusy(false);
    }
  }
  async function save(user: User | null, fields: UserFields) {
    await data.save(user, fields);
    setNotice(user ? 'Usuário atualizado com sucesso.' : 'Usuário criado com sucesso.');
    if (result?.id === user?.id && user) setResult({ ...user, ...fields });
    if (!user) {
      setResult(undefined);
      setQuery('');
      setPage(1);
    }
  }
  async function remove() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError('');
    try {
      await data.remove(deleting);
      focusAfterDelete.current = {
        index: filtered
          .slice((currentPage - 1) * pageSize, currentPage * pageSize)
          .findIndex((user) => user.id === deleting.id),
        page: currentPage,
      };
      if (result?.id === deleting.id) setResult(null);
      setDeleting(null);
      setEditing(undefined);
      setNotice('Usuário excluído com sucesso.');
    } catch (e) {
      setDeleteError(errorMessage(e));
    } finally {
      setDeleteBusy(false);
    }
  }
  return (
    <AdminLayout>
      <div className="page-heading">
        <div>
          <div className="heading-title">
            <h1>Usuários</h1>
            <span className="count-badge">{data.loading ? '…' : data.users.length}</span>
          </div>
          <p className="muted">Gerencie as pessoas que fazem parte da sua operação.</p>
        </div>
        <button
          ref={newUserRef}
          className="button primary"
          disabled={data.loading || !!data.error || busy}
          onClick={(event) => {
            setFormTrigger(event.currentTarget);
            setEditing(null);
          }}
        >
          <Plus size={18} />
          Novo usuário
        </button>
      </div>
      <div className="toolbar">
        <form className="search-form" onSubmit={search}>
          <div className="search-input">
            <Search size={18} />
            <label className="sr-only" htmlFor="user-id">
              Consultar usuário por ID
            </label>
            <input
              id="user-id"
              inputMode="numeric"
              placeholder="Consultar usuário por ID"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={busy}
            />
          </div>
          <button className="button secondary" disabled={busy || data.loading}>
            {busy ? 'Consultando…' : 'Consultar'}
          </button>
          {(result !== undefined || busy) && (
            <button type="button" className="button ghost" onClick={clearSearch}>
              Limpar
            </button>
          )}
        </form>
        <button
          className="icon-button"
          aria-label="Atualizar lista"
          disabled={data.loading}
          onClick={refresh}
        >
          <RefreshCw size={18} />
        </button>
      </div>
      {notice && (
        <div role="status" className="success-box">
          {notice}
          <button aria-label="Fechar mensagem" onClick={() => setNotice('')}>
            ×
          </button>
        </div>
      )}
      {(error || data.error) && (
        <div className="error-box" role="alert">
          {error || data.error}
          {data.error && (
            <button className="button secondary" onClick={refresh}>
              Tentar novamente
            </button>
          )}
        </div>
      )}
      {data.storageWarning && (
        <p className="error-box" role="alert">
          {data.storageWarning}
        </p>
      )}
      <UsersTable
        tableRef={tableRef}
        users={filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
        total={filtered.length}
        page={currentPage}
        onPage={setPage}
        pageSize={pageSize}
        onPageSize={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        onEdit={(u, trigger) => void edit(u, trigger)}
        loading={data.loading}
        busy={busy}
      />
      <div className="demo-banner">
        <Info size={18} />
        <p>
          <strong>Ambiente de demonstração</strong>
          <span>Alterações confirmadas pela API são salvas apenas neste navegador.</span>
        </p>
        <button
          className="button ghost"
          disabled={busy || data.loading}
          onClick={() => setRestoring(true)}
        >
          <RotateCcw size={15} />
          Restaurar dados
        </button>
      </div>
      {editing !== undefined && (
        <UserForm
          user={editing}
          returnFocus={formTrigger}
          save={save}
          onClose={() => setEditing(undefined)}
          onDelete={(user) => {
            setDeleteError('');
            setDeleting(user);
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Excluir usuário?"
          confirm="Excluir usuário"
          danger
          busy={deleteBusy}
          error={deleteError}
          onClose={() => setDeleting(null)}
          onConfirm={() => void remove()}
        >
          Você está prestes a excluir{' '}
          <strong>
            {deleting.first_name} {deleting.last_name}
          </strong>{' '}
          (ID #{deleting.id}). A exclusão será aplicada à demonstração local.
        </ConfirmDialog>
      )}
      {restoring && (
        <ConfirmDialog
          title="Restaurar dados originais?"
          confirm="Restaurar dados"
          onClose={() => setRestoring(false)}
          onConfirm={() => {
            try {
              data.restore();
              setResult(undefined);
              setQuery('');
              setPage(1);
              setRestoring(false);
              setNotice('Dados originais restaurados.');
            } catch {
              setRestoring(false);
              setError('O navegador não permitiu restaurar os dados locais.');
            }
          }}
        >
          Todas as criações, edições e exclusões locais serão descartadas. Os dados do servidor não
          serão alterados.
        </ConfirmDialog>
      )}
    </AdminLayout>
  );
}
