"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuth } from "@/contexts/auth-context";

export function Navbar() {
	const pathname = usePathname();
	const { token, logout, ready } = useAuth();
	const loggedIn = Boolean(token);

	const link =
		"rounded-md px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800";
	const active =
		"rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white dark:bg-neutral-100 dark:text-neutral-900";

	if (pathname === "/login") {
		return (
			<header className="border-b border-neutral-200 bg-white/80 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/80">
				<div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
					<Link href="/" className="font-semibold tracking-tight text-neutral-900 dark:text-white">
						Plataform
					</Link>
					<nav className="flex items-center gap-2">
						<Link href="/" className={link}>
							Início
						</Link>
					</nav>
				</div>
			</header>
		);
	}

	return (
		<header className="border-b border-neutral-200 bg-white/80 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/80">
			<div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
				<Link href={loggedIn ? "/dashboard" : "/"} className="font-semibold tracking-tight text-neutral-900 dark:text-white">
					Plataform
				</Link>
				<nav className="flex items-center gap-2">
					{ready && (
						<>
							<Link href="/" className={pathname === "/" ? active : link}>
								Início
							</Link>
							{loggedIn ? (
								<>
									<Link href="/dashboard" className={pathname === "/dashboard" ? active : link}>
										Área logada
									</Link>
									<button
										type="button"
										onClick={() => logout()}
										className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-600 dark:text-neutral-100 dark:hover:bg-neutral-900"
									>
										Sair
									</button>
								</>
							) : (
								<Link href="/login" className={pathname === "/login" ? active : link}>
									Entrar
								</Link>
							)}
						</>
					)}
				</nav>
			</div>
		</header>
	);
}
