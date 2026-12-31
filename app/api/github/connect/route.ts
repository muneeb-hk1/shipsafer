import { randomBytes } from "node:crypto";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/auth";

export const runtime = "nodejs";

export async function GET() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
        return NextResponse.json(
            { error: "Please sign in with your ShipSafer account first." },
            {
                status: 401,
                headers: { "Cache-Control": "no-store" },
            },
        );
    }

    const clientId = process.env.GITHUB_APP_CLIENT_ID?.trim();
    const callbackUrl = process.env.GITHUB_APP_CALLBACK_URL?.trim();

    if (!clientId || !callbackUrl) {
        return NextResponse.json(
            { error: "GitHub connection settings are missing." },
            { status: 500 },
        );
    }

    let redirectUri: URL;

    try {
        redirectUri = new URL(callbackUrl);
    } catch {
        return NextResponse.json(
            { error: "Invalid GitHub callback URL configuration." },
            { status: 500 },
        );
    }

    const isProduction = process.env.NODE_ENV === "production";

    if (
        !["http:", "https:"].includes(redirectUri.protocol) ||
        (isProduction && redirectUri.protocol !== "https:") ||
        redirectUri.pathname !== "/api/github/connect/callback" ||
        redirectUri.search ||
        redirectUri.hash ||
        redirectUri.username ||
        redirectUri.password
    ) {
        return NextResponse.json(
            { error: "Invalid GitHub callback URL configuration." },
            { status: 500 },
        );
    }

    const state = randomBytes(32).toString("hex");

    const authorizeUrl = new URL(
        "https://github.com/login/oauth/authorize",
    );

    authorizeUrl.searchParams.set("client_id", clientId);
    authorizeUrl.searchParams.set("redirect_uri", redirectUri.toString());
    authorizeUrl.searchParams.set("state", state);

    const response = NextResponse.redirect(authorizeUrl);
    response.headers.set("Cache-Control", "no-store");

    response.cookies.set({
        name: isProduction
            ? "__Host-github-connect"
            : "github-connect",
        value: JSON.stringify({
            state,
            userId: session.user.id,
        }),
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        path: "/",
        maxAge: 600,
    });

    return response;
}