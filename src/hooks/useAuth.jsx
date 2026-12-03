import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from 'react';

const AUTH_STORAGE_KEY = 'fasalkart_auth_user_v1';
const DEMO_OTP = '1234';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Provides mock authentication state persisted in localStorage,
 * supporting phone + OTP (1234), Farmer/Buyer role, and editable profile details.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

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
    ({ phone, otp, role = 'Farmer', name = '', village = '' }) => {
      const cleanPhone = String(phone || '').replace(/\D/g, '');
      if (cleanPhone.length < 10) {
        return { ok: false, error: 'Please enter a valid 10-digit mobile number.' };
      }
      if (String(otp || '').trim() !== DEMO_OTP) {
        return { ok: false, error: 'Invalid OTP. Please enter 1234 for this demo.' };
      }

      const defaultName =
        role === 'Farmer' ? 'Ramesh Kulkarni' : 'Ananya Deshmukh';

      const newUser = {
        id: `usr-${cleanPhone.slice(-4)}`,
        name: name.trim() || defaultName,
        phone: cleanPhone,
        role,
        village: village.trim() || 'Niphad',
        district: 'Nashik',
        state: 'Maharashtra',
        farmSize: role === 'Farmer' ? '6.5 Acres' : 'Wholesale Buyer',
        primaryCrops:
          role === 'Farmer' ? 'Red Onion, Sharbati Wheat, Soybean' : 'Grains & Horticulture',
        upiId: `kisan.${cleanPhone.slice(-4)}@okaxis`,
        verified: true,
      };

      setUser(newUser);
      return { ok: true, user: newUser };
    },
    []
  );

  const updateProfile = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      return { ...prev, ...updates };
    });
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
      logout,
    }),
    [user, loginWithOtp, updateProfile, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
