import { useState } from 'react';
import type { User } from '../../types/user';
export function Avatar({ user }: { user: User }) {
  const [failed, setFailed] = useState(false);
  return user.avatar && !failed ? (
    <img
      className="avatar"
      src={user.avatar}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  ) : (
    <span className="avatar initials" aria-hidden="true">
      {user.first_name[0]}
      {user.last_name[0]}
    </span>
  );
}
