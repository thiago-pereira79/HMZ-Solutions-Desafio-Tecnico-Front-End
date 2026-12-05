import { describe, it, expect, vi } from 'vitest';
import { api, userApi } from '../services/api';
import { readChanges, reconcile, writeChanges, emptyChanges } from '../services/reconciliation';
import { errorMessage } from '../utils/errors';
import { AxiosError } from 'axios';
const user = {
  id: '1',
  first_name: 'Ana',
  last_name: 'Silva',
  email: 'ana@example.com',
  avatar: '',
};
describe('Reconciliação', () => {
  it('prioriza alterações confirmadas e remove excluídos', () => {
    const changes = {
      updates: { '1': { ...user, first_name: 'Nova' } },
      created: [{ ...user, id: '3' }],
      deleted: ['2'],
    };
    expect(reconcile([user, { ...user, id: '2' }], changes)).toEqual([
      { ...user, id: '3' },
      { ...user, first_name: 'Nova' },
    ]);
  });
  it('recupera armazenamento inválido e preserva dados válidos', () => {
    localStorage.setItem('hmz.users.v1', 'broken');
    expect(readChanges()).toEqual(emptyChanges());
    writeChanges({ ...emptyChanges(), created: [user] });
    expect(readChanges().created).toEqual([user]);
  });
  it('detecta falha de armazenamento', () => {
    const mock = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(writeChanges(emptyChanges())).toBe(false);
    mock.mockRestore();
  });
});
describe('Contrato HTTP', () => {
  it('lê todas as páginas com per_page=5', async () => {
    const spy = vi
      .spyOn(api, 'get')
      .mockResolvedValueOnce({ data: { data: [user], total: 6, total_pages: 2 } })
      .mockResolvedValueOnce({ data: { data: [{ ...user, id: 6 }], total: 6, total_pages: 2 } });
    expect(await userApi.list()).toHaveLength(2);
    expect(spy).toHaveBeenNthCalledWith(2, '/users', {
      params: { page: 2, per_page: 5 },
      signal: undefined,
    });
    spy.mockRestore();
  });
  it('rejeita resposta de login sem token', async () => {
    const spy = vi.spyOn(api, 'post').mockResolvedValueOnce({ data: {} });
    await expect(userApi.login({ email: user.email, password: 'x' })).rejects.toThrow();
    spy.mockRestore();
  });
  it('distingue falha de rede', () => {
    expect(errorMessage(new AxiosError('Network Error'))).toContain('conectar');
  });
});
