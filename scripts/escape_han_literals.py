#!/usr/bin/env python3
"""Rewrite Han characters in selected Python files as \\uXXXX escapes."""

from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TARGETS = [
    ROOT / "apps/api/sag_api/generation/zh_locale_corpus.py",
    ROOT / "apps/api/tests/fixtures/LANGUAGE_SPECIFIC_ZH_NLP_CORPUS.py",
]


def escape(text: str) -> str:
    out: list[str] = []
    for ch in text:
        code = ord(ch)
        if 0x3400 <= code <= 0x9FFF:
            out.append(f"\\u{code:04x}")
        else:
            out.append(ch)
    return "".join(out)


def main() -> None:
    for path in TARGETS:
        raw = path.read_text(encoding="utf-8")
        new = escape(raw)
        if new == raw:
            print(f"unchanged: {path.relative_to(ROOT)}")
            continue
        path.write_text(new, encoding="utf-8", newline="\n")
        print(f"escaped: {path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
