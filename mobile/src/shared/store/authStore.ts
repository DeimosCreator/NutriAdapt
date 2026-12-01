// mobile/src/shared/store/authStore.ts
import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store';
import { Platform } from 'react-native';
import { create } from 'zustand';

const ACCESS_TOKEN_KEY = 'nutriadapt_access_token';
const REFRESH_TOKEN_KEY = 'nutriadapt_refresh_token';

async function readStorage(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
        return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    }
    return getItemAsync(key);
}

async function writeStorage(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
        if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
        return;
    }
    await setItemAsync(key, value);
}

async function removeStorage(key: string): Promise<void> {
    if (Platform.OS === 'web') {
        if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
        return;
    }
    await deleteItemAsync(key);
}

interface AuthState {
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    isHydrated: boolean; // true, когда мы уже проверили SecureStore при старте
    hydrate: () => Promise<void>;
    setTokens: (accessToken: string, refreshToken: string | null) => Promise<void>;
    logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,
    isHydrated: false,

    hydrate: async () => {
        try {
            const [accessToken, refreshToken] = await Promise.all([
                readStorage(ACCESS_TOKEN_KEY),
                readStorage(REFRESH_TOKEN_KEY),
            ]);

            set({
                accessToken,
                refreshToken,
                isAuthenticated: Boolean(accessToken),
                isHydrated: true,
            });
        } catch {
            set({
                accessToken: null,
                refreshToken: null,
                isAuthenticated: false,
                isHydrated: true,
            });
        }
    },

    setTokens: async (accessToken, refreshToken) => {
        await writeStorage(ACCESS_TOKEN_KEY, accessToken);
        if (refreshToken) {
            await writeStorage(REFRESH_TOKEN_KEY, refreshToken);
        } else {
            await removeStorage(REFRESH_TOKEN_KEY);
        }

        set({
            accessToken,
            refreshToken,
            isAuthenticated: true,
        });
    },

    logout: async () => {
        await Promise.all([
            removeStorage(ACCESS_TOKEN_KEY),
            removeStorage(REFRESH_TOKEN_KEY),
        ]);

        set({
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
        });
    },
}));