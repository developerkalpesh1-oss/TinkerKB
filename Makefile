.DEFAULT_GOAL := help
.PHONY: help dev api web install install-api install-web test build setup-dify release release-dry-run compose-config compose-up compose-ps compose-logs compose-down compose-up-postgres compose-down-postgres

help: ## List available commands
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'

install: install-api install-web ## Install API and Web dependencies

install-api: ## Install API deps (editable + dev)
	cd apps/api && python -m venv .venv && . .venv/bin/activate && pip install -e ".[dev]"

install-web: ## Install Web dependencies
	cd apps/web && npm ci

dev: ## Hint: run make api and make web in separate terminals
	@echo "In one terminal run:  make api"
	@echo "In another terminal run: make web"

api: ## Start API (local SQLite+LanceDB, hot reload, LAN accessible)
	cd apps/api && . .venv/bin/activate && uvicorn sag_api.main:app --reload --host 0.0.0.0 --port 8000

web: ## Start Web (Next dev, LAN accessible)
	cd apps/web && npm run dev -- -H 0.0.0.0

test: ## Run API and Agent Core tests
	cd apps/api && . .venv/bin/activate && pytest -q

build: ## Build Web production bundle
	cd apps/web && npm run build

setup-dify: ## Generate and persist optional Dify external knowledge API key
	python3 scripts/setup_dify.py

release: ## Create and push a stable tag on reviewed public/main
	@test -n "$(VERSION)" || (echo "VERSION is required, e.g.: make release VERSION=1.4.0" && exit 1)
	node scripts/release-public.mjs --tag-only "$(VERSION)"

release-dry-run: ## Validate tag-only release preconditions without creating a tag
	@test -n "$(VERSION)" || (echo "VERSION is required, e.g.: make release-dry-run VERSION=1.4.0" && exit 1)
	node scripts/release-public.mjs --tag-only "$(VERSION)" --dry-run

compose-config: ## Validate default Docker Compose (SQLite + LanceDB)
	docker compose config --quiet

compose-up: ## Quick Docker start (web + api, persistent data)
	docker compose up -d --build

compose-ps: ## Show Docker service status
	docker compose ps

compose-logs: ## Follow Docker logs
	docker compose logs -f api web

compose-down: ## Stop Compose stack
	docker compose down

compose-up-postgres: ## Start with Postgres + pgvector override (configure .env first)
	docker compose -f compose.yaml -f compose.postgres.yaml up -d --build

compose-down-postgres: ## Stop Postgres override deployment
	docker compose -f compose.yaml -f compose.postgres.yaml down
