// mobile/src/features/auth/useKeycloakAuth.ts
import {
    DiscoveryDocument,
    exchangeCodeAsync,
    fetchDiscoveryAsync,
    makeRedirectUri,
    useAuthRequest,
} from 'expo-auth-session';
import { maybeCompleteAuthSession } from 'expo-web-browser';
import { useEffect, useMemo, useState } from 'react';
import { useAuthStore } from '@/shared/store/authStore';

// Закрывает окно браузера после возврата по redirectUri
maybeCompleteAuthSession();

const KEYCLOAK_ISSUER = process.env.EXPO_PUBLIC_KEYCLOAK_URL ?? '';
const KEYCLOAK_CLIENT_ID =
    process.env.EXPO_PUBLIC_KEYCLOAK_CLIENT_ID ?? 'nutriadapt-mobile';

export function useKeycloakAuth() {
    const setTokens = useAuthStore((s) => s.setTokens);

    const [discovery, setDiscovery] = useState<DiscoveryDocument | null>(null);
    const [isExchanging, setIsExchanging] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isKeycloakConfigured = Boolean(KEYCLOAK_ISSUER);

    // Использует scheme: "mobile" из app.json -> mobile://auth
    const redirectUri = useMemo(
        () => makeRedirectUri({ scheme: 'mobile', path: 'auth' }),
        [],
    );

    useEffect(() => {
        if (!KEYCLOAK_ISSUER) return;

        let isMounted = true;
        fetchDiscoveryAsync(KEYCLOAK_ISSUER)
            .then((doc) => {
                if (isMounted) setDiscovery(doc);
            })
            .catch((err: unknown) => {
                if (isMounted) {
                    setError(
                        err instanceof Error
                            ? `Keycloak недоступен: ${err.message}`
                            : 'Не удалось подключиться к Keycloak',
                    );
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const [request, , promptAsync] = useAuthRequest(
        {
            clientId: KEYCLOAK_CLIENT_ID,
            scopes: ['openid', 'profile', 'email'],
            redirectUri,
            usePKCE: true,
        },
        discovery,
    );

    const signInWithKeycloak = async () => {
        setError(null);

        if (!isKeycloakConfigured) {
            setError('Не задан EXPO_PUBLIC_KEYCLOAK_URL в файле .env');
            return;
        }

        if (!request || !discovery) {
            setError('Идёт загрузка конфигурации Keycloak, попробуйте через секунду');
            return;
        }

        setIsExchanging(true);

        try {
            const result = await promptAsync();

            if (result.type === 'cancel' || result.type === 'dismiss') {
                return;
            }

            if (result.type === 'error') {
                setError(result.error?.message ?? 'Ошибка входа через Keycloak');
                return;
            }

            if (result.type === 'success') {
                const code = result.params.code;
                if (!code) {
                    setError('Сервер не вернул код авторизации');
                    return;
                }

                const tokenResult = await exchangeCodeAsync(
                    {
                        clientId: KEYCLOAK_CLIENT_ID,
                        code,
                        redirectUri,
                        extraParams: request.codeVerifier
                            ? { code_verifier: request.codeVerifier }
                            : undefined,
                    },
                    discovery,
                );

                await setTokens(
                    tokenResult.accessToken,
                    tokenResult.refreshToken ?? null,
                );
            }
        } catch (err: unknown) {
            setError(
                err instanceof Error ? err.message : 'Не удалось выполнить вход',
            );
        } finally {
            setIsExchanging(false);
        }
    };

    const signInDemo = async () => {
        setError(null);
        await setTokens('dev-demo-access-token', null);
    };

    return {
        signInWithKeycloak,
        signInDemo,
        isKeycloakConfigured,
        isReady: Boolean(request),
        isLoading: isExchanging,
        error,
    };
}