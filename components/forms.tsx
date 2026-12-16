"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/app/app/actions";
import { LIMITS, type NoteInput } from "@/lib/release";
import { Arrow, buttonClass, fieldClass, quietButtonClass } from "./ui";

function Submit({ children, quiet = false }: { children: React.ReactNode; quiet?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={quiet ? quietButtonClass : buttonClass}>
      {pending ? "Saving…" : children}
    </button>
  );
}

function Field({
  label,
  name,
  error,
  hint,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode;
}) {
  const id = useId() + name;
  const describedBy = [error && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-mono text-xs tracking-[0.12em]">
        {label}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-muted text-sm">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="text-signal text-sm font-semibold">
          {error}
        </p>
      )}
    </div>
  );
}

export function ProjectForm({
  action,
}: {
  action: (prev: FormState<"name">, form: FormData) => Promise<FormState<"name">>;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field label="PROJECT NAME" name="name" error={state.errors?.name}>
        {(p) => (
          <input {...p} name="name" defaultValue={state.values?.name} required maxLength={LIMITS.projectName} placeholder="Acme API" className={fieldClass} autoComplete="off" />
        )}
      </Field>
      {state.errors?.form && <p role="alert" className="text-signal font-semibold">{state.errors.form}</p>}
      <div>
        <Submit>
          Create project <Arrow />
        </Submit>
      </div>
    </form>
  );
}

export function NoteForm({
  action,
  initial,
  submitLabel,
  onSaved,
}: {
  action: (prev: FormState<keyof NoteInput>, form: FormData) => Promise<FormState<keyof NoteInput>>;
  initial?: Partial<NoteInput>;
  submitLabel: string;
  onSaved?: () => void;
}) {
  const [state, formAction] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  const creating = !initial;

  // A new release clears the form once it's saved; an edit keeps its values.
  useEffect(() => {
    if (!state.saved) return;
    if (creating) formRef.current?.reset();
    onSaved?.();
  }, [state.saved, creating, onSaved]);

  const e = state.errors ?? {};
  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <Field label="VERSION" name="version" error={e.version}>
          {(p) => (
            <input {...p} name="version" defaultValue={state.values?.version ?? initial?.version} required maxLength={LIMITS.version} placeholder="1.4.0" className={`${fieldClass} font-mono`} autoComplete="off" spellCheck={false} />
          )}
        </Field>
        <Field label="TITLE" name="title" error={e.title}>
          {(p) => (
            <input {...p} name="title" defaultValue={state.values?.title ?? initial?.title} required maxLength={LIMITS.title} placeholder="Faster search, and dark mode" className={fieldClass} autoComplete="off" />
          )}
        </Field>
      </div>
      <Field
        label="WHAT CHANGED"
        name="description"
        error={e.description}
        hint='Lines starting with "- " become a list. Plain text only.'
      >
        {(p) => (
          <textarea {...p} name="description" defaultValue={state.values?.description ?? initial?.description} required maxLength={LIMITS.description} rows={6} placeholder={"- Search is 3× faster\n- Dark mode follows your system\n- Fixed: exports dropped the last row"} className={`${fieldClass} resize-y leading-relaxed`} />
        )}
      </Field>
      {e.form && <p role="alert" className="text-signal font-semibold">{e.form}</p>}
      {state.saved && !e.form && (
        <p role="status" className="font-mono text-sm">
          {creating ? "SAVED AS DRAFT." : "SAVED."}
        </p>
      )}
      <div>
        <Submit>{submitLabel}</Submit>
      </div>
    </form>
  );
}

export function CopyLink({ path, label }: { path: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={quietButtonClass}
      onClick={async () => {
        await navigator.clipboard.writeText(new URL(path, window.location.origin).toString());
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
    >
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </button>
  );
}
