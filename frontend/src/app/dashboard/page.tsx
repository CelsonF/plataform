"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "@/contexts/auth-context";

export default function DashboardPage() {
	const router = useRouter();
	const { token, claims, ready, logout } = useAuth();

	useEffect(() => {
		if (ready && !token) {
			router.replace("/login");
		}
	}, [ready, token, router]);

	if (!ready || !token) {
		return (
			<div className="mx-auto max-w-5xl px-4 py-24 text-center text-neutral-600 dark:text-neutral-400">
				Carregando…
			</div>
		);
	}

	return (
		<div className="mx-auto max-w-5xl px-4 py-10">
			<div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
				<h1 className="text-xl font-semibold text-neutral-900 dark:text-white">Área logada</h1>
				<p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
					Você está autenticado. Os dados abaixo vêm do payload do JWT (somente para visualização).
				</p>
				<dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
					<div>
						<dt className="font-medium text-neutral-500 dark:text-neutral-500">user_id</dt>
						<dd className="mt-1 font-mono text-neutral-900 dark:text-neutral-100">{claims?.user_id ?? "—"}</dd>
					</div>
					<div>
						<dt className="font-medium text-neutral-500 dark:text-neutral-500">tenant_id</dt>
						<dd className="mt-1 font-mono text-neutral-900 dark:text-neutral-100">{claims?.tenant_id ?? "—"}</dd>
					</div>
					<div className="sm:col-span-2">
						<dt className="font-medium text-neutral-500 dark:text-neutral-500">roles</dt>
						<dd className="mt-1 text-neutral-900 dark:text-neutral-100">
							{claims?.roles?.length ? claims.roles.join(", ") : "—"}
						</dd>
					</div>
				</dl>
				<div className="mt-8 flex flex-wrap gap-3">
					<button
						type="button"
						onClick={() => logout()}
						className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-600 dark:text-neutral-100 dark:hover:bg-neutral-900"
					>
						Sair
					</button>
					<Link
						href="/"
						className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
					>
						Início
					</Link>
				</div>
			</div>
		</div>
	);
}
