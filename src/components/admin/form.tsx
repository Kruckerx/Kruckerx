"use client";

import { startTransition, useActionState, useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/app/admin/actions";

export function ActionForm({
  action,
  children,
  className = "",
  submitLabel = "Salvar",
  multipart = false,
  resetOnSuccess = false,
}: {
  action: (state: FormState, fd: FormData) => Promise<FormState>;
  children: ReactNode;
  className?: string;
  submitLabel?: string;
  multipart?: boolean;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!state?.ok) return;
    if (resetOnSuccess) ref.current?.reset();
    // fotos já enviadas não devem ser reenviadas no próximo salvar
    ref.current?.querySelectorAll<HTMLInputElement>("input[type=file]").forEach((i) => (i.value = ""));
  }, [state, resetOnSuccess]);
  return (
    // onSubmit manual: evita que o React limpe os campos quando a validação falha
    <form
      ref={ref}
      className={className}
      encType={multipart ? "multipart/form-data" : undefined}
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
    >
      {children}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Submit label={submitLabel} pending={pending} />
        {state?.error && (
          <p className="text-sm text-ember" role="alert">
            {state.error}
          </p>
        )}
        {state?.ok && (
          <p className="text-sm text-[#8BD17C]" role="status">
            {state.message ?? "Salvo."}
          </p>
        )}
      </div>
    </form>
  );
}

export function Submit({ label = "Salvar", tone = "primary", pending: forced }: { label?: string; tone?: "primary" | "ghost" | "danger"; pending?: boolean }) {
  const status = useFormStatus();
  const pending = forced ?? status.pending;
  const cls = tone === "primary" ? "btn btn-primary" : tone === "danger" ? "btn border border-red-500/40 text-red-300" : "btn btn-ghost";
  return (
    <button type="submit" className={`${cls} min-h-11`} disabled={pending}>
      {pending ? "Salvando…" : label}
    </button>
  );
}

export function ConfirmButton({ label, message, tone = "danger" }: { label: string; message: string; tone?: "danger" | "ghost" }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
      className={tone === "danger" ? "min-h-10 rounded-full border border-red-500/40 px-4 text-sm text-red-300 hover:bg-red-500/10" : "min-h-10 rounded-full border border-white/15 px-4 text-sm"}
    >
      {label}
    </button>
  );
}
