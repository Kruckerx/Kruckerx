"use client";

import { startTransition, useActionState } from "react";
import { loginAction } from "../actions";
import { Submit } from "@/components/admin/form";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form
      className="mt-8 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <label className="block">
        <span className="label">E-mail</span>
        <input name="email" type="email" autoComplete="username" required className="field" />
      </label>
      <label className="block">
        <span className="label">Senha</span>
        <input name="password" type="password" autoComplete="current-password" required className="field" />
      </label>
      {state?.error && <p className="text-sm text-ember" role="alert">{state.error}</p>}
      <Submit label="Entrar" pending={pending} />
    </form>
  );
}
