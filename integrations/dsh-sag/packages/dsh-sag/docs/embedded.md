# dsh-sag embedded mode

Embedded mode is for advanced deployments where DeepSeek Harness `0.2.0-rc.2` starts the `zleap-sag==0.15.0` engine directly. Typical local SAG users do not need this mode. Both the plugin and Python sidecar require the exact engine version; other versions fail before initialization.

## Prepare the runtime

Requires Python 3.11+ and `uv`. Install the built package from source into the target profile per the plugin README; before a public npm release, use a local pack result.

From the plugin directory inside the SAG repository:

```sh
cd integrations/dsh-sag
node scripts/setup-runtime.mjs --python python3 --target "$HOME/.local/share/dsh-sag"
```

`dsh plugin ... exec` runs commands in the profile install directory, so the current directory does not need `node_modules`:

```sh
dsh plugin --profile web exec node node_modules/@zleap-ai/dsh-sag/scripts/setup-runtime.mjs --python python3 --target "$HOME/.local/share/dsh-sag"
```

This creates a pinned Python environment under `dsh-sag-runtime-0.15.0` in the target directory and prints the interpreter path. Legacy `dsh-sag-runtime-0.1.0` directories are kept; upgrades do not reinstall interpreters used by older sidecars.

## Configuration

Prepare a SAG Engine env file, for example `/etc/dsh-sag/sag.env`. SQLite and LanceDB default to `./.zleap/` under the sidecar workdir; set `SAG_DATA_DIR` explicitly so restarts and upgrades share one path. `SAG_STORAGE_MODE` must be `normal` or `lite`; `fast` uses chunk vector retrieval and therefore requires `normal`.

```dotenv
SAG_STORAGE_MODE=normal
SAG_DATA_DIR=/var/lib/dsh-sag
OPENAI_API_KEY=your-api-key
OPENAI_BASE_URL=https://your-provider/v1
LLM_MODEL=your-llm-model
EMBEDDING_MODEL=your-embedding-model
EMBEDDING_SCHEMA_DIMENSIONS=1024
EMBEDDING_REQUEST_DIMENSIONS=none
```

The example suits models that return fixed 1024-dimensional vectors and do not accept a `dimensions` parameter. Adjust dimensions and endpoints for your model. When `EMBEDDING_API_KEY` / `EMBEDDING_BASE_URL` are unset, embedding reuses `OPENAI_*`.

When upgrading from 0.10.0, remove legacy `EMBEDDING_DIMENSIONS` from the env file and sidecar process environment: even when empty, 0.15.0 refuses to start and points to the new names. `EMBEDDING_SCHEMA_DIMENSIONS` defines the vector store schema and validates returned vectors; `EMBEDDING_REQUEST_DIMENSIONS` only controls the optional `dimensions` request parameter. To preserve old combined `EMBEDDING_DIMENSIONS=N` behavior, set both to `N`; fixed-dimension models usually set schema only and omit or set request to `none`. Legacy deployments without explicit dimensions may omit both (defaults unset). Do not change models or vector dimensions on existing storage.

These environment variables select the Python interpreter, SAG env file, and allowed namespaces:

```sh
export DSH_SAG_PYTHON="$HOME/.local/share/dsh-sag/dsh-sag-runtime-0.15.0/bin/python"
export DSH_SAG_ENV_FILE=/etc/dsh-sag/sag.env
export DSH_SAG_NAMESPACES='[{"id":"product-docs","label":"Product docs"}]'
```

Harness home prefers `$DSH_HOME`, otherwise `~/.dsh`. Write the patch below to `$DSH_HOME/profiles/web/cordis.patch.yml` (or `~/.dsh/profiles/web/cordis.patch.yml` when `$DSH_HOME` is unset):

```yaml
- id: dsh-sag
  name: '@zleap-ai/dsh-sag'
  config:
    mode: embedded
    pythonCommand: !!js process.env.DSH_SAG_PYTHON
    envFile: !!js process.env.DSH_SAG_ENV_FILE
    namespaces: !!js JSON.parse(process.env.DSH_SAG_NAMESPACES)
    defaultMode: fast
    maxResults: 20
    maxReadEngines: 4
    requestTimeoutMs: 30000
    shutdownGraceMs: 5000
```

Each namespace `id` must match a SAG data source: non-empty, unique, at most 36 URL-safe characters. `label` is for humans and models only.

## Startup and diagnostics

On load, the plugin checks the Python executable, env file, protocol version, `zleap-sag` version, engine health, evidence read capability, and namespace list. Any failure stops loading and logs a concrete reason in dsh.

Dump final config without starting services, then start the `web` profile and watch boot logs:

```sh
dsh --profile web --dump-config
dsh web
```

On uninstall or dsh shutdown, the plugin sends `shutdown` to the sidecar and waits for the engine to release resources; after `shutdownGraceMs` it terminates the managed process tree. In-flight retrieval timeouts follow `requestTimeoutMs`.
