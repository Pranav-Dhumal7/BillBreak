"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { ExtractedLineDraft, InferredField } from "@/lib/intake/schema";
import { IntakeBox } from "./IntakeBox";
import {
  PROVIDERS,
  getModelsByProvider,
  isProviderId,
  type ProviderId,
} from "@/lib/pricing";
import { TASK_TYPES, isTaskType } from "@/lib/tiers";
import {
  DRAFT_STORAGE_KEY,
  MAX_LINES,
  QUALITY_REQUIREMENTS,
  SAMPLE_WORKLOAD,
  WORKLOAD_STORAGE_KEY,
  createEmptyLineDraft,
  createLineId,
  parseWorkloadDraft,
  readBrowserStorage,
  restoreDraft,
  workloadToDraft,
  writeBrowserStorage,
  type LineDraft,
  type LineErrors,
  type LineField,
  type NumericField,
  type WorkloadDraft,
  type WorkloadErrors,
} from "@/lib/workload";

const LABEL_CLASS =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft";

function controlClass(hasError: boolean): string {
  return [
    "w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium text-ink outline-none transition",
    "focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60",
    hasError
      ? "border-clay bg-[#fff7f3] focus:border-clay focus:ring-clay/20"
      : "border-ink/15 bg-white/70 focus:border-leaf focus:ring-leaf/20",
  ].join(" ");
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-medium leading-4 text-clay">
      {message}
    </p>
  );
}

function inferredCount(map: Record<string, InferredField[]>): number {
  return Object.values(map).reduce((sum, fields) => sum + fields.length, 0);
}

