"""Fetch and normalize the public OpenRouter model catalog for settings UI."""

from __future__ import annotations

import time
from typing import Any

import httpx

from sag_api.branding import PRODUCT_NAME
from sag_api.core.errors import ConfigurationError, UpstreamError
from sag_api.core.model_providers import get_model_provider

_CACHE_TTL_SECONDS = 300.0
_cache: dict[str, tuple[float, list[dict[str, Any]]]] = {}


def _vendor_for(model_id: str) -> str:
    return model_id.split("/", 1)[0] if "/" in model_id else model_id


def normalize_openrouter_models(payload: Any) -> list[dict[str, Any]]:
    if not isinstance(payload, dict) or not isinstance(payload.get("data"), list):
        raise UpstreamError("OpenRouter returned an unexpected models catalog")
    models: list[dict[str, Any]] = []
    for item in payload["data"]:
        if not isinstance(item, dict):
            continue
        model_id = str(item.get("id") or "").strip()
        if not model_id:
            continue
        name = str(item.get("name") or model_id).strip() or model_id
        context = item.get("context_length")
        context_length = int(context) if isinstance(context, (int, float)) and context > 0 else None
        models.append(
            {
                "id": model_id,
                "name": name,
                "vendor": _vendor_for(model_id),
                "context_length": context_length,
            }
        )
    models.sort(key=lambda row: (row["vendor"].lower(), row["id"].lower()))
    return models


def filter_openrouter_models(
    models: list[dict[str, Any]],
    *,
    query: str = "",
    vendor: str = "",
) -> list[dict[str, Any]]:
    needle = query.strip().lower()
    vendor_key = vendor.strip().lower()
    filtered: list[dict[str, Any]] = []
    for model in models:
        if vendor_key and str(model["vendor"]).lower() != vendor_key:
            continue
        if needle:
            haystack = f"{model['id']} {model['name']} {model['vendor']}".lower()
            if needle not in haystack:
                continue
        filtered.append(model)
    return filtered


def openrouter_vendors(models: list[dict[str, Any]]) -> list[str]:
    seen: set[str] = set()
    vendors: list[str] = []
    for model in models:
        vendor = str(model["vendor"])
        key = vendor.lower()
        if key in seen:
            continue
        seen.add(key)
        vendors.append(vendor)
    return vendors


async def fetch_openrouter_models(
    *,
    base_url: str | None = None,
    api_key: str | None = None,
    force_refresh: bool = False,
) -> list[dict[str, Any]]:
    provider = get_model_provider("openrouter")
    root = (base_url or provider.default_base_url or "https://openrouter.ai/api/v1").rstrip("/")
    cache_key = root.lower()
    now = time.monotonic()
    cached = _cache.get(cache_key)
    if cached and not force_refresh and now - cached[0] < _CACHE_TTL_SECONDS:
        return [dict(item) for item in cached[1]]

    headers = {
        "Accept": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": PRODUCT_NAME,
    }
    if api_key and api_key.strip():
        headers["Authorization"] = f"Bearer {api_key.strip()}"

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.get(f"{root}/models", headers=headers)
    except httpx.TimeoutException as exc:
        raise UpstreamError("OpenRouter model catalog timed out") from exc
    except httpx.RequestError as exc:
        raise UpstreamError(f"OpenRouter model catalog unreachable: {exc}") from exc

    if response.status_code in {401, 403}:
        raise ConfigurationError("OpenRouter rejected the API key while listing models")
    if response.status_code >= 400:
        raise UpstreamError(f"OpenRouter model catalog failed ({response.status_code})")

    try:
        payload = response.json()
    except ValueError as exc:
        raise UpstreamError("OpenRouter model catalog returned non-JSON data") from exc

    models = normalize_openrouter_models(payload)
    _cache[cache_key] = (now, models)
    return [dict(item) for item in models]


def clear_openrouter_catalog_cache() -> None:
    _cache.clear()
