import { apiBaseUrl } from "./config";

export type LoginBody = {
	email: string;
	password: string;
	tenantId: string;
};

export type AuthResponse = {
	token: string;
};

export async function loginRequest(body: LoginBody): Promise<AuthResponse> {
	const res = await fetch(`${apiBaseUrl}/auth/login`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			email: body.email,
			password: body.password,
			tenantId: body.tenantId,
		}),
	});
	const text = await res.text();
	let data: unknown = null;
	try {
		data = text ? JSON.parse(text) : null;
	} catch {
		data = null;
	}
	if (!res.ok) {
		let msg = text || res.statusText;
		if (data && typeof data === "object" && data !== null) {
			const o = data as { message?: string; error?: string };
			if (o.message) msg = o.message;
			else if (o.error) msg = o.error;
		}
		throw new Error(msg || `Login failed (${res.status})`);
	}
	const token =
		data && typeof data === "object" && data !== null && "token" in data
			? String((data as AuthResponse).token)
			: "";
	if (!token) throw new Error("Invalid response: missing token");
	return { token };
}
