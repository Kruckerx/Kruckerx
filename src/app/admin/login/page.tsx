import { redirect } from "next/navigation";
import { adminCount, currentAdminId } from "@/lib/auth";
import { LoginForm } from "./login-form";
import { Wordmark } from "@/components/site/wordmark";

export const dynamic = "force-dynamic";
export const metadata = { title: "Painel · iFome", robots: { index: false } };

export default async function LoginPage() {
  if (await currentAdminId()) redirect("/admin");
  const noAdmin = (await adminCount()) === 0;
  return (
    <main className="grid min-h-[100svh] place-items-center bg-coal px-5">
      <div className="w-full max-w-sm">
        <Wordmark />
        <h1 className="display mt-8 text-5xl uppercase text-cream">Painel</h1>
        {noAdmin ? (
          <p className="mt-6 rounded-2xl border border-ember/40 bg-ember/10 p-4 text-sm text-cream">
            Nenhum administrador cadastrado. Defina ADMIN_EMAIL e ADMIN_PASSWORD (10+ caracteres) no ambiente e reinicie o servidor.
          </p>
        ) : (
          <LoginForm />
        )}
      </div>
    </main>
  );
}
