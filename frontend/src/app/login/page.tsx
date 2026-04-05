"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "@/contexts/auth-context";

export default function LoginPage() {
	const router = useRouter();
	const { login, token, ready } = useAuth();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [tenantId, setTenantId] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (ready && token) {
			router.replace("/dashboard");
		}
	}, [ready, token, router]);

	async function onSubmit(e: FormEvent) {
		e.preventDefault();
		setError(null);
		setLoading(true);
		try {
			const tid = tenantId.trim();
			if (!/^[0-9a-fA-F-]{36}$/.test(tid)) {
				setError("Tenant ID deve ser um UUID válido.");
				setLoading(false);
				return;
			}
			await login(email.trim(), password, tid);
			router.push("/dashboard");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Falha no login");
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className="mx-auto max-w-md px-4 py-16">
			<h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white">Entrar</h1>
			<p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
				Use o mesmo contrato da API: email, senha e <code className="rounded bg-neutral-100 px-1 dark:bg-neutral-800">tenantId</code> (UUID).
			</p>
			<form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
				<label className="flex flex-col gap-1 text-sm">
					<span className="font-medium text-neutral-800 dark:text-neutral-200">E-mail</span>
					<input
						type="email"
						autoComplete="email"
						required
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 outline-none ring-neutral-400 focus:ring-2 dark:border-neutral-600 dark:bg-neutral-950 dark:text-white"
					/>
				</label>
				<label className="flex flex-col gap-1 text-sm">
					<span className="font-medium text-neutral-800 dark:text-neutral-200">Senha</span>
					<input
						type="password"
						autoComplete="current-password"
						required
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-neutral-900 outline-none focus:ring-2 dark:border-neutral-600 dark:bg-neutral-950 dark:text-white"
					/>
				</label>
				<label className="flex flex-col gap-1 text-sm">
					<span className="font-medium text-neutral-800 dark:text-neutral-200">Tenant ID (UUID)</span>
					<input
						type="text"
						placeholder="00000000-0000-0000-0000-000000000000"
						required
						value={tenantId}
						onChange={(e) => setTenantId(e.target.value)}
						className="rounded-md border border-neutral-300 bg-white px-3 py-2 font-mono text-sm text-neutral-900 outline-none focus:ring-2 dark:border-neutral-600 dark:bg-neutral-950 dark:text-white"
					/>
				</label>
				{error && (
					<p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
						{error}
					</p>
				)}
				<button
					type="submit"
					disabled={loading}
					className="mt-2 rounded-md bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
				>
					{loading ? "Entrando…" : "Entrar"}
				</button>
			</form>
			<p className="mt-6 text-center text-sm text-neutral-600 dark:text-neutral-400">
				<Link href="/" className="underline underline-offset-4 hover:text-neutral-900 dark:hover:text-white">
					Voltar ao início
				</Link>
			</p>
		</div>
	);
}
