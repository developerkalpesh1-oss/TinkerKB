/**
 * Client-side diagnostic logging.
 *
 * Ring buffer captures model config, knowledge operations, and Q&A events,
 * with one-click JSON export for engineering triage.
 *
 * Logs never include API keys or other secrets.
 */

export type DiagEventType =
  | "app.init"
  | "model.load"
  | "model.save"
  | "model.test"
  | "knowledge.upload"
  | "knowledge.create"
  | "knowledge.process"
  | "knowledge.folder_scan"
  | "knowledge.folder_upload"
  | "octx.export"
  | "qa.ask"
  | "qa.event"
  | "qa.complete"
  | "qa.error"
  | "warn"
  | "error";

export interface DiagEntry {
  seq: number;
  ts: string;
  type: DiagEventType;
  data: Record<string, unknown>;
}

export interface DiagEnvironment {
  app: "web" | "desktop";
  desktop_version?: string;
  user_agent: string;
  language: string;
  timezone: string;
}

export interface DiagExport {
  version: 1;
  exported_at: string;
  environment: DiagEnvironment;
  model_config: Record<string, unknown> | null;
  capabilities: Record<string, unknown> | null;
  entries: DiagEntry[];
  /** Real runtime log files captured from disk (desktop only). */
  desktop_log_files?: DiagLogFile[];
}

export interface DiagLogFile {
  name: string;
  path: string;
  size_bytes: number;
  /** Tail of the file content (up to 5MB). */
  content: string;
  /** True when only the tail was captured because the file exceeded the cap. */
  truncated: boolean;
}

const SENSITIVE_KEY_PATTERNS = [
  /api[_-]?key/i,
  /secret/i,
  /token/i,
  /password/i,
  /credential/i,
];

function isSensitiveKey(key: string): boolean {
  return SENSITIVE_KEY_PATTERNS.some((pattern) => pattern.test(key));
}

function looksLikeKeyValue(value: unknown): boolean {
  // Long strings that may be base64/hex-encoded secrets
  if (typeof value !== "string") return false;
  if (value.length < 20) return false;
  return /^[A-Za-z0-9+/=_-]{20,}$/.test(value) || /^[A-Fa-f0-9]{20,}$/.test(value);
}

const REDACTED = "[REDACTED]";

/**
 * Recursively redact sensitive fields in an object.
 * Does not mutate the original.
 *
 * Rules:
 * 1. Explicit sensitive keys (api_key, secret, token, password, credential) + string values → redact
 * 2. Booleans (e.g. llm_api_key_set) → keep
 * 3. Key name contains "key" and value looks like base64/hex → redact (fallback)
 */
export function sanitize(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return value;

  if (Array.isArray(value)) {
    return value.map(sanitize);
  }

  if (typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      // Booleans cannot be secrets; keep as-is
      if (typeof val === "boolean" || typeof val === "number" || val === null) {
        result[key] = val;
        continue;
      }
      // Explicit sensitive key + string → redact
      if (isSensitiveKey(key) && typeof val === "string") {
        result[key] = REDACTED;
        continue;
      }
      // Fallback: key contains "key" and value looks encoded → redact
      if (typeof val === "string" && key.toLowerCase().includes("key") && looksLikeKeyValue(val)) {
        result[key] = REDACTED;
        continue;
      }
      result[key] = sanitize(val);
    }
    return result;
  }

  return value;
}

const FOLDER_IMPORT_STRING_FIELDS = new Set([
  "batch_id",
  "request_id",
  "filename",
  "outcome",
  "error_code",
]);

const FOLDER_IMPORT_NUMBER_FIELDS = new Set([
  "size_bytes",
  "eligible_count",
  "conflict_count",
  "rejected_count",
  "duration_ms",
  "attempt",
]);

function folderImportDiagnosticValue(key: string, value: unknown): string | number | undefined {
  if (FOLDER_IMPORT_STRING_FIELDS.has(key)) {
    if (typeof value !== "string") return undefined;
    return key === "filename" ? value.split(/[\\/]/).pop() : value;
  }
  if (FOLDER_IMPORT_NUMBER_FIELDS.has(key) && typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  return undefined;
}

/** Returns only metadata that is safe to associate with a folder import event. */
export function folderImportDiagnosticData(data: Record<string, unknown>): Record<string, unknown> {
  const safeData = Object.fromEntries(Object.entries(data).flatMap(([key, value]) => {
    const safeValue = folderImportDiagnosticValue(key, value);
    return safeValue === undefined ? [] : [[key, safeValue]];
  }));
  return sanitize(safeData) as Record<string, unknown>;
}

const DEFAULT_MAX_ENTRIES = 500;

export class DiagnosticsStore {
  private buffer: DiagEntry[] = [];
  private seq = 0;
  private listeners = new Set<() => void>();
  private cachedSnapshot: DiagEntry[] | null = null;
  readonly maxEntries: number;

  constructor(maxEntries = DEFAULT_MAX_ENTRIES) {
    this.maxEntries = Math.max(1, Math.floor(maxEntries));
  }

  record(type: DiagEventType, data: Record<string, unknown> = {}): void {
    const sanitized = sanitize(data) as Record<string, unknown>;
    this.buffer.push({
      seq: ++this.seq,
      ts: new Date().toISOString(),
      type,
      data: sanitized,
    });
    while (this.buffer.length > this.maxEntries) {
      this.buffer.shift();
    }
    this.cachedSnapshot = null;
    this.notify();
  }

  snapshot(): DiagEntry[] {
    if (!this.cachedSnapshot) {
      this.cachedSnapshot = [...this.buffer];
    }
    return this.cachedSnapshot;
  }

  clear(): void {
    if (this.buffer.length === 0 && this.seq === 0) return;
    this.buffer = [];
    this.seq = 0;
    this.cachedSnapshot = null;
    this.notify();
  }

  get count(): number {
    return this.buffer.length;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener());
  }

  export(
    environment: DiagEnvironment,
    modelConfig: Record<string, unknown> | null = null,
    capabilities: Record<string, unknown> | null = null,
    desktopLogFiles?: DiagLogFile[],
  ): DiagExport {
    return {
      version: 1,
      exported_at: new Date().toISOString(),
      environment,
      model_config: modelConfig ? (sanitize(modelConfig) as Record<string, unknown>) : null,
      capabilities: capabilities ? (sanitize(capabilities) as Record<string, unknown>) : null,
      entries: this.snapshot(),
      ...(desktopLogFiles?.length ? { desktop_log_files: desktopLogFiles } : {}),
    };
  }
}

/** Global singleton so all components share one buffer. */
let globalStore: DiagnosticsStore | null = null;

export function getDiagnosticsStore(): DiagnosticsStore {
  if (!globalStore) {
    globalStore = new DiagnosticsStore();
  }
  return globalStore;
}

/** Download a JSON file locally. */
export function downloadDiagnostics(export_: DiagExport): void {
  const json = JSON.stringify(export_, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sag-diagnostics-${export_.exported_at.replace(/[:.]/g, "-")}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
