import axios from 'axios';
import { z } from 'zod';
import { listSchema, userSchema, type LoginFields, type UserFields } from '../schemas/user';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://reqres.in/api',
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    ...(import.meta.env.VITE_REQRES_API_KEY
      ? { 'x-api-key': import.meta.env.VITE_REQRES_API_KEY }
      : {}),
  },
});

export const userApi = {
  async login(fields: LoginFields) {
    return z.object({ token: z.string().min(1) }).parse((await api.post('/login', fields)).data)
      .token;
  },

  async list(signal?: AbortSignal) {
    const first = listSchema.parse(
      (await api.get('/users', { params: { page: 1, per_page: 5 }, signal })).data,
    );

    // Fetch every server page so deletions can fill gaps without resurrecting records.
    const rest = await Promise.all(
      Array.from(
        { length: Math.max(0, first.total_pages - 1) },
        async (_, i) =>
          listSchema.parse(
            (await api.get('/users', { params: { page: i + 2, per_page: 5 }, signal })).data,
          ).data,
      ),
    );

    return [...first.data, ...rest.flat()];
  },

  async get(id: string, signal?: AbortSignal) {
    return userSchema.parse(
      (await api.get(`/users/${encodeURIComponent(id)}`, { signal })).data.data,
    );
  },

  async update(id: string, fields: UserFields) {
    const response = await api.put(`/users/${encodeURIComponent(id)}`, fields);
    z.object({ updatedAt: z.string() }).parse(response.data);
  },

  async create(fields: UserFields) {
    return userSchema.parse({ ...(await api.post('/users', fields)).data, avatar: '' });
  },

  async remove(id: string) {
    await api.delete(`/users/${encodeURIComponent(id)}`);
  },
};
