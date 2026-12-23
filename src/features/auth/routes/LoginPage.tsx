import { useActionState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useFormStatus } from "react-dom";
import { HttpError } from "@/shared/api/http";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/Field";
import { login as authenticate } from "../api";
import { useAuthStore } from "../store";

type LoginState = {
  error: string | null;
  email: string;
};

const initialState: LoginState = {
  error: null,
  email: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Connexion…" : "Se connecter"}
    </Button>
  );
}

function safeRedirect(value: string | null): string {
  return value?.startsWith("/") && !value.startsWith("//")
    ? value
    : "/catalogue";
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = safeRedirect(searchParams.get("redirect"));
  const [state, formAction] = useActionState(
    async (_previousState: LoginState, formData: FormData) => {
      const emailValue = formData.get("email");
      const passwordValue = formData.get("password");
      const email = typeof emailValue === "string" ? emailValue.trim() : "";
      const password =
        typeof passwordValue === "string" ? passwordValue : "";

      try {
        const user = await authenticate(email, password);
        useAuthStore.getState().login(user);
        navigate(redirect, { replace: true });
        return { error: null, email };
      } catch (error) {
        if (error instanceof HttpError && error.status === 401) {
          return {
            error: "E-mail ou mot de passe incorrect.",
            email,
          };
        }
        throw error;
      }
    },
    initialState,
  );

  return (
    <section className="mx-auto grid max-w-md gap-4">
      <h1>Se connecter</h1>
      <form action={formAction} className="grid gap-4">
        <Field
          label="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
        />
        <Field
          label="Mot de passe"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        {state.error && <p role="alert">{state.error}</p>}
        <SubmitButton />
      </form>
    </section>
  );
}
