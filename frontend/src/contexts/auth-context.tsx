"use client";

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
	type ReactNode,
} from "react";

import { parseJwtPayload, type JwtClaims } from "@/lib/jwt";
import { loginRequest } from "@/lib/api";

const STORAGE_KEY = "plataform_token";

type AuthContextValue = {
	token: string | null;
	claims: JwtClaims | null;
	ready: boolean;
	login: (email: string, password: string, tenantId: string) => Promise<void>;
	logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
	const [token, setToken] = useState<string | null>(null);
	const [ready, setReady] = useState(false);

	useEffect(() => {
		try {
			const stored = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
			setToken(stored);
		} finally {
			setReady(true);
		}
	}, []);

	const claims = useMemo(() => (token ? parseJwtPayload(token) : null), [token]);

	const login = useCallback(async (email: string, password: string, tenantId: string) => {
		const { token: t } = await loginRequest({ email, password, tenantId });
		localStorage.setItem(STORAGE_KEY, t);
		setToken(t);
	}, []);

	const logout = useCallback(() => {
		localStorage.removeItem(STORAGE_KEY);
		setToken(null);
	}, []);

	const value = useMemo(
		() => ({ token, claims, ready, login, logout }),
		[token, claims, ready, login, logout],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error("useAuth must be used within AuthProvider");
	return ctx;
}
