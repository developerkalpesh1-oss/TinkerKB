# sag-api

sag's backend service: FastAPI + `zleap-sag`.

Stratification

| Layer | Contents | Responsibilities |
|---|---|---|
| Adapter | `sag_api/sag/` | **Only** place that imports `zleap-sag`; source ↔ `DataEngine` |
| Connectors | `sag_api/connectors/` | Ingestion abstractions + registry (file upload → dynamic sync) |
| Document parsing | `sag_api/parsing/` | Markdown passthrough; PDF prefers MinerU with automatic fallback; `anydoc` converts DOCX/PPTX/EPUB/PDF/CSV locally (`parsing/anydoc.py`); Excel and other formats via MarkItDown |
| Job queue | `sag_api/jobs/` | Background orchestration (ingest → extract state machine) |
| Generation | `sag_api/generation/` | Retrieval → streamed LLM answers + citations |
| Tools | `sag_api/tools/` | Agent tools: built-in retrieval/entities + remote MCP adapters (shared `Tool` interface) |
| Agent Core | `sag_agent/` | Standalone orchestration: lifecycle, events, tools, approvals, cancel, storage ports |
| Agent adapter | `sag_api/services/agent_service.py` | Wires SAG models, tools, and sessions into Agent Core |
| MCP | `sag_api/mcp/` | Source-as-MCP: FastMCP server + Streamable HTTP mount (`/mcp/`) + stdio entry |
| Domain services | `sag_api/services/` | Pure business logic; no FastAPI dependency |
| API | `sag_api/api/v1/` | HTTP routes: IO, validation, serialization only |

Run 

```bash
python -m venv .venv && . .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
uvicorn sag_api.main:app --reload --host 0.0.0.0 --port 8000
```

Document UI: http://localhost: 8000/docs

You can also run `make api` in the repository root. The development server listens to all native NICs by default, making it easy to access the Web from a LAN address. In the production environment, please expose the service through reverse proxy and access control.
