import { afterEach, describe, expect, it, vi } from 'vitest';
import { userSchema } from '../schemas/user';
import { api, userApi } from '../services/api';
import { emptyChanges, readChanges } from '../services/reconciliation';
const fields = { first_name: 'Ana', last_name: 'Silva', email: 'ana@example.com' };
afterEach(() => vi.restoreAllMocks());
describe('Integridade dos identificadores', () => {
  it.each([
    null,
    undefined,
    {},
    [],
    true,
    false,
    '',
    'null',
    'undefined',
    'abc',
    '1.5',
    '-1',
    ' 1 ',
    0,
    -1,
    1.5,
    Infinity,
    NaN,
    Number.MAX_SAFE_INTEGER + 1,
  ])('rejeita ID inválido %j antes da conversão', (id) => {
    expect(userSchema.safeParse({ ...fields, id }).success).toBe(false);
  });
  it('rejeita identificador ausente', () => {
    expect(userSchema.safeParse(fields).success).toBe(false);
  });
  it.each([
    [1, '1'],
    ['99', '99'],
    ['001', '1'],
    [Number.MAX_SAFE_INTEGER, String(Number.MAX_SAFE_INTEGER)],
    ['9007199254740993', '9007199254740993'],
  ])('normaliza ID legítimo %s sem perda de precisão', (id, expected) => {
    expect(userSchema.parse({ ...fields, id }).id).toBe(expected);
  });
  it('rejeita POST e GET com ID nulo', async () => {
    vi.spyOn(api, 'post').mockResolvedValue({ data: { ...fields, id: null } });
    vi.spyOn(api, 'get').mockResolvedValue({ data: { data: { ...fields, id: null } } });
    await expect(userApi.create(fields)).rejects.toThrow();
    await expect(userApi.get('1')).rejects.toThrow();
    expect(localStorage.getItem('hmz.users.v1')).toBeNull();
  });
  it.each(['created', 'updates', 'deleted'])('descarta armazenamento corrompido em %s', (part) => {
    const invalid = {
      ...emptyChanges(),
      [part]:
        part === 'created'
          ? [{ ...fields, id: null }]
          : part === 'updates'
            ? { null: { ...fields, id: '1' } }
            : ['null'],
    };
    localStorage.setItem('hmz.users.v1', JSON.stringify(invalid));
    expect(readChanges()).toEqual(emptyChanges());
  });
});
