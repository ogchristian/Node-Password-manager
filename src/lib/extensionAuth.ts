import { createHmac } from "crypto";

const SECRET = process.env.NEXTAUTH_SECRET;
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export type ExtensionTokenPayload = {
  email: string;
  client_id: string;
  name: string;
  isAdmin: boolean;
  exp: number;
};

function getSecret(): string {
  if (!SECRET) throw new Error("NEXTAUTH_SECRET is required for extension auth");
  return SECRET;
}

/** Create a signed token for extension auth (HMAC-SHA256). */
export function createExtensionToken(payload: Omit<ExtensionTokenPayload, "exp">): string {
  const exp = Date.now() + TOKEN_TTL_MS;
  const data: ExtensionTokenPayload = { ...payload, exp };
  const raw = JSON.stringify(data);
  const signature = createHmac("sha256", getSecret()).update(raw).digest("base64url");
  const payloadB64 = Buffer.from(raw, "utf8").toString("base64url");
  return `${payloadB64}.${signature}`;
}

/** Verify and decode extension token. Returns null if invalid. */
export function verifyExtensionToken(token: string): ExtensionTokenPayload | null {
  try {
    const [payloadB64, signature] = token.split(".");
    if (!payloadB64 || !signature) return null;
    const raw = Buffer.from(payloadB64, "base64url").toString("utf8");
    const expectedSig = createHmac("sha256", getSecret()).update(raw).digest("base64url");
    if (signature !== expectedSig) return null;
    const data = JSON.parse(raw) as ExtensionTokenPayload;
    if (data.exp && data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}