function InferredBadge({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="ml-1.5 inline-flex items-center rounded-full bg-sun/30 px-1.5 py-0.5 align-middle text-[9px] font-semibold uppercase tracking-[0.1em] text-[#6d4d08]">
      Inferred
    </span>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
      <path
        d="M10 4.5v11M4.5 10h11"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
      <path
        d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <path
        d="M4.5 6h11M8 6V4.5h4V6m-5.5 0 .6 9h5.8l.6-9M8.5 8.5v4M11.5 8.5v4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WorkloadForm() {
  const router = useRouter();
  const [draft, setDraft] = useState<WorkloadDraft>(() =>
    workloadToDraft(SAMPLE_WORKLOAD),
  );
  const [errors, setErrors] = useState<WorkloadErrors>({});
  const [inferredFields, setInferredFields] = useState<
    Record<string, InferredField[]>
  >({});
  const [intakeNotice, setIntakeNotice] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const restored = restoreDraft(readBrowserStorage(DRAFT_STORAGE_KEY));
    // Restoring from the browser is the one time an effect sets form state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (restored) setDraft(restored);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeBrowserStorage(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  }, [draft, hydrated]);

  function clearFieldErrors(lineId: string, fields: LineField[]) {
    setErrors((current) => {
      const lineErrors = current[lineId];
      const hasFormError = Boolean(current._form);
      if (!lineErrors && !hasFormError) return current;

      const next: WorkloadErrors = { ...current };
      delete next._form;

      if (lineErrors) {
        const updated: LineErrors = { ...lineErrors };
        for (const field of fields) delete updated[field];
        if (Object.keys(updated).length > 0) next[lineId] = updated;
        else delete next[lineId];
      }
      return next;
    });
  }

  function updateLine(lineId: string, patch: Partial<LineDraft>) {
    setDraft((current) => ({
      ...current,
      lines: current.lines.map((line) =>
        line.id === lineId ? { ...line, ...patch } : line,
      ),
    }));
    clearFieldErrors(lineId, Object.keys(patch) as LineField[]);
    // Once the user edits an inferred value, it is their value, not a guess.
    const edited = Object.keys(patch) as InferredField[];
    setInferredFields((current) => {
      const existing = current[lineId];
      if (!existing) return current;
      const remaining = existing.filter((field) => !edited.includes(field));
      const next = { ...current };
      if (remaining.length > 0) next[lineId] = remaining;
      else delete next[lineId];
      return next;
    });
  }

  function applyExtracted(extracted: ExtractedLineDraft[]) {
    const lines: LineDraft[] = extracted.map((item) => ({
      id: createLineId(),
      providerId: item.providerId,
      modelId: item.modelId,
      requestsPerMonth: item.requestsPerMonth,
      avgInputTokens: item.avgInputTokens,
      avgOutputTokens: item.avgOutputTokens,
      taskType: item.taskType,
      qualityRequirement: item.qualityRequirement,
      repeatedPrefixPct: item.repeatedPrefixPct,
      batchEligiblePct: item.batchEligiblePct,
    }));
    const inferred: Record<string, InferredField[]> = {};
    extracted.forEach((item, index) => {
      const line = lines[index];
      if (line && item.inferredFields.length > 0) {
        inferred[line.id] = [...item.inferredFields];
      }
    });

    setDraft({ lines });
    setInferredFields(inferred);
    setErrors({});
    setIntakeNotice(
      inferredCount(inferred) > 0
        ? `AI filled the form below. ${inferredCount(inferred)} ${inferredCount(inferred) === 1 ? "value is" : "values are"} marked Inferred. Check and edit them, then press Show my savings. No cost is calculated until you confirm.`
        : "AI filled the form below. Check every value, then press Show my savings. No cost is calculated until you confirm.",
    );
  }

  function updateNumber(lineId: string, field: NumericField, value: string) {
    updateLine(lineId, { [field]: value } as Partial<LineDraft>);
  }

  function updateProvider(line: LineDraft, value: string) {
    if (!isProviderId(value)) return;
    const newProvider: ProviderId = value;
    const models = getModelsByProvider(newProvider);
    const keepsModel = models.some((model) => model.id === line.modelId);
    updateLine(line.id, {
      providerId: newProvider,
      modelId: keepsModel ? line.modelId : (models[0]?.id ?? ""),
    });
  }

  function updateModel(lineId: string, value: string) {
    updateLine(lineId, { modelId: value });
  }

  function updateTask(lineId: string, value: string) {
    if (!isTaskType(value)) return;
    updateLine(lineId, { taskType: value });
  }

  function updateQuality(lineId: string, value: string) {
    const quality = QUALITY_REQUIREMENTS.find((item) => item.id === value);
    if (!quality) return;
    updateLine(lineId, { qualityRequirement: quality.id });
  }

  function addLine() {
    setDraft((current) => {
      if (current.lines.length >= MAX_LINES) return current;
      return { lines: [...current.lines, createEmptyLineDraft("openai")] };
    });
  }

  function removeLine(lineId: string) {
    setDraft((current) => {
      if (current.lines.length <= 1) return current;
      return { lines: current.lines.filter((line) => line.id !== lineId) };
    });
    setErrors((current) => {
      if (!current[lineId]) return current;
      const next = { ...current };
      delete next[lineId];
      return next;
    });
    setInferredFields((current) => {
      if (!current[lineId]) return current;
      const next = { ...current };
      delete next[lineId];
      return next;
    });
  }

  function resetSample() {
    setDraft(workloadToDraft(SAMPLE_WORKLOAD));
    setErrors({});
    setInferredFields({});
    setIntakeNotice(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { workload, errors: nextErrors } = parseWorkloadDraft(draft);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }

    setErrors({});
    writeBrowserStorage(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    writeBrowserStorage(WORKLOAD_STORAGE_KEY, JSON.stringify(workload));
    router.push("/results");
  }

  const errorCount = Object.values(errors).reduce(
    (count, lineErrors) => count + Object.keys(lineErrors).length,
    0,
  );

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="LLM workload builder"
      className="rounded-[2rem] border border-ink/10 bg-white/55 p-4 shadow-[0_24px_70px_-36px_rgba(18,43,38,0.35)] backdrop-blur-sm sm:p-7"
    >
      <IntakeBox onApply={applyExtracted} />

      {intakeNotice && (
        <div
          role="status"
          className="mb-5 rounded-2xl border border-sun/50 bg-sun/15 px-4 py-3 text-sm font-medium leading-6 text-[#5c4206]"
        >
          {intakeNotice}
        </div>
      )}

      <div className="flex flex-col gap-3 border-b border-ink/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-lime">
            Workload
          </span>
          <p className="text-sm text-ink-soft">
            {draft.lines.length} {draft.lines.length === 1 ? "line" : "lines"} ·
            saved in this browser
          </p>
        </div>
        <button
          type="button"
          onClick={resetSample}
          className="self-start rounded-full border border-ink/15 bg-white/50 px-3.5 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-leaf/40 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf sm:self-auto"
        >
          Reset to sample
        </button>
      </div>

      {errorCount > 0 && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="mt-5 rounded-2xl border border-clay/30 bg-clay/10 px-4 py-3 text-sm font-medium text-[#7c2f1d] outline-none focus:ring-2 focus:ring-clay/40"
        >
          Fix {errorCount} {errorCount === 1 ? "field" : "fields"} before showing
          results. Errors are marked below.
        </div>
      )}

      <div className="mt-5 space-y-4">
        {draft.lines.map((line, index) => {
          const lineErrors = errors[line.id] ?? {};
          const providerFieldId = `${line.id}-provider`;
          const modelFieldId = `${line.id}-model`;
          const taskFieldId = `${line.id}-task`;
          const qualityFieldId = `${line.id}-quality`;
          const requestsFieldId = `${line.id}-requests`;
          const inputFieldId = `${line.id}-input`;
          const outputFieldId = `${line.id}-output`;
          const prefixFieldId = `${line.id}-prefix`;
          const batchFieldId = `${line.id}-batch`;
          const inferred = inferredFields[line.id] ?? [];
          const isInferred = (field: InferredField) => inferred.includes(field);

          const numericFields: Array<{
            field: NumericField;
            id: string;
            label: string;
            value: string;
            min: number;
            max: number;
            step: number;
            placeholder: string;
            help?: string;
          }> = [
            {
              field: "requestsPerMonth",
              id: requestsFieldId,
              label: "Requests / month",
              value: line.requestsPerMonth,
              min: 1,
              max: 1_000_000,
              step: 1,
              placeholder: "10000",
            },
            {
              field: "avgInputTokens",
              id: inputFieldId,
              label: "Avg input tokens",
              value: line.avgInputTokens,
              min: 1,
              max: 100_000,
              step: 1,
              placeholder: "1000",
            },
            {
              field: "avgOutputTokens",
              id: outputFieldId,
              label: "Avg output tokens",
              value: line.avgOutputTokens,
              min: 1,
              max: 100_000,
              step: 1,
              placeholder: "300",
            },
            {
              field: "repeatedPrefixPct",
              id: prefixFieldId,
              label: "Repeated prefix (%)",
              value: line.repeatedPrefixPct,
              min: 0,
              max: 100,
              step: 1,
              placeholder: "0",
              help: "Share of input that repeats as a stable prefix.",
            },
            {
              field: "batchEligiblePct",
              id: batchFieldId,
              label: "Can wait 24h (%)",
              value: line.batchEligiblePct,
              min: 0,
              max: 100,
              step: 1,
              placeholder: "0",
              help: "Share of requests that can use batch pricing.",
            },
          ];

          return (
            <article
              key={line.id}
              className="rounded-2xl border border-ink/10 bg-cream/75 p-4 sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink font-mono text-[11px] font-semibold text-lime">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-sm font-semibold tracking-tight text-ink">
                    Workload line {index + 1}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => removeLine(line.id)}
                  disabled={draft.lines.length === 1}
                  aria-label={`Remove workload line ${index + 1}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:border-clay/40 hover:bg-clay/10 hover:text-clay focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-ink/10 disabled:hover:bg-transparent disabled:hover:text-ink-soft"
                >
                  <TrashIcon />
                  Remove
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor={providerFieldId} className={LABEL_CLASS}>
                    Provider
                    <InferredBadge show={isInferred("providerId")} />
                  </label>
                  <select
                    id={providerFieldId}
                    value={line.providerId}
                    onChange={(event) => updateProvider(line, event.target.value)}
                    aria-invalid={Boolean(lineErrors.providerId)}
                    aria-describedby={
                      lineErrors.providerId ? `${providerFieldId}-error` : undefined
                    }
                    className={controlClass(Boolean(lineErrors.providerId))}
                  >
                    {PROVIDERS.map((provider) => (
                      <option key={provider.id} value={provider.id}>
                        {provider.name}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    id={`${providerFieldId}-error`}
                    message={lineErrors.providerId}
                  />
                </div>

                <div>
                  <label htmlFor={modelFieldId} className={LABEL_CLASS}>
                    Model
                    <InferredBadge show={isInferred("modelId")} />
                  </label>
                  <select
                    id={modelFieldId}
                    value={line.modelId}
                    onChange={(event) => updateModel(line.id, event.target.value)}
                    aria-invalid={Boolean(lineErrors.modelId)}
                    aria-describedby={
                      lineErrors.modelId ? `${modelFieldId}-error` : undefined
                    }
                    className={controlClass(Boolean(lineErrors.modelId))}
                  >
                    {getModelsByProvider(line.providerId).map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.name}
                        {model.status === "preview" ? " (preview)" : ""}
                      </option>
                    ))}
                  </select>
                  <FieldError id={`${modelFieldId}-error`} message={lineErrors.modelId} />
                </div>

                <div>
                  <label htmlFor={taskFieldId} className={LABEL_CLASS}>
                    Task type
                    <InferredBadge show={isInferred("taskType")} />
                  </label>
                  <select
                    id={taskFieldId}
                    value={line.taskType}
                    onChange={(event) => updateTask(line.id, event.target.value)}
                    className={controlClass(false)}
                  >
                    {TASK_TYPES.map((task) => (
                      <option key={task.id} value={task.id}>
                        {task.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={qualityFieldId} className={LABEL_CLASS}>
                    Quality requirement
                    <InferredBadge show={isInferred("qualityRequirement")} />
                  </label>
                  <select
                    id={qualityFieldId}
                    value={line.qualityRequirement}
                    onChange={(event) => updateQuality(line.id, event.target.value)}
                    className={controlClass(false)}
                  >
                    {QUALITY_REQUIREMENTS.map((quality) => (
                      <option key={quality.id} value={quality.id}>
                        {quality.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {numericFields.map((item) => {
                  const error = lineErrors[item.field];
                  const helpId = `${item.id}-help`;
                  const errorId = `${item.id}-error`;
                  const describedBy = [item.help ? helpId : null, error ? errorId : null]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <div key={item.field}>
                      <label htmlFor={item.id} className={LABEL_CLASS}>
                        {item.label}
                        <InferredBadge show={isInferred(item.field)} />
                      </label>
                      <input
                        id={item.id}
                        type="number"
                        inputMode={item.step === 1 ? "numeric" : "decimal"}
                        min={item.min}
                        max={item.max}
                        step={item.step}
                        placeholder={item.placeholder}
                        value={item.value}
                        onChange={(event) =>
                          updateNumber(line.id, item.field, event.target.value)
                        }
                        aria-invalid={Boolean(error)}
                        aria-describedby={describedBy || undefined}
                        className={controlClass(Boolean(error))}
                      />
                      {item.help && (
                        <p
                          id={helpId}
                          className="mt-1.5 text-[11px] leading-4 text-ink-soft/80"
                        >
                          {item.help}
                        </p>
                      )}
                      <FieldError id={errorId} message={error} />
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-5 flex justify-center sm:justify-start">
        <button
          type="button"
          onClick={addLine}
          disabled={draft.lines.length >= MAX_LINES}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-dashed border-ink/25 px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-leaf hover:bg-leaf/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-not-allowed disabled:opacity-45"
        >
          <PlusIcon />
          Add workload line
        </button>
      </div>

      <div className="mt-6 flex flex-col gap-4 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs leading-5 text-ink-soft">
          No login or email needed to see results. We use public list prices
          checked 18 Dec 2026, so your real invoice may differ.
        </p>
        <button
          type="submit"
          disabled={!hydrated}
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream shadow-lg shadow-ink/15 transition hover:bg-leaf-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-wait disabled:opacity-60"
        >
          Show my savings
          <ArrowRightIcon />
        </button>
      </div>
    </form>
  );
}
