import Link from "next/link";

export default function Home() {
	return (
		<div className="mx-auto max-w-5xl px-4 py-20">
			<p className="text-sm font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">Plataform</p>
			<h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900 dark:text-white md:text-4xl">
				Front-end de apoio ao backend
			</h1>
			<p className="mt-4 max-w-2xl text-lg text-neutral-600 dark:text-neutral-400">
				Login contra <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-sm dark:bg-neutral-800">POST /auth/login</code>, token JWT
				no <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-sm dark:bg-neutral-800">localStorage</code> e área logada com claims do
				token.
			</p>
			<div className="mt-10 flex flex-wrap gap-4">
				<Link
					href="/login"
					className="rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
				>
					Ir para login
				</Link>
				<Link
					href="/dashboard"
					className="rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-600 dark:text-neutral-100 dark:hover:bg-neutral-900"
				>
					Área logada
				</Link>
			</div>
			<p className="mt-12 text-sm text-neutral-500 dark:text-neutral-500">
				API padrão: <code className="font-mono">http://localhost:8080</code> — copie{" "}
				<code className="font-mono">frontend/env.example</code> para <code className="font-mono">.env.local</code> se precisar mudar a URL.
			</p>
		</div>
	);
}
