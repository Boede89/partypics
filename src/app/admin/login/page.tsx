import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { LoginForm } from "@/components/login-form";
import { Wordmark } from "@/components/wordmark";
import { adminPassword, isAdmin } from "@/lib/auth";
import { secondaryButton } from "@/lib/ui";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-full" />}>
      <LoginScreen searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginScreen({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  await connection();
  const query = await searchParams;
  const requested = Array.isArray(query.next) ? query.next[0] : query.next;
  const next =
    requested && requested.startsWith("/admin") && !requested.startsWith("//") ? requested : "";
  const configured = Boolean(adminPassword());
  const signedIn = await isAdmin();

  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-5 py-16">
      <Wordmark />
      <section className="mt-8 rounded-[2rem] border border-line bg-paper p-7 shadow-[0_24px_70px_-42px_rgba(28,25,21,0.65)]">
        <h1 className="font-serif text-4xl tracking-tight">Admin</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Nur für die Gastgeber. Gäste brauchen kein Passwort.
        </p>
        {signedIn ? (
          <Link href="/admin" className={`${secondaryButton} mt-6`}>
            Weiter zu den Alben
          </Link>
        ) : configured ? (
          <div className="mt-6">
            <LoginForm next={next} />
          </div>
        ) : (
          <p className="mt-6 text-sm leading-6 text-wine">
            ADMIN_PASSWORD ist nicht gesetzt. Trag das Passwort in die .env ein und starte den Server neu.
          </p>
        )}
      </section>
    </main>
  );
}
