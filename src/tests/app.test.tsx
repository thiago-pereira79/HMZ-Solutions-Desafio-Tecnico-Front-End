import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthProvider } from '../contexts/AuthContext';
import { App } from '../routes/App';
import { userApi } from '../services/api';
import { readChanges } from '../services/reconciliation';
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
const users = Array.from({ length: 12 }, (_, i) => ({
  id: String(i + 1),
  first_name: `Pessoa${i + 1}`,
  last_name: 'Teste',
  email: `p${i + 1}@example.com`,
  avatar: '',
}));
function mount(auth = true, path = '/usuarios') {
  if (auth)
    sessionStorage.setItem(
      'hmz.session',
      JSON.stringify({ token: 'test-only', email: 'eve.holt@reqres.in' }),
    );
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
}
beforeEach(() => {
  vi.mocked(userApi.list).mockResolvedValue(users);
  vi.mocked(userApi.get).mockImplementation(async (id) => users.find((u) => u.id === id)!);
  vi.mocked(userApi.login).mockResolvedValue('test-token');
  vi.mocked(userApi.update).mockResolvedValue(undefined);
  vi.mocked(userApi.remove).mockResolvedValue(undefined);
});
async function openFirst() {
  await userEvent.click(await screen.findByRole('button', { name: 'Editar Pessoa1 Teste' }));
  return screen.findByRole('dialog', { name: 'Editar usuário' });
}
describe('Autenticação', () => {
  it('protege rotas e valida campos obrigatórios', async () => {
    mount(false);
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('Informe o e-mail.')).toBeVisible();
    expect(screen.getByText('Informe a senha.')).toBeVisible();
    expect(userApi.login).not.toHaveBeenCalled();
  });
  it('efetua login e logout sem persistir a senha', async () => {
    mount(false);
    await userEvent.type(screen.getByLabelText('E-mail'), 'eve.holt@reqres.in');
    await userEvent.type(screen.getByLabelText('Senha'), 'Hmz#26Demo8!');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByText('Pessoa1')).toBeVisible();
    expect(sessionStorage.getItem('hmz.session')).not.toContain('Hmz#26Demo8!');
    await userEvent.click(screen.getByRole('button', { name: 'Sair da conta' }));
    expect(screen.getByRole('heading', { name: 'Bem-vindo de volta' })).toBeVisible();
    expect(sessionStorage.getItem('hmz.session')).toBeNull();
  });
  it('mostra falha de login', async () => {
    vi.mocked(userApi.login).mockRejectedValueOnce(new Error('Credenciais inválidas.'));
    mount(false);
    await userEvent.type(screen.getByLabelText('E-mail'), 'bad@example.com');
    await userEvent.type(screen.getByLabelText('Senha'), 'bad');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciais inválidas.');
    expect(sessionStorage.getItem('hmz.session')).toBeNull();
  });
});
describe('Usuários', () => {
  it('lista cinco registros e pagina', async () => {
    mount();
    expect(await screen.findByText('Pessoa1')).toBeVisible();
    expect(screen.queryByText('Pessoa6')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Próxima página' }));
    expect(screen.getByText('Pessoa6')).toBeVisible();
    expect(screen.queryByText('Pessoa1')).not.toBeInTheDocument();
  });
  it('consulta por ID e limpa a consulta', async () => {
    mount();
    await screen.findByText('Pessoa1');
    await userEvent.type(screen.getByLabelText('Consultar usuário por ID'), '8');
    await userEvent.click(screen.getByRole('button', { name: 'Consultar' }));
    expect(await screen.findByText('Pessoa8')).toBeVisible();
    expect(userApi.get).toHaveBeenCalledWith('8', expect.any(AbortSignal));
    await userEvent.click(screen.getByRole('button', { name: 'Limpar' }));
    expect(screen.getByText('Pessoa1')).toBeVisible();
  });
  it('edita apenas após confirmação da API e preserva ao recarregar', async () => {
    const view = mount();
    const modal = await openFirst();
    await userEvent.clear(within(modal).getByLabelText('Nome'));
    await userEvent.type(within(modal).getByLabelText('Nome'), 'Atualizado');
    await userEvent.click(within(modal).getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByText('Atualizado')).toBeVisible();
    expect(readChanges().updates['1'].first_name).toBe('Atualizado');
    view.unmount();
    mount();
    expect(await screen.findByText('Atualizado')).toBeVisible();
  });
  it('não modifica os dados se PUT falhar', async () => {
    vi.mocked(userApi.update).mockRejectedValueOnce(new Error('Falha de rede.'));
    mount();
    const modal = await openFirst();
    await userEvent.type(within(modal).getByLabelText('Nome'), 'X');
    await userEvent.click(within(modal).getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Falha de rede.');
    expect(readChanges().updates).toEqual({});
  });
  it('confirma descarte e permite voltar ao formulário', async () => {
    mount();
    const modal = await openFirst();
    await userEvent.type(within(modal).getByLabelText('Nome'), 'X');
    await userEvent.click(within(modal).getByRole('button', { name: 'Cancelar' }));
    const confirm = screen.getByRole('dialog', { name: 'Descartar alterações?' });
    await userEvent.click(within(confirm).getByRole('button', { name: 'Cancelar' }));
    expect(within(modal).getByLabelText('Nome')).toHaveValue('Pessoa1X');
    await userEvent.click(within(modal).getByRole('button', { name: 'Cancelar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(userApi.update).not.toHaveBeenCalled();
  });
  it('cancela exclusão e exige confirmação explícita', async () => {
    mount();
    const modal = await openFirst();
    await userEvent.click(within(modal).getByRole('button', { name: 'Excluir' }));
    let confirm = screen.getByRole('dialog', { name: 'Excluir usuário?' });
    await userEvent.click(within(confirm).getByRole('button', { name: 'Cancelar' }));
    expect(userApi.remove).not.toHaveBeenCalled();
    await userEvent.click(within(modal).getByRole('button', { name: 'Excluir' }));
    confirm = screen.getByRole('dialog', { name: 'Excluir usuário?' });
    await userEvent.click(within(confirm).getByRole('button', { name: 'Excluir usuário' }));
    await waitFor(() => expect(screen.queryByText('Pessoa1')).not.toBeInTheDocument());
    expect(screen.getByText('Pessoa6')).toBeVisible();
    expect(readChanges().deleted).toEqual(['1']);
  });
  it('mantém registro quando DELETE falha', async () => {
    vi.mocked(userApi.remove).mockRejectedValueOnce(new Error('Falha ao excluir.'));
    mount();
    const modal = await openFirst();
    await userEvent.click(within(modal).getByRole('button', { name: 'Excluir' }));
    await userEvent.click(screen.getByRole('button', { name: 'Excluir usuário' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Falha ao excluir.');
    expect(readChanges().deleted).toEqual([]);
  });
  it('cria e restaura dados', async () => {
    vi.mocked(userApi.create).mockResolvedValueOnce({ ...users[0], id: '99', first_name: 'Nova' });
    mount();
    await screen.findByText('Pessoa1');
    await userEvent.click(screen.getByRole('button', { name: 'Novo usuário' }));
    await userEvent.type(screen.getByLabelText('Nome'), 'Nova');
    await userEvent.type(screen.getByLabelText('Sobrenome'), 'Teste');
    await userEvent.type(screen.getByLabelText('E-mail'), 'p1@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByText('Nova')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Restaurar dados' }));
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Restaurar dados' }),
    );
    expect(screen.queryByText('Nova')).not.toBeInTheDocument();
  });
  it('mostra estado vazio', async () => {
    vi.mocked(userApi.list).mockResolvedValueOnce([]);
    mount();
    expect(await screen.findByText('Nenhum usuário encontrado')).toBeVisible();
  });
  it('mostra falha de rede e permite tentar novamente', async () => {
    vi.mocked(userApi.list).mockRejectedValueOnce(new Error('Rede indisponível.'));
    mount();
    expect(await screen.findByRole('alert')).toHaveTextContent('Rede indisponível.');
    await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(await screen.findByText('Pessoa1')).toBeVisible();
  });
});

describe('Refinamentos de paginação', () => {
  it.each([5, 10, 25])(
    'recompõe a última página após excluir com %i registros por página',
    async (size) => {
      const many = Array.from({ length: 26 }, (_, i) => ({
        ...users[0],
        id: String(i + 1),
        first_name: `Pessoa${i + 1}`,
      }));
      vi.mocked(userApi.list).mockResolvedValueOnce(many);
      vi.mocked(userApi.get).mockImplementation(async (id) => many.find((u) => u.id === id)!);
      mount();
      await screen.findByText('Pessoa1');
      await userEvent.selectOptions(screen.getByLabelText('Registros por página'), String(size));
      for (let n = 1; n < Math.ceil(26 / size); n++)
        await userEvent.click(screen.getByRole('button', { name: 'Próxima página' }));
      await userEvent.click(screen.getByRole('button', { name: 'Editar Pessoa26 Teste' }));
      await userEvent.click(
        within(await screen.findByRole('dialog', { name: 'Editar usuário' })).getByRole('button', {
          name: 'Excluir',
        }),
      );
      await userEvent.click(
        within(screen.getByRole('dialog', { name: 'Excluir usuário?' })).getByRole('button', {
          name: 'Excluir usuário',
        }),
      );
      expect(
        await screen.findByText(`${(Math.ceil(25 / size) - 1) * size + 1}–25 de 25 usuários`),
      ).toBeVisible();
      expect(screen.getByRole('button', { name: 'Próxima página' })).toBeDisabled();
      expect(screen.getByLabelText('Registros por página')).toHaveValue(String(size));
    },
  );
  it('volta à primeira página ao mudar o tamanho e mantém o tamanho ao criar', async () => {
    vi.mocked(userApi.create).mockResolvedValueOnce({ ...users[0], id: '99', first_name: 'Nova' });
    mount();
    await screen.findByText('Pessoa1');
    await userEvent.click(screen.getByRole('button', { name: 'Próxima página' }));
    await userEvent.selectOptions(screen.getByLabelText('Registros por página'), '10');
    expect(screen.getByText('1–10 de 12 usuários')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Novo usuário' }));
    await userEvent.type(screen.getByLabelText('Nome'), 'Nova');
    await userEvent.type(screen.getByLabelText('Sobrenome'), 'Teste');
    await userEvent.type(screen.getByLabelText('E-mail'), 'p1@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByText('1–10 de 13 usuários')).toBeVisible();
    expect(screen.getByLabelText('Registros por página')).toHaveValue('10');
    await userEvent.type(screen.getByLabelText('Consultar usuário por ID'), '99');
    await userEvent.click(screen.getByRole('button', { name: 'Consultar' }));
    expect(await screen.findByText('1–1 de 1 usuários')).toBeVisible();
    expect(userApi.get).not.toHaveBeenCalled();
    expect(screen.getByText('Nova')).toBeVisible();
  });
});
