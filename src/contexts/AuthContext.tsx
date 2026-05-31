import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type AuthUser = {
  email: string;
};

type AuthContextType = {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

type StoredUser = {
  email: string;
  password: string;
};

const USERS_KEY = "antik-users";
const CURRENT_USER_KEY = "antik-current-user";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const readUsers = (): StoredUser[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredUser[]) : [];
  } catch {
    return [];
  }
};

const writeUsers = (users: StoredUser[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const email = localStorage.getItem(CURRENT_USER_KEY);
      if (email) {
        setUser({ email });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (emailRaw: string, password: string) => {
    const email = emailRaw.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      throw new Error("Введите корректный e-mail");
    }
    if (password.length < 4) {
      throw new Error("Пароль должен содержать минимум 4 символа");
    }

    const users = readUsers();
    const existing = users.find((u) => u.email === email);
    if (!existing || existing.password !== password) {
      throw new Error("Неверный e-mail или пароль");
    }

    localStorage.setItem(CURRENT_USER_KEY, email);
    setUser({ email });
  };

  const register = async (emailRaw: string, password: string) => {
    const email = emailRaw.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      throw new Error("Введите корректный e-mail");
    }
    if (password.length < 4) {
      throw new Error("Пароль должен содержать минимум 4 символа");
    }

    const users = readUsers();
    const existing = users.find((u) => u.email === email);
    if (existing) {
      throw new Error("Пользователь с таким e-mail уже существует");
    }

    const updated: StoredUser[] = [...users, { email, password }];
    writeUsers(updated);
    localStorage.setItem(CURRENT_USER_KEY, email);
    setUser({ email });
  };

  const logout = () => {
    localStorage.removeItem(CURRENT_USER_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
};

