import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  type ReactNode,
} from 'react';

export type UserRole = 'Farmer' | 'Buyer';

export interface UserPreferences {
  mandiAlerts: boolean;
  weatherAlerts: boolean;
  bidAlerts: boolean;
  smsReceipts: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  village: string;
  district: string;
  state: string;
  farmSize: string;
  primaryCrops: string;
  upiId: string;
  preferences: UserPreferences;
}

interface LoginPayload {
  phone: string;
  otp: string;
  role: UserRole;
  name?: string;
  village?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loginWithOtp: (payload: LoginPayload) => { ok: boolean; error?: string };
  updateProfile: (updates: Partial<AuthUser>) => void;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  logout: () => void;
}

const AUTH_STORAGE_KEY = 'fasalkart_editorial_auth_v1';
const DEMO_OTP = '1234';

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(readStoredUser);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage failures
    }
  }, [user]);

  const loginWithOtp = useCallback(
    ({ phone, otp, role, name = '', village = '' }: LoginPayload) => {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 10) {
        return { ok: false, error: 'Enter a valid 10-digit mobile number.' };
      }
      if (otp.trim() !== DEMO_OTP) {
        return { ok: false, error: 'Incorrect code. Use 1234 for this prototype.' };
      }

      const defaultName =
        role === 'Farmer' ? 'Ramesh Kulkarni' : 'Ananya Deshmukh';

      const newUser: AuthUser = {
        id: `usr-${digits.slice(-4)}`,
        name: name.trim() || defaultName,
        phone: digits,
        role,
        village: village.trim() || 'Niphad',
        district: 'Nashik',
        state: 'Maharashtra',
        farmSize: role === 'Farmer' ? '6.5 Acres' : 'Institutional Buyer',
        primaryCrops:
          role === 'Farmer'
            ? 'Red Onion N-53, Sharbati Wheat, Soybean'
            : 'Grains & Horticulture',
        upiId: `kisan.${digits.slice(-4)}@okaxis`,
        preferences: {
          mandiAlerts: true,
          weatherAlerts: true,
          bidAlerts: true,
          smsReceipts: true,
        },
      };

      setUser(newUser);
      return { ok: true };
    },
    []
  );

  const updateProfile = useCallback((updates: Partial<AuthUser>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  const updatePreferences = useCallback((prefs: Partial<UserPreferences>) => {
    setUser((prev) =>
      prev
        ? { ...prev, preferences: { ...prev.preferences, ...prefs } }
        : prev
    );
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loginWithOtp,
      updateProfile,
      updatePreferences,
      logout,
    }),
    [user, loginWithOtp, updateProfile, updatePreferences, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
