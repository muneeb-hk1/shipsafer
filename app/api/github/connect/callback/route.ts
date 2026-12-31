import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { encryptToken } from "@/lib/token-encryption";

export const runtime = "nodejs";

type TokenResponse = {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    refresh_token_expires_in?: number;
    error?: string;
};

function expiryDate(seconds: number | undefined) {
    if (seconds === undefined) return null;

    if (!Number.isFinite(seconds) || seconds <= 0) {
        throw new Error("Invalid token expiry");
    }

    return new Date(Date.now() + seconds * 1000);
}

export async function GET(request: NextRequest) {
    const isProduction = process.env.NODE_ENV === "production";
    const cookieName = isProduction
        ? "__Host-github-connect"
        : "github-connect";

    // Clear the temporary cookie on both success and failure.
    function finish(response: NextResponse) {
        response.headers.set("Cache-Control", "no-store");
        response.headers.set("Referrer-Policy", "no-referrer");
        response.cookies.set({
            name: cookieName,
            value: "",
            httpOnly: true,
            secure: isProduction,
            sameSite: "lax",
            path: "/",
            maxAge: 0,
        });

        return response;
    }

    function fail(error: string, status: number) {
        return finish(NextResponse.json({ error }, { status }));
    }

    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.id) {
            return fail("Please sign in to ShipSafer again.", 401);
        }

        const savedCookie = request.cookies.get(cookieName)?.value;
        const returnedState = request.nextUrl.searchParams.get("state");

        if (!savedCookie || !returnedState) {
            return fail("Connection expired. Start Connect GitHub again.", 400);
        }

        let saved: { state?: unknown; userId?: unknown };

        try {
            const parsed: unknown = JSON.parse(savedCookie);

            if (typeof parsed !== "object" || parsed === null) {
                return fail("Invalid connection request.", 400);
            }

            saved = parsed;
        } catch {
            return fail("Invalid connection request.", 400);
        }

        if (
            typeof saved.state !== "string" ||
            saved.state !== returnedState ||
            saved.userId !== session.user.id
        ) {
            return fail("Connection verification failed. Please try again.", 400);
        }

        if (request.nextUrl.searchParams.has("error")) {
            return fail("GitHub authorization was not completed.", 400);
        }

        const code = request.nextUrl.searchParams.get("code");

        if (!code) {
            return fail("GitHub authorization code is missing.", 400);
        }

        const clientId = process.env.GITHUB_APP_CLIENT_ID?.trim();
        const clientSecret = process.env.GITHUB_APP_CLIENT_SECRET?.trim();
        const callbackUrl = process.env.GITHUB_APP_CALLBACK_URL?.trim();

        if (!clientId || !clientSecret || !callbackUrl) {
            return fail("GitHub connection settings are missing.", 500);
        }

        const tokenResponse = await fetch(
            "https://github.com/login/oauth/access_token",
            {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: new URLSearchParams({
                    client_id: clientId,
                    client_secret: clientSecret,
                    code,
                    redirect_uri: callbackUrl,
                }),
                cache: "no-store",
                signal: AbortSignal.timeout(15_000),
            },
        );

        const tokens = (await tokenResponse.json()) as TokenResponse;

        if (
            !tokenResponse.ok ||
            tokens.error ||
            typeof tokens.access_token !== "string" ||
            !tokens.access_token
        ) {
            return fail("GitHub token exchange failed. Please reconnect.", 502);
        }

        const identityResponse = await fetch("https://api.github.com/user", {
            headers: {
                Authorization: `Bearer ${tokens.access_token}`,
                Accept: "application/vnd.github+json",
            },
            cache: "no-store",
            signal: AbortSignal.timeout(15_000),
        });

        if (!identityResponse.ok) {
            return fail("Could not verify your GitHub account.", 502);
        }

        const identity = (await identityResponse.json()) as { id?: number };

        if (!Number.isSafeInteger(identity.id) || identity.id! <= 0) {
            return fail("GitHub returned an invalid account.", 502);
        }

        const githubUserId = String(identity.id);

        const existingConnection = await prisma.gitHubConnection.findUnique({
            where: { githubUserId },
            select: { userId: true },
        });

        if (
            existingConnection &&
            existingConnection.userId !== session.user.id
        ) {
            return fail(
                "This GitHub account is already linked to another ShipSafer account.",
                409,
            );
        }

        const connectionData = {
            githubUserId,
            encryptedAccessToken: encryptToken(tokens.access_token),
            encryptedRefreshToken: tokens.refresh_token
                ? encryptToken(tokens.refresh_token)
                : null,
            accessTokenExpiresAt: expiryDate(tokens.expires_in),
            refreshTokenExpiresAt: expiryDate(tokens.refresh_token_expires_in),
        };

        await prisma.gitHubConnection.upsert({
            where: { userId: session.user.id },
            create: {
                userId: session.user.id,
                ...connectionData,
            },
            update: connectionData,
        });

        return finish(
            NextResponse.redirect(new URL("/dashboard", callbackUrl), 303),
        );
    } catch (error: unknown) {
        // Handle a simultaneous attempt to link the same GitHub account.
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "P2002"
        ) {
            return fail("GitHub account link conflict. Please try again.", 409);
        }

        // Avoid exposing tokens, secrets, or database errors.
        return fail("Could not connect GitHub. Please try again.", 500);
    }
}