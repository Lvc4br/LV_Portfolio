"""Lightweight multilingual contact-message triage.

Heuristic signals are not calibrated probabilities. Positive results go to
human review; messages are never blocked or deleted by this module.
"""
from __future__ import annotations

import re
import unicodedata
from functools import lru_cache

try:
    from wiqaya import Wiqaya
except ImportError:
    Wiqaya = None


# All 75 language dictionaries advertised by Wiqaya 0.2.4.
SUPPORTED_LANGUAGES = (
    "af", "am", "ar", "az", "be", "bg", "ca", "ceb", "cs", "cy", "da",
    "de", "dz", "el", "en", "eo", "es", "et", "eu", "fa", "fi", "fil",
    "fr", "gd", "gl", "hi", "hr", "hu", "hy", "id", "is", "it", "ja",
    "kab", "kh", "ko", "la", "lt", "lv", "mi", "mk", "ml", "mn", "mr",
    "ms", "mt", "my", "nl", "no", "pih", "piy", "pl", "pt", "ro", "rop",
    "ru", "sk", "sl", "sm", "sq", "sr", "sv", "ta", "te", "tet", "th",
    "tlh", "to", "tr", "uk", "uz", "vi", "yid", "zh", "zu",
)

_THREAT_PATTERNS = (
    re.compile(r"\b(?:i(?:'m| am)? going to kill you|i will kill you|i'll kill you)\b"),
    re.compile(r"\b(?:vou te matar|vou matar você|vou acabar com você|te mato)\b"),
    re.compile(r"\b(?:te voy a matar|voy a matarte|te mataré)\b"),
    re.compile(r"\b(?:je vais te tuer|je te tuerai)\b"),
    re.compile(r"\b(?:ti ammazzo|ti ucciderò)\b"),
    re.compile(r"\b(?:ich werde dich töten|ich bringe dich um)\b"),
    re.compile(r"\b(?:я тебя убью|убью тебя)\b"),
    re.compile(r"\b(?:seni öldüreceğim|seni öldürürüm)\b"),
    re.compile(r"(?:سأقتلك|سوف أقتلك|سأقوم بقتلك)"),
    re.compile(r"(?:我要杀了你|我会杀了你)"),
    re.compile(r"(?:殺してやる|お前を殺す)"),
)


@lru_cache(maxsize=len(SUPPORTED_LANGUAGES))
def _detector(language: str):
    if Wiqaya is None:
        raise RuntimeError("Wiqaya is not installed")
    return Wiqaya(lang=language)


def _normalize(value: str) -> str:
    normalized = unicodedata.normalize("NFKC", value).casefold()
    return "".join(char for char in normalized if char not in {"\u200b", "\u200c", "\u200d", "\ufeff"})


def moderation_unavailable() -> dict:
    return {
        "status": "not_analyzed",
        "scores": {},
        "categories": [],
        "reasons": ["Análise automática indisponível; revisão manual necessária."],
    }


def moderate_message(message: str) -> dict:
    normalized = _normalize(message)
    matched_terms: set[str] = set()
    matched_languages: set[str] = set()
    languages_checked = 0

    for language in SUPPORTED_LANGUAGES:
        try:
            found = _detector(language).get_profane_words(normalized) or []
            languages_checked += 1
        except Exception:
            continue
        if found:
            matched_languages.add(language)
            for term in found:
                if isinstance(term, str) and term.strip():
                    matched_terms.add(_normalize(term.strip()))

    if languages_checked == 0:
        raise RuntimeError("No multilingual profanity dictionaries could be loaded")

    threat_detected = any(pattern.search(normalized) for pattern in _THREAT_PATTERNS)
    profanity_count = len(matched_terms)
    profanity_score = (
        min(0.95, 0.55 + 0.10 * max(0, profanity_count - 1))
        if profanity_count else 0.0
    )
    threat_score = 0.95 if threat_detected else 0.0
    overall_score = max(profanity_score, threat_score)

    categories = []
    reasons = []
    if profanity_count:
        categories.append("profanity")
        reasons.append(
            f"Léxico multilíngue identificou {profanity_count} termo(s) potencialmente ofensivo(s)."
        )
    if threat_detected:
        categories.append("threat")
        reasons.append("Padrão textual compatível com ameaça explícita identificado.")

    status = "priority" if threat_detected else "review" if profanity_count else "clear"
    return {
        "status": status,
        "scores": {
            "overall": round(overall_score, 3),
            "profanity": round(profanity_score, 3),
            "threat": round(threat_score, 3),
            "profanity_matches": profanity_count,
            "languages_checked": languages_checked,
            "languages_with_matches": sorted(matched_languages),
        },
        "categories": categories,
        "reasons": reasons,
    }
