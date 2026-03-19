import { createContext, useContext, useEffect, useState } from 'react';

// Shape stored in localStorage under tg_users key
interface StoredUsers {
  [username: string]: { password: string; scores: number[] };
}

// Authenticated user shape exposed to consumers
interface AuthUser {
  username: string;
  scores: number[];
}

interface AuthContextValue {
  user: AuthUser | null;
  login(username: string, password: string): boolean;
  signup(username: string, password: string): boolean;
  logout(): void;
  saveScore(score: number): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Reads the users store from localStorage; returns empty object if missing
function readStore(): StoredUsers {
  try {
    return JSON.parse(localStorage.getItem('tg_users') ?? '{}');
  } catch {
    return {};
  }
}

// Writes the users store back to localStorage
function writeStore(store: StoredUsers): void {
  localStorage.setItem('tg_users', JSON.stringify(store));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  // Restore session from localStorage on mount
  useEffect(() => {
    try {
      const session = localStorage.getItem('tg_session');
      if (session) {
        const { username } = JSON.parse(session) as { username: string };
        const store = readStore();
        if (store[username]) {
          setUser({ username, scores: store[username].scores });
        }
      }
    } catch {
      // Corrupt session — ignore
    }
  }, []);

  /**
   * Attempts to log in with username and password.
   * Input: username (string), password (string)
   * Output: true on success, false on wrong credentials
   */
  function login(username: string, password: string): boolean {
    const key = username.toLowerCase();
    const store = readStore();
    if (!store[key] || store[key].password !== password) return false;
    localStorage.setItem('tg_session', JSON.stringify({ username: key }));
    setUser({ username: key, scores: store[key].scores });
    return true;
  }

  /**
   * Creates a new account then logs in. Lowercases username.
   * Input: username (string), password (string)
   * Output: true on success, false if username already taken
   */
  function signup(username: string, password: string): boolean {
    const key = username.toLowerCase();
    const store = readStore();
    if (store[key]) return false;
    store[key] = { password, scores: [] };
    writeStore(store);
    localStorage.setItem('tg_session', JSON.stringify({ username: key }));
    setUser({ username: key, scores: [] });
    return true;
  }

  /**
   * Clears auth state and removes the session cookie.
   * Input: none  Output: void
   */
  function logout(): void {
    localStorage.removeItem('tg_session');
    setUser(null);
  }

  /**
   * Appends score to the logged-in user's history. No-ops for guests.
   * Input: score (number)  Output: void
   */
  function saveScore(score: number): void {
    if (!user) return;
    const store = readStore();
    if (!store[user.username]) return;
    store[user.username].scores.push(score);
    writeStore(store);
    setUser({ ...user, scores: store[user.username].scores });
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, saveScore }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Returns auth context value; throws if used outside AuthProvider.
 * Input: none  Output: AuthContextValue
 */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
