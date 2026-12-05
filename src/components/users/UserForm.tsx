import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2, Save } from 'lucide-react';
import { userFieldsSchema, type UserFields } from '../../schemas/user';
import type { User } from '../../types/user';
import { Field } from '../ui/Field';
import { ConfirmDialog, Dialog } from '../ui/Dialog';
import { Avatar } from '../ui/Avatar';
import { errorMessage } from '../../utils/errors';
export function UserForm({
  user,
  save,
  onClose,
  onDelete,
  returnFocus,
}: {
  user: User | null;
  returnFocus?: HTMLElement | null;
  save: (user: User | null, fields: UserFields) => Promise<void>;
  onClose: () => void;
  onDelete: (user: User) => void;
}) {
  const [error, setError] = useState('');
  const [discard, setDiscard] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<UserFields>({
    resolver: zodResolver(userFieldsSchema),
    defaultValues: user || { first_name: '', last_name: '', email: '' },
  });
  function close() {
    if (isDirty) setDiscard(true);
    else onClose();
  }
  const submit = handleSubmit(async (values) => {
    setError('');
    try {
      await save(user, values);
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    }
  });
  return (
    <>
      <Dialog
        title={user ? 'Editar usuário' : 'Novo usuário'}
        onClose={close}
        busy={isSubmitting}
        returnFocus={returnFocus}
      >
        <form onSubmit={submit} noValidate>
          <div className="dialog-body">
            {user && (
              <div className="user-summary">
                <Avatar user={user} />
                <div>
                  <strong>
                    {user.first_name} {user.last_name}
                  </strong>
                  <span className="muted">ID #{user.id}</span>
                </div>
              </div>
            )}
            <p className="muted form-intro">
              {user
                ? 'Atualize os dados de identificação e contato.'
                : 'Preencha os dados para adicionar um usuário.'}{' '}
              Todos os campos são obrigatórios.
            </p>
            <div className="form-grid">
              <Field
                label="Nome"
                autoComplete="given-name"
                {...register('first_name')}
                error={errors.first_name?.message}
                disabled={isSubmitting}
              />
              <Field
                label="Sobrenome"
                autoComplete="family-name"
                {...register('last_name')}
                error={errors.last_name?.message}
                disabled={isSubmitting}
              />
              <div className="full-width">
                <Field
                  label="E-mail"
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  error={errors.email?.message}
                  disabled={isSubmitting}
                />
              </div>
            </div>
            {error && (
              <p className="error-box" role="alert">
                {error}
              </p>
            )}
          </div>
          <div className="dialog-footer">
            {user && (
              <button
                className="button danger-ghost delete-action"
                type="button"
                disabled={isSubmitting}
                onClick={() => onDelete(user)}
              >
                <Trash2 size={16} />
                Excluir
              </button>
            )}
            <button
              type="button"
              className="button secondary"
              disabled={isSubmitting}
              onClick={close}
            >
              Cancelar
            </button>
            <button className="button primary" disabled={isSubmitting}>
              <Save size={16} />
              {isSubmitting ? 'Salvando…' : 'Salvar'}
            </button>
          </div>
        </form>
      </Dialog>
      {discard && (
        <ConfirmDialog
          title="Descartar alterações?"
          confirm="Descartar"
          danger
          onClose={() => setDiscard(false)}
          onConfirm={onClose}
        >
          As alterações não salvas serão perdidas.
        </ConfirmDialog>
      )}
    </>
  );
}
