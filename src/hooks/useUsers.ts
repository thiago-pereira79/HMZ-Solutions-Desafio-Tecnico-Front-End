import { useCallback, useEffect, useRef, useState } from 'react';
import { userApi } from '../services/api';
import {
  emptyChanges,
  readChanges,
  reconcile,
  restoreChanges,
  writeChanges,
  type Changes,
} from '../services/reconciliation';
import type { User } from '../types/user';
import type { UserFields } from '../schemas/user';
import { errorMessage } from '../utils/errors';
export function useUsers() {
  const [base, setBase] = useState<User[]>([]);
  const [changes, setChanges] = useState(readChanges);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [storageWarning, setStorageWarning] = useState('');
  const request = useRef<AbortController | null>(null);
  const load = useCallback(() => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    return userApi
      .list(controller.signal)
      .then((users) => {
        if (!controller.signal.aborted) setBase(users);
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setError(errorMessage(e));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
  }, []);
  useEffect(() => {
    void load();
    return () => request.current?.abort();
  }, [load]);
  function reload() {
    setLoading(true);
    setError('');
    return load();
  }
  function commit(next: Changes) {
    if (!writeChanges(next))
      setStorageWarning(
        'Alteração confirmada pela API, mas o navegador não permitiu salvá-la. Ela será mantida apenas nesta tela.',
      );
    setChanges(next);
  }
  async function get(id: string, signal?: AbortSignal) {
    if (changes.deleted.includes(id)) throw new Error('Usuário excluído nesta demonstração.');
    const local = changes.created.find((u) => u.id === id);
    // Newly created records cannot be read from the non-persistent API.
    if (local) return changes.updates[id] || local;
    const remote = await userApi.get(id, signal);
    return changes.updates[id] || remote;
  }
  async function save(user: User | null, fields: UserFields) {
    if (user) {
      await userApi.update(user.id, fields);
      commit({ ...changes, updates: { ...changes.updates, [user.id]: { ...user, ...fields } } });
    } else {
      const created = await userApi.create(fields);
      if (
        reconcile(base, changes).some((u) => u.id === created.id) ||
        changes.deleted.includes(created.id)
      )
        throw new Error('A API gerou um ID já utilizado. Tente criar novamente.');
      commit({ ...changes, created: [created, ...changes.created] });
    }
  }
  async function remove(user: User) {
    await userApi.remove(user.id);
    commit({ ...changes, deleted: [...changes.deleted, user.id] });
  }
  function restore() {
    restoreChanges();
    setChanges(emptyChanges());
    setStorageWarning('');
  }
  return {
    users: reconcile(base, changes),
    loading,
    error,
    storageWarning,
    reload,
    get,
    save,
    remove,
    restore,
  };
}
