import { NextResponse } from "next/server";

function demoHash(pw: string) {
  try {
    return typeof window === "undefined" ? Buffer.from(pw).toString("base64") : btoa(pw);
  } catch {
    return pw;
  }
}

const demoUsers = [
  { id: 1, email: "mentor@example.com", passwordHash: demoHash("mentorpass"), role: "mentor", name: "Mentor Demo" },
  { id: 2, email: "candidate@example.com", passwordHash: demoHash("candidatepass"), role: "candidate", name: "Candidato Demo" },
];

let prisma: any = null;
try {
  const p = require("../../../../lib/prisma");
  prisma = p?.default ?? p?.prisma ?? null;
} catch (e) {
  prisma = null;
}

/**
 * CORS headers to be returned on all responses.
 * Para produção, substitua origin: '*' por um domínio específico (ex: 'https://reinventa--ktys1pvzk4.expo.app')
 */
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  // opcional:
  // "Access-Control-Allow-Credentials": "true",
};

/**
 * Preflight handler (OPTIONS).
 * O App Router aceita exportar function OPTIONS() que responde ao preflight.
 */
export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body ?? {};

    if (!email || !password) {
      return NextResponse.json({ message: "E-mail e senha são obrigatórios." }, { status: 400, headers: CORS_HEADERS });
    }

    // tenta usar Prisma (recomendado se tiver DB)
    if (prisma) {
      try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
          return NextResponse.json({ message: "Credenciais inválidas." }, { status: 401, headers: CORS_HEADERS });
        }
        const incomingHash = demoHash(password); // substitua por verificação real (bcrypt) se usar DB
        if ((user.passwordHash ?? user.password ?? "") !== incomingHash) {
          return NextResponse.json({ message: "Credenciais inválidas." }, { status: 401, headers: CORS_HEADERS });
        }

        const payload = { id: user.id, email: user.email, role: user.role ?? "candidate" };
        return NextResponse.json({ user: payload, token: "dev-token-" + String(user.id) }, { status: 200, headers: CORS_HEADERS });
      } catch (err) {
        console.error("Prisma login error:", err);
        // se algo falhar com prisma, caímos para fallback
      }
    }

    // fallback: demo users (útil para entrega, sem DB)
    const user = demoUsers.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
    if (!user) return NextResponse.json({ message: "Credenciais inválidas." }, { status: 401, headers: CORS_HEADERS });

    if (user.passwordHash !== demoHash(password)) {
      return NextResponse.json({ message: "Credenciais inválidas." }, { status: 401, headers: CORS_HEADERS });
    }

    const payload = { id: user.id, email: user.email, role: user.role, name: user.name };
    return NextResponse.json({ user: payload, token: "dev-token-" + String(user.id) }, { status: 200, headers: CORS_HEADERS });
  } catch (err) {
    console.error("login route error:", err);
    return NextResponse.json({ message: "Erro no servidor." }, { status: 500, headers: CORS_HEADERS });
  }
}
