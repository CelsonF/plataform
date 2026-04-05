export type JwtClaims = {
	user_id?: string;
	tenant_id?: string;
	roles?: string[];
	exp?: number;
};

export function parseJwtPayload(token: string): JwtClaims | null {
	try {
		const part = token.split(".")[1];
		if (!part) return null;
		const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
		const json = decodeURIComponent(
			atob(base64)
				.split("")
				.map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
				.join(""),
		);
		return JSON.parse(json) as JwtClaims;
	} catch {
		return null;
	}
}
