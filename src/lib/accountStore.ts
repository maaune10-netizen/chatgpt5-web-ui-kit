import { useEffect, useState } from 'react';
import { ACCOUNT } from './account';

export type AccountRecord = { name: string; username: string; email: string; gpt: string };

const KEY = 'settings:account';

export function loadAccount(): AccountRecord {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<AccountRecord>;
      return {
        name: saved.name || ACCOUNT.name,
        username: saved.username || ACCOUNT.username,
        email: saved.email || ACCOUNT.email,
        gpt: saved.gpt || ACCOUNT.username.replace('@', ''),
      };
    }
  } catch {}
  return { name: ACCOUNT.name, username: ACCOUNT.username, email: ACCOUNT.email, gpt: ACCOUNT.username.replace('@', '') };
}

export function saveAccount(next: AccountRecord) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('settings:account-changed'));
  } catch {}
}

export function useAccount(): AccountRecord {
  const [acc, setAcc] = useState<AccountRecord>(loadAccount);
  useEffect(() => {
    const sync = () => setAcc(loadAccount());
    window.addEventListener('settings:account-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('settings:account-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return acc;
}
