import { z } from 'zod';
import { userIdSchema, userSchema } from '../schemas/user';
import type { User } from '../types/user';
const KEY = 'hmz.users.v1';
const schema = z.object({
  updates: z.record(userIdSchema, userSchema),
  created: z.array(userSchema),
  deleted: z.array(userIdSchema),
});
export type Changes = z.infer<typeof schema>;
export const emptyChanges = (): Changes => ({ updates: {}, created: [], deleted: [] });
export function readChanges(): Changes {
  try {
    return schema.parse(JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch {
    return emptyChanges();
  }
}
export function writeChanges(changes: Changes) {
  try {
    localStorage.setItem(KEY, JSON.stringify(schema.parse(changes)));
    return true;
  } catch {
    return false;
  }
}
export function reconcile(users: User[], changes: Changes): User[] {
  return [...changes.created, ...users.filter((u) => !changes.created.some((c) => c.id === u.id))]
    .filter((u) => !changes.deleted.includes(u.id))
    .map((u) => changes.updates[u.id] || u);
}
export function restoreChanges() {
  localStorage.removeItem(KEY);
}
