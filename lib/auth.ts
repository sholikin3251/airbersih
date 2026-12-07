import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { SessionUser, UserRole } from "./types";

const SESSION_COOKIE_NAME = "airbersih_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getAuthSecret(): string {
    return (
        process.env.AUTH_SECRET ||
        process.env.NEXTAUTH_SECRET ||
        "airbersih-dev-fallback-secret-change-in-vercel"
    );
}

export function hashPassword(password: string): string {
    const salt = randomBytes(16).toString("hex");
    const derived = scryptSync(password, salt, 64).toString("hex");
    return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
    const parts = storedHash.split(":");
    if (parts.length !== 2) return false;
    const [salt, keyHex] = parts;
    if (!salt || !keyHex) return false;

    const keyBuffer = Buffer.from(keyHex, "hex");
    const derivedBuffer = scryptSync(password, salt, 64);
    if (keyBuffer.length !== derivedBuffer.length) return false;
    return timingSafeEqual(keyBuffer, derivedBuffer);
}

interface SessionPayload extends SessionUser {
    exp: number;
}

export function signSessionToken(user: SessionUser): string {
    const payload: SessionPayload = {
        ...user,
        exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
    };
    const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
        "base64url",
    );
    const sig = createHmac("sha256", getAuthSecret())
        .update(encoded)
        .digest("base64url");
    return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionUser | null {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    if (!encoded || !sig) return null;

    const expectedSig = createHmac("sha256", getAuthSecret())
        .update(encoded)
        .digest("base64url");

    const sigBuf = Buffer.from(sig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!timingSafeEqual(sigBuf, expectedBuf)) return null;

    try {
        const parsed = JSON.parse(
            Buffer.from(encoded, "base64url").toString("utf8"),
        ) as SessionPayload;
        if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
            return null;
        }
        return {
            id: parsed.id,
            name: parsed.name,
            email: parsed.email,
            role: parsed.role,
            rtRw: parsed.rtRw ?? null,
        };
    } catch {
        return null;
    }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
        if (!token) return null;
        return verifySessionToken(token);
    } catch {
        return null;
    }
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
    const cookieStore = await cookies();
    const token = signSessionToken(user);
    cookieStore.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: SESSION_MAX_AGE_SECONDS,
    });
}

export async function clearSessionCookie(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function requireSessionUser(
    requiredRole?: UserRole,
): Promise<SessionUser> {
    const user = await getCurrentUser();
    if (!user) {
        throw new Error("Silakan masuk terlebih dahulu untuk melakukan tindakan ini.");
    }
    if (requiredRole && user.role !== requiredRole) {
        throw new Error(
            "Akses ditolak: tindakan ini hanya untuk Pengelola PAMSIMAS Desa.",
        );
    }
    return user;
}

