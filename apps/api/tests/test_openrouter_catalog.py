"""OpenRouter catalog normalization and filtering."""

from __future__ import annotations

import pytest

from sag_api.core.errors import UpstreamError
from sag_api.services.openrouter_catalog import (
    clear_openrouter_catalog_cache,
    filter_openrouter_models,
    normalize_openrouter_models,
    openrouter_vendors,
)


def test_normalize_openrouter_models_keeps_vendor_and_context():
    models = normalize_openrouter_models(
        {
            "data": [
                {"id": "openai/gpt-4o-mini", "name": "OpenAI: GPT-4o Mini", "context_length": 128000},
                {"id": "anthropic/claude-sonnet-4", "name": "Anthropic: Claude Sonnet 4", "context_length": 200000},
                {"id": "", "name": "ignored"},
            ]
        }
    )
    assert [model["id"] for model in models] == [
        "anthropic/claude-sonnet-4",
        "openai/gpt-4o-mini",
    ]
    assert models[0]["vendor"] == "anthropic"
    assert models[1]["context_length"] == 128000


def test_normalize_openrouter_models_rejects_bad_envelope():
    with pytest.raises(UpstreamError):
        normalize_openrouter_models({"data": {}})


def test_filter_and_vendors():
    models = normalize_openrouter_models(
        {
            "data": [
                {"id": "openai/gpt-4o", "name": "GPT-4o", "context_length": 128000},
                {"id": "openai/gpt-4o-mini", "name": "GPT-4o Mini", "context_length": 128000},
                {"id": "google/gemini-2.5-flash", "name": "Gemini 2.5 Flash", "context_length": 1048576},
            ]
        }
    )
    assert openrouter_vendors(models) == ["google", "openai"]
    assert [m["id"] for m in filter_openrouter_models(models, vendor="openai")] == [
        "openai/gpt-4o",
        "openai/gpt-4o-mini",
    ]
    assert [m["id"] for m in filter_openrouter_models(models, query="flash")] == [
        "google/gemini-2.5-flash",
    ]


def test_clear_cache_helper():
    clear_openrouter_catalog_cache()
