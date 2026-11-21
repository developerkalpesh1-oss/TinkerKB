# Changelog

This project follows [Semantic Versioning](https://semver.org/). Releases and installers are available on [Releases](https://github.com/Zleap-AI/SAG/releases).

## Unreleased

## v1.9.2 · 2026-10-22

- Added structured-output mode settings with automatic fallback for models that do not support strict structured output; improved query analysis and semantic result retention for conversational questions (#248).
- Added client device authorization, session revocation, automatic token refresh, and resumable idempotent writes for long-running CLI automation (#248).
- Desktop: optional NAS / remote workspace configuration entry while keeping localhost as the default; isolated connection login state and fixed switching, sign-out, and signed-resource loading issues (#248).
- Fixed Windows and macOS desktop startup when the local API port is in use by auto-selecting a free port and syncing frontend and internal control URLs while preserving page URLs and login storage (#251).

## v1.9.1 · 2026-10-19

- Fixed desktop packages failing HTTPS calls such as JEV when the default CA certificate path is unavailable on some systems; bundle certificates are loaded before HTTP client initialization on macOS and Windows, preserving explicit user certificate settings and existing model and knowledge-base configuration (#242).

## v1.9.0 · 2026-10-18

<a id="jev-reranking"></a>

### JEV reranking

- Optional JEV reranking scores candidate evidence directly without generating long-form reasoning; supports 302.AI, official TypeSafe, and custom services when explicitly selected.
- Supported on LanceDB and Elasticsearch; pgvector does not support JEV yet. Default 30-second limit with errors on failure; optional coarse-ranking fallback. Existing documents do not need re-ingestion.

On the public **MuSiQue** dataset, JEV achieved **Recall@10 of 81.27%**, above **LLM non-CoT ranking** at 79.12% and close to **LLM CoT ranking** at 82.77%; mean search latency was **1.1s, 3.0s, and 36.8s** respectively. At roughly 11.5k JEV input tokens per search and [official pricing](https://docs.typesafe.ai/models), JEV reranking costs about **$0.00048 per search (~$4.8 per 10k searches)**. Results come from comparisons across retrieval setups; fees exclude other model calls.

### Other updates

- Engine upgraded to `zleap-sag 0.15.0` with input-level isolation; previous content is kept until reprocessing succeeds; compatible failed jobs can be resumed manually; deleted content is hidden from public search and reads first, then cleaned up in the background.
- Uploads show real transfer progress; background processing shows the current stage and chunk counts; fixed cold-source retrieval blocking during extraction.
- Separate connections for Q&A models and query embeddings; per-model-card test and save; queries keep the original model and dimensions; expanded quick setup for 302.AI, DeepSeek, and vector services.
- Native Responses API for compatible services, Azure, and Bedrock, plus streaming answers, structured output, and tool calls.
- Optional AnyDoc local parsing for DOCX, PPTX, EPUB, text PDF, and CSV.
- Self-hosted MinerU 4.x with parsed images, structured attachments, headings, and page numbers.
- Improved MCP/REST raw reads and heading outlines; binary documents return parsed Markdown; active OCTX raw reads without initializing the engine.
- Fixed new conversations reopening old sessions and loss of selected source scope on history/retry.
- Fixed extraction schema, Excel number parsing, universe pagination boundaries, and missing OCTX batch vector failure reasons.
- `dsh-sag` source brought under unified maintenance; adapted to DeepSeek Harness `0.2.0-rc.2` while keeping a separate plugin release flow.
- Improved desktop service cleanup and retries; exit and update install check for incomplete tasks; optimized build cache and parallel release pipeline.

## v1.8.11 · 2026-09-23

- Removed automatic migration for legacy knowledge-base storage; incompatible legacy data now requires explicit user confirmation to rebuild and re-upload.
- Backups, accounts, and model settings are preserved before rebuild; data is not auto-cleaned without confirmation, corrupted state, or abnormal activity directories.
- Installations that finished migration with current-format data and only runtime startup failures can recover directly without triggering rebuild.
- This release is distributed via a separate manual update channel; older clients upgrade to compatible bridge `v1.8.10` first, then the user downloads and installs later versions.

## v1.8.10 · 2026-09-22

- Electron desktop: after a new version is detected, the user must explicitly choose to download; after download completes, install requires a second confirmation. Quitting the app does not auto-install updates.
- Compatible bridge release and separate manual update channel: legacy clients upgrade to the bridge first; subsequent versions are no longer distributed on the old auto-update channel.
- Windows: legacy knowledge bases and historical unconfirmed rebuild records are no longer implicitly cleaned at startup; rebuild requires explicit user confirmation.

## v1.8.9 · 2026-09-20

- Fixed OCTX export not penetrating the runtime vector wrapper layer and persisted the embedding identity actually used for documents; compatible environments reuse vectors; missing or mismatched identity still triggers safe rebuild.
- Hardened document extraction prompts: document body is explicitly untrusted so in-document instructions cannot interfere with event and entity extraction.
- Multi-file import dialog: file list scrolls independently with action buttons pinned at the bottom when many files are listed.

## v1.8.8 · 2026-09-20

- Upgraded `zleap-sag` knowledge engine to 0.13.0 and adapted split embedding dimension configuration.
- Added `SAG_EMBEDDING_SCHEMA_DIMENSIONS` and `SAG_EMBEDDING_REQUEST_DIMENSIONS`: schema dimensions define vector-store schema and returned-vector validation (default 1024 when unset—do not change for existing knowledge bases); request dimensions are optional API parameters (unset follows schema). Legacy `SAG_EMBEDDING_DIMENSIONS` remains as a compatibility alias setting both.
- Fixed SiliconFlow `BAAI/bge-m3` omit-request-dimensions workaround never applying: it relied on post-init internal property mutation on an object that did not hold dimensions; from 0.13.0 this is expressed at config time (completing #159).
- Fixed long-term failure of OCTX import Arrow vector reuse: export read identity from an unwritten field so every role was marked “rebuild required”; import read identity only from engine resource wrappers that did not expose model/dimension. Even with identical embedding services and dimensions, import always re-embedded. Now: record generation identity on the source when vectors are produced; export reads that record (not runtime config); import resolves the same way. If vectors under a source were produced with another identity, the record is cleared and export falls back to safe rebuild.
- With zleap-sag 0.13.0, disabled pre-extraction historical related-event recall by default to avoid per-chunk serial embedding and search; event, entity, persistence, and retrieval logic unchanged.
- Removed broken extract compatibility patches, post-init SiliconFlow property hacks, and never-effective retrieval timing monkey-patch install; kept existing retrieval stats compatibility.

## v1.8.7 · 2026-09-13

- Fixed XLS/XLSX ingestion losing table structure; preserves product record boundaries and reduces cross-model / side-by-side product mixing; tables use standard chunking—re-slice existing tables to take effect (#179).
- Fixed non-retryable engine errors being rescheduled while preserving upstream classification; rate limits, timeouts, and other recoverable errors still retry (#177, #178).
- Fixed Docker Compose not passing `SAG_EMBEDDING_DIMENSIONS` to the API container so configured vector dimensions apply (#171).
- Startup warns when environment variables differ from saved model config; database config wins; values are not leaked in messages (#173).
- Web fonts ship with the app; removed build-time dependency on Google Fonts (#170).

## v1.8.6 · 2026-09-03

- Fixed SiliconFlow `BAAI/bge-m3` still sending `dimensions=1024` when unset and rejecting embed requests: keeps 1024-dim vector mode for init but omits the request parameter for this verified provider/model pair to avoid document import rollback (#159).

## v1.8.5 · 2026-09-02

- Fixed folder import and OCTX import/export when `crypto.randomUUID()` is missing in browser/WebView: safe fallback when `getRandomValues()` exists; clear error without Web Crypto (#161).
- Document extraction uses standard profile: up to 20 events and 20 entities per event per chunk; optional compact profile caps entities per event at 8 to limit graph/retrieval blow-up (#160).
- Local SQLite document index uses WAL, busy timeout, and single-process write serialization to reduce `database is locked` on concurrent uploads (#158).

## v1.8.4 · 2026-08-30

- Local DeepSeek Harness connector for published `@zleap-ai/dsh-sag@0.1.0` Profile Bundle discovery and SAG connection; configurable default sources, connection tokens, and reuse of local knowledge via search, raw read, documents, and source operations.
- Explicit `local` / `password` auth modes: default remains local name login; password mode validates email/password, disables first-user bootstrap, and rejects old local tokens after mode switch.
- Fixed extraction prompt language for non-Chinese engines so instructions match the knowledge-base engine language.

## v1.8.3 · 2026-08-24

- Windows desktop skips legacy knowledge-engine migration on upgrade and starts a fresh 1.8.3 knowledge workspace, keeping accounts, model settings, uploads, and legacy engine data so permission or lock issues do not block SAG startup; legacy KB hidden until a later recovery path ships.

## v1.8.2 · 2026-08-24

- Fixed Windows legacy KB upgrade when OCTX temp dirs change or read-only leftovers break backup/switch; supports safe resume after interrupt.
- Fixed web UI reopening storage choice after gateway timeout on knowledge-base storage submission; follows authoritative server state to avoid concurrent choice conflicts.

## v1.8.1 · 2026-08-24

- Fixed UI reopening storage options after migration choice submit timeout and duplicate selection causing storage conflicts; shows migration progress after first confirm using server-accepted choice.
- Fixed Windows migration backup of OCTX artifacts failing with `WinError 5` on read-only or restricted files; macOS migration backup and storage switch remain compatible.

## v1.8.0 · 2026-08-23

- Upgraded `zleap-sag` to 0.10.0 with optional backup/restore data migration for existing SQLite + LanceDB users at startup.
- Improved model config sync with engine instances; preserves embedding space for existing KBs; new config available for document processing and retrieval.
- Fixed batch import, pause/resume, and reprocess when old checkpoints lack generation info; tolerates incomplete extraction structures from models such as DeepSeek.
- Fixed OCTX legacy export missing artifacts, import recovery, and vector compatibility; more reliable cross-version migration and backup.

## v1.7.0 · 2026-08-22

- LaTeX math in knowledge-base documents, search summaries, and Q&A (inline and block): fractions, subscripts, Greek letters, percent, long formulas split across blocks.
- Q&A models keep explicit LaTeX delimiters; code, money, paths, and links are not misclassified as math.
- Better query analysis and retrieval for complex model IDs; avoids splitting English alphanumeric tokens incorrectly during retrieval.

## v1.6.9 · 2026-08-19

- Fixed DOCX parse failures with broken image relations; tolerates missing image refs in Word documents.

## v1.6.8 · 2026-08-19

- OCTX 0.1.6 vector export and partial vector reuse: compatible vectors reused; missing/incompatible records rebuild safely.
- Stable desktop web port reuse and auto-update error messaging; avoids origin drift at startup; clear guidance on signature verification failure.
- Fixed official MinerU PDF pause callback mismatch (`should_pause`) causing parse jobs to fail immediately.

## v1.6.7 · 2026-08-17

- Fixed long filename/path overflow in folder import conflict UI; bulk “skip all / add all anyway” on conflict step.
- Folder import dedupes by relative path: same filename in different subfolders is not a false duplicate; supports directory trees with subfolders.
- Fixed crash when DeepSeek returns null extraction structure: “Chunk extraction failed: 'NoneType' object is not iterable”.
- Fixed unstable desktop web port causing repeated first-run guidance every startup.

## v1.6.6 · 2026-08-17

- Fixed uploads stuck in “queued” for long periods: MinerU polling surfaces parse progress; status moves from queued to parsing; added task/poll/timeout logging.
- Fixed delete source timing out after long loading: per-source stop signals; in-flight jobs yield at safe checkpoints and release leases; delete completes within the request window.

## v1.6.5 · 2026-08-17

- MinerU SSRF guard allows fake-ip proxy DNS (198.18.0.0/15) so official parsing works behind proxies.
- Missing chunk vector self-heal: transient index failures no longer fail entire document processing.

## v1.6.4 · 2026-08-17

- MinerU provider vs official URL conflict: protocol auto-follows URL host; pasting official URL alone enables official parsing.
- Document delete no longer hits resource-in-use errors; new uploads queue until delete cleanup finishes.

## v1.6.3 · 2026-08-17

- MinerU official API v4 document parsing: provider config, batch tasks, signed upload URLs, status polling, resume; auth only to official API; auto-migrates legacy 302 config conflicting with official URL.
- Document list/detail shows parser (MinerU service/model or MarkItDown), progress, and fallback; parse errors redacted before persist.

## v1.6.2 · 2026-08-14

- Desktop persistent update status: new version, download progress, restart-to-install after download; build version in top-left; web and desktop can confirm running version quickly.

## v1.6.1 · 2026-08-14

- Per-document OCTX export, task diagnostic logs, and auto-download failure feedback; isolated desktop OCTX worker; fixed single-document event relation trimming and macOS export issues.
- Local folder batch import: web and macOS scan/filter files, handle name conflicts, batch progress, cancel and retry.

## v1.6.0 · 2026-08-13

- OCTX source import/export: integrity checks, conflict handling, progress resume, failure cleanup; vector reuse when compatible for migration and backup.
- Chinese continuous-text retrieval: fast search tokenizes/expands unsegmented Chinese queries (e.g. compound terms) while keeping the raw query in the mix.
- Stronger document lifecycle: pause/resume/reprocess/delete concurrency; isolated deleting data; auto-repair interrupted maintenance.
- Adjusted default fast retrieval and added relevance evaluation for stabler multi-path fast recall.
- Fixed large uploads fully read before size check; detail panel chunk raw text display; upgraded release workflow deps.

## v1.5.3 · 2026-08-07

- Assistant messages: `status` / `error` columns persist partial answers and structured errors on failure/cancel; UI shows dedicated failure bubbles and survives refresh; Message SAEnum uses `values_callable` aligned with `server_default`.
- “Clear logs” actually clears the diagnostic buffer.
- Large parsed content in detail panel uses chunked rendering; fixes overflow.

## v1.5.2 · 2026-08-06

- Diagnostic log export: key events for model config, KB upload, and Q&A; Settings → Diagnostics one-click JSON for engineering; web and desktop; API keys redacted; desktop attaches runtime log file.
- Layered errors: `layer` / `stage` / `request_id`; error codes consolidated into `ErrorCode` enum for retry and localization.

## v1.5.1 · 2026-08-05

- Fixed document extraction failing on SQLite 64-bit integer overflow: oversized numbers stored as text to avoid import failure.

## v1.5.0 · 2026-08-03

- Official CLI [`@zleap-ai/sag-cli`](https://www.npmjs.com/package/@zleap-ai/sag-cli): one command mounts SAG knowledge MCP in Codex or Claude Code; local Docker needs no token; remote instances use `sag auth login` without hand-editing Agent MCP config.
- User guide “MCP guide” reworked around **SAG CLI**: recommended one-command Codex/Claude Code mount, optional Skill, fallback manual MCP config; README updated.
- Skill (`SKILL.md` + `references/`) moved from SAG repo into `@zleap-ai/sag-cli` npm package; SAG README step 2 copies from CLI package.

## v1.4.0 · 2026-07-23

- Open source rebuilt on `zleap-sag` with new UI; legacy source on `v1` branch unmaintained.
- Fixed event extraction when some OpenAI-compatible models omit `is_valid`; recursive defaults for child events.
- Updated SAG brand icons across web, macOS, Windows; desktop installers hide system menu bar by default.
- README community: Discord added; Discord and WeChat QR moved to document footer.
- Knowledge universe explore: “time as flight”—in-source scroll drives camera on count axis (inertia, axis walls, windowed fire-and-forget paging, fast-flight lookahead); drag/rotate and pinch zoom orthogonal.
- Explore axis is snapshot-stable **ordinal count axis**: timeline canonical order plus narrative rank tie-break; each event bundle ships `ordinal` and `total_events` (timeline `schema_version` 2→3). Full-book import with identical timestamps explores in reading order instead of UUID random order; scroll paging restored.
- Size/brightness camera-relative: computed per frame from node depth minus flight depth (mesh/card/edge); full presence where camera arrives; page transitions materialize/dissolve in place.
- Browse nebula = explore corridor: galaxy dust GPU-stretched along count axis for unloaded history; loaded window yields to real nodes; particle budget unchanged.
- Immersion polish: enter source through cloud dive; corridor glow and distant fade; high-speed flight cards collapse to points then expand; passed events leave ember trails; nebula drift frozen during camera gestures; book sources show “items x–y of N” instead of redundant dates.
- Uploads normalized to Markdown: PDF via 302.AI MinerU 2.5 with MarkItDown fallback; other files default MarkItDown.
- 302.AI one-click reuses one key for LLM, embedding, MinerU; settings add document parsing config.
- MinerU job state and results resumable/cached to avoid duplicate billing on retries/reprocess.

## v1.3.0 · 2026-07-22

- Electron desktop: signed/notarized macOS Apple Silicon DMG; Windows x64 unsigned installer for now; GitHub Releases stable auto-update on both platforms.
- Public release pipeline and one-shot version script: full CI, native dual-platform builds, update metadata validation, and SHA-256 checksum files.
- Knowledge universe explore: “time as flight”—in-source scroll drives the camera along the count axis (inertia, axis-end walls, fire-and-forget windowed paging, speed-based lookahead); drag/rotate and pinch zoom remain orthogonal.
- Explore axis uses a snapshot-stable **ordinal count axis**: timeline canonical order plus narrative rank tie-break; each event bundle includes `ordinal` and `total_events` (timeline `schema_version` 2→3). Books where every event shared one timestamp now explore in reading order instead of UUID-random order, with scroll paging restored.
- Camera-relative near/far sizing: visual scale and brightness from “node depth − flight depth” each frame (mesh, cards, edges aligned); full presence where the camera stops; page enter/exit is in-place materialize/dissolve.
- Browse-mode nebula as explore corridor: galaxy dust GPU-stretched along the count axis for unloaded history; the loaded window yields to real nodes without changing particle budget or upload rules.
- Immersion polish: enter a source through a cloud dive; corridor highlights and distant fade; high-speed flight collapses cards to points then expands on stop; passed events leave ember trails; nebula drift frozen during camera gestures; book sources show “items x–y of N” at the bottom.
- Uploads normalized to Markdown: PDF via 302.AI MinerU 2.5 with MarkItDown fallback; other formats default to MarkItDown.
- 302.AI first-time setup reuses one API key for LLM, embedding, and MinerU; settings add document parsing configuration.
- MinerU task status and parse results are resumable and cacheable to avoid duplicate charges from background retries or concurrent reprocessing.

## v1.2.2 · 2026-07-09

- Fixed `ModelConfigPatch` type error in v1.2.1; gate runs fully and uses real exit codes.

## v1.2.x · third review wave

- Composer aligned with mainstream: attachment menu (image paste / auto “conversation upload” KB), `@` multi-select source scope (`source_ids`), context usage ring (CJK-aware token estimate + configurable window).
- Message hover: copy / retry / delete / timestamp; SSE tool events → shimmer execution feedback.
- Detail panel: official Resizable width (persisted), Markdown default with raw toggle; window crossfade + draggable resize (0709 fix); optional “little astronaut” pet (emoji helmet, viewport-level, disableable).

## v1.1.0 · image messages

- Vision pipeline: attachment upload/fetch, message attachments, OpenAI vision multimodal prompt (base64 in-turn, text-only history), composer attachments and paste, authed image rendering.

## v1.0.x · design lock

- Layered destructive actions (sidebar archive reversible; delete only in archive); keyboard focus everywhere; `chat-live` stream mirror (nav without dropping stream + reattach + generating badge); thread archive; real upload progress; CI gates.

## v0.4.x

- Source MCP tools 3→7: `list_documents / outline / grep / read` exploration primitives; layout height chain root fix (in-app scroll).

## v0.3.0 · product shape

- Agent client with knowledge base: chat as main entry (default agent = all sources), search (list/graph + dynamic timeline), KB dual view, three-column detail (raw preview), Mac-style window chrome.

## v0.2.0 · personal SAG demo

- Single-user Agent model; sources as MCP (HTTP/stdio); Agent can mount external MCP; brand unified as SAG.
