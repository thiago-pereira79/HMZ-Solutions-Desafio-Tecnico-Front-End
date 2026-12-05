import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { AuthProvider } from '../contexts/AuthContext';
import { App } from '../routes/App';
import { userApi } from '../services/api';
import type { User } from '../types/user';
vi.mock('../services/api', () => ({
  userApi: {
    login: vi.fn(),
    list: vi.fn(),
    get: vi.fn(),
    update: vi.fn(),
    create: vi.fn(),
    remove: vi.fn(),
  },
}));
const users = Array.from({ length: 6 }, (_, i) => ({
  id: String(i + 1),
  first_name: `Pessoa${i + 1}`,
  last_name: 'Teste',
  email: `p${i + 1}@example.com`,
  avatar: '',
}));
const storedSession = JSON.stringify({ token: 'demo', email: 'eve.holt@reqres.in' });
function mount() {
  return render(
    <MemoryRouter initialEntries={['/usuarios']}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
}
function deferred() {
  let resolve!: (value: User) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<User>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
async function search(id: string) {
  await userEvent.clear(screen.getByLabelText('Consultar usuário por ID'));
  await userEvent.type(screen.getByLabelText('Consultar usuário por ID'), id);
  await userEvent.click(screen.getByRole('button', { name: 'Consultar' }));
}
beforeEach(() => {
  Object.values(userApi).forEach((method) => vi.mocked(method).mockReset());
  sessionStorage.setItem('hmz.session', storedSession);
  vi.mocked(userApi.list).mockResolvedValue(users);
  vi.mocked(userApi.get).mockImplementation(async (id) => users.find((u) => u.id === id)!);
  vi.mocked(userApi.login).mockResolvedValue('demo');
});
afterEach(() => vi.restoreAllMocks());
it.each(['resolve', 'reject'] as const)('Limpar ignora resposta obsoleta: %s', async (outcome) => {
  const old = deferred();
  vi.mocked(userApi.get).mockReturnValueOnce(old.promise);
  mount();
  await screen.findByText('Pessoa1');
  await search('2');
  const signal = vi.mocked(userApi.get).mock.calls[0][1];
  await userEvent.click(screen.getByRole('button', { name: 'Limpar' }));
  expect(signal?.aborted).toBe(true);
  await act(async () => {
    if (outcome === 'resolve') old.resolve(users[1]);
    else old.reject(new Error('Falha antiga'));
  });
  expect(screen.getByLabelText('Consultar usuário por ID')).toHaveValue('');
  expect(screen.getByText('1–5 de 6 usuários')).toBeVisible();
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByRole('button', { name: 'Consultar' })).toBeEnabled();
});
it('consultas consecutivas ignoram sucesso fora de ordem e preservam loading atual', async () => {
  const first = deferred(),
    second = deferred();
  vi.mocked(userApi.get).mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
  mount();
  await screen.findByText('Pessoa1');
  await search('1');
  await userEvent.click(screen.getByRole('button', { name: 'Limpar' }));
  await search('2');
  await act(async () => first.resolve(users[0]));
  expect(screen.getByRole('button', { name: 'Consultando…' })).toBeDisabled();
  await act(async () => second.resolve(users[1]));
  expect(screen.getByText('1–1 de 1 usuários')).toBeVisible();
  expect(screen.queryByText('Pessoa1')).toBeNull();
  expect(screen.getByText('Pessoa2')).toBeVisible();
});
it('uma falha antiga não sobrescreve consulta nova concluída', async () => {
  const first = deferred();
  vi.mocked(userApi.get).mockReturnValueOnce(first.promise);
  mount();
  await screen.findByText('Pessoa1');
  await search('1');
  await userEvent.click(screen.getByRole('button', { name: 'Limpar' }));
  await search('2');
  await screen.findByText('1–1 de 1 usuários');
  await act(async () => first.reject(new Error('Obsoleta')));
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.getByText('Pessoa2')).toBeVisible();
});
it.each([false, true])(
  'Atualizar cancela consulta e preserva apenas erro atual (falha=%s)',
  async (fails) => {
    const old = deferred();
    vi.mocked(userApi.get).mockReturnValueOnce(old.promise);
    mount();
    await screen.findByText('Pessoa1');
    await search('1');
    if (fails) vi.mocked(userApi.list).mockRejectedValueOnce(new Error('Falha atual da lista'));
    await userEvent.click(screen.getByRole('button', { name: 'Atualizar lista' }));
    await act(async () => old.reject(new Error('Falha antiga')));
    if (fails) expect(await screen.findByRole('alert')).toHaveTextContent('Falha atual da lista');
    else {
      expect(screen.queryByRole('alert')).toBeNull();
      expect(screen.getByText('1–5 de 6 usuários')).toBeVisible();
    }
  },
);
it('remove erro da consulta ao atualizar com sucesso', async () => {
  vi.mocked(userApi.get).mockRejectedValueOnce(new Error('Usuário não encontrado.'));
  mount();
  await screen.findByText('Pessoa1');
  await search('999');
  await screen.findByRole('alert');
  await userEvent.click(screen.getByRole('button', { name: 'Atualizar lista' }));
  await screen.findByText('Pessoa1');
  expect(screen.queryByRole('alert')).toBeNull();
});
it('aborta consulta na desmontagem e ignora resolução posterior', async () => {
  const pending = deferred();
  vi.mocked(userApi.get).mockReturnValueOnce(pending.promise);
  const view = mount();
  await screen.findByText('Pessoa1');
  await search('1');
  const signal = vi.mocked(userApi.get).mock.calls[0][1];
  view.unmount();
  expect(signal?.aborted).toBe(true);
  await act(async () => pending.resolve(users[0]));
  expect(screen.queryByText('Pessoa1')).toBeNull();
});
it('logout invalida sessão por escrita se remoção falhar e não restaura na remontagem', async () => {
  const view = mount();
  await screen.findByText('Pessoa1');
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  await userEvent.click(screen.getByRole('button', { name: 'Sair da conta' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('foi invalidada');
  expect(sessionStorage.getItem('hmz.session')).toBe('null');
  view.unmount();
  mount();
  expect(screen.getByRole('button', { name: 'Entrar' })).toBeVisible();
});
it('logout bloqueia rota e avisa quando remoção e escrita falham', async () => {
  mount();
  await screen.findByText('Pessoa1');
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
    throw new Error('remove');
  });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('write');
  });
  await userEvent.click(screen.getByRole('button', { name: 'Sair da conta' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('poderá reaparecer');
  expect(screen.queryByText('Pessoa1')).toBeNull();
  expect(sessionStorage.getItem('hmz.session')).toBe(storedSession);
});
it('logout remove sessão mesmo quando escrita está bloqueada', async () => {
  mount();
  await screen.findByText('Pessoa1');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('write');
  });
  await userEvent.click(screen.getByRole('button', { name: 'Sair da conta' }));
  expect(sessionStorage.getItem('hmz.session')).toBeNull();
  expect(screen.queryByRole('alert')).toBeNull();
});
it('leitura indisponível falha de forma fechada', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('read');
  });
  mount();
  expect(screen.getByRole('button', { name: 'Entrar' })).toBeVisible();
});
it('sessão em memória permite login/logout quando todo armazenamento falha', async () => {
  for (const method of ['getItem', 'setItem', 'removeItem'] as const)
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error('blocked');
    });
  mount();
  await userEvent.type(screen.getByLabelText('E-mail'), 'eve.holt@reqres.in');
  await userEvent.type(screen.getByLabelText('Senha'), 'Hmz#26Demo8!');
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
  await screen.findByText('Pessoa1');
  await userEvent.click(screen.getByRole('button', { name: 'Sair da conta' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('poderá reaparecer');
  expect(screen.queryByText('Pessoa1')).toBeNull();
});
it('validação inválida não envia consulta e nova consulta limpa erro antigo', async () => {
  mount();
  await screen.findByText('Pessoa1');
  await search('0');
  expect(userApi.get).not.toHaveBeenCalled();
  expect(screen.getByRole('alert')).toBeVisible();
  await search('002');
  expect(screen.queryByRole('alert')).toBeNull();
  expect(userApi.get).toHaveBeenCalledWith('2', expect.any(AbortSignal));
});
