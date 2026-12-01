const KEY = 'jcspanish:learning-journey:v1';
export const blankState = () => ({ plan: null, progress: {}, remember: false });

function getStorage(name) {
  try { return globalThis[name]; } catch { return undefined; }
}

function read(storage) {
  try {
    const data = JSON.parse(storage?.getItem(KEY) ?? 'null');
    return data && typeof data === 'object' && data.progress && typeof data.progress === 'object' ? data : null;
  } catch { return null; }
}

export function openStorage() {
  const local = getStorage('localStorage');
  const session = getStorage('sessionStorage');
  const sessionState = read(session);
  const localState = read(local);
  return {
    initial: sessionState ?? (localState?.remember === true ? localState : blankState()),
    save(data) {
      let sessionSaved = false;
      try {
        session?.setItem(KEY, JSON.stringify(data));
        sessionSaved = Boolean(session);
      } catch { /* Continue in memory. */ }
      try {
        if (data.remember && local) {
          local.setItem(KEY, JSON.stringify(data));
          return 'local';
        }
        local?.removeItem(KEY);
      } catch { /* Fall back to the current tab. */ }
      return sessionSaved ? 'session' : 'memory';
    },
    clear() {
      for (const storage of [local, session]) {
        try { storage?.removeItem(KEY); } catch { /* Nothing to clear in storage. */ }
      }
    }
  };
}
