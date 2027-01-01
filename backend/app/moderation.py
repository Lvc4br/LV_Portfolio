"""Layered multilingual contact moderation.

Signals are heuristic and are not calibrated probabilities. High-confidence
explicit abuse is quarantined; ambiguous cases remain available for human review.
"""
from __future__ import annotations

import re
import unicodedata
from functools import lru_cache

try:
    from wiqaya import Wiqaya
except ImportError:
    Wiqaya = None

SUPPORTED_LANGUAGES = (
    "af", "am", "ar", "az", "be", "bg", "ca", "ceb", "cs", "cy", "da",
    "de", "dz", "el", "en", "eo", "es", "et", "eu", "fa", "fi", "fil",
    "fr", "gd", "gl", "hi", "hr", "hu", "hy", "id", "is", "it", "ja",
    "kab", "kh", "ko", "la", "lt", "lv", "mi", "mk", "ml", "mn", "mr",
    "ms", "mt", "my", "nl", "no", "pih", "piy", "pl", "pt", "ro", "rop",
    "ru", "sk", "sl", "sm", "sq", "sr", "sv", "ta", "te", "tet", "th",
    "tlh", "to", "tr", "uk", "uz", "vi", "yid", "zh", "zu",
)

# Normalize common obfuscation before applying high-confidence rules.
_TRANSLATION = str.maketrans({
    "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t",
    "@": "a", "$": "s",
})
_ZERO_WIDTH = {"\u200b", "\u200c", "\u200d", "\ufeff", "\u2060"}

# Only explicit, directed threats are auto-blocked. These patterns are
# intentionally conservative; uncertain language is routed to human review.
_THREAT_PATTERNS = tuple(re.compile(p, re.IGNORECASE) for p in (
    r"\b(?:i(?:'m| am)? going to kill you|i will kill you|i'll kill you)\b",
    r"\b(?:vou te matar|vou matar você|vou acabar com você|te mato)\b",
    r"\b(?:te voy a matar|voy a matarte|te mataré)\b",
    r"\b(?:je vais te tuer|je te tuerai)\b",
    r"\b(?:ti ammazzo|ti ucciderò)\b",
    r"\b(?:ich werde dich töten|ich bringe dich um)\b",
    r"\b(?:я тебя убью|убью тебя)\b",
    r"\b(?:seni öldüreceğim|seni öldürürüm)\b",
    r"(?:سأقتلك|سوف أقتلك|سأقوم بقتلك)",
    r"(?:我要杀了你|我会杀了你)",
    r"(?:殺してやる|お前を殺す)",
))

# High-confidence directed insults/slurs. This is a seed ruleset, not a
# complete catalogue of abuse or a substitute for contextual review.
_EXPLICIT_ABUSE_PATTERNS = tuple(re.compile(p, re.IGNORECASE) for p in (
    r"\bfilho\s+da\s+puta\b",
    r"\bfilha\s+da\s+puta\b",
    r"\b(?:vai\s+tomar\s+no\s+cu|vai\s+se\s+foder|seu\s+merda|sua\s+merda)\b",
    r"\b(?:motherfucker|son\s+of\s+a\s+bitch|piece\s+of\s+shit|fuck\s+you)\b",
    r"\b(?:hijo\s+de\s+puta|vete\s+a\s+la\s+mierda|me\s+cago\s+en\s+ti)\b",
    r"\b(?:fils\s+de\s+pute|va\s+te\s+faire\s+foutre)\b",
    r"\b(?:figlio\s+di\s+puttana|vaffanculo)\b",
    r"\b(?:sohn\s+einer\s+hure|fick\s+dich)\b",
))

@lru_cache(maxsize=len(SUPPORTED_LANGUAGES))
def _detector(language: str):
    if Wiqaya is None:
        raise RuntimeError("Wiqaya is not installed")
    return Wiqaya(lang=language)


def _normalize(value: str) -> str:
    value = unicodedata.normalize("NFKC", value).casefold().translate(_TRANSLATION)
    value = "".join(char for char in value if char not in _ZERO_WIDTH)
    # Collapse punctuation/spacing used to evade simple word matching.
    return re.sub(r"[\W_]+", " ", value, flags=re.UNICODE).strip()


def moderation_unavailable() -> dict:
    return {
        "status": "not_analyzed",
        "scores": {},
        "categories": [],
        "reasons": ["Análise automática indisponível; revisão manual necessária."],
    }


def moderate_message(message: str) -> dict:
    normalized = _normalize(message)
    threat_detected = any(pattern.search(normalized) for pattern in _THREAT_PATTERNS)
    explicit_matches = sum(bool(pattern.search(normalized)) for pattern in _EXPLICIT_ABUSE_PATTERNS)

    matched_languages: set[str] = set()
    matched_terms: set[str] = set()
    languages_checked = 0
    detector_failures = 0
    for language in SUPPORTED_LANGUAGES:
        try:
            found = _detector(language).get_profane_words(normalized) or []
            languages_checked += 1
        except Exception:
            detector_failures += 1
            continue
        if found:
            matched_languages.add(language)
            for term in found:
                if isinstance(term, str) and term.strip():
                    matched_terms.add(_normalize(term.strip()))

    if languages_checked == 0:
        raise RuntimeError("No multilingual profanity dictionaries could be loaded")

    profanity_count = len(matched_terms)
    profanity_detected = bool(profanity_count or explicit_matches)
    threat_score = 0.98 if threat_detected else 0.0
    profanity_score = 0.98 if explicit_matches else (min(0.90, 0.55 + 0.10 * max(0, profanity_count - 1)) if profanity_count else 0.0)
    overall_score = max(profanity_score, threat_score)
    categories = []
    reasons = []
    if profanity_detected:
        categories.append("profanity")
        reasons.append("Sinais de linguagem ofensiva identificados por regras explícitas e/ou léxico multilíngue.")
    if threat_detected:
        categories.append("threat")
        reasons.append("Padrão textual compatível com ameaça explícita identificado.")
    if detector_failures:
        reasons.append(f"{detector_failures} idioma(s) não puderam ser analisados; a cobertura não é completa.")

    # Explicit directed abuse/threats are quarantined. Lexicon-only hits are
    # deliberately reviewable because quoted or reclaimed language can be benign.
    blocked = bool(explicit_matches or threat_detected)
    status = "blocked" if blocked else "review" if profanity_detected else "clear"
    if blocked:
        reasons.append("Conteúdo retido em quarentena; não foi encaminhado à caixa de entrada normal.")
    return {
        "status": status,
        "scores": {
            "overall": round(overall_score, 3),
            "profanity": round(profanity_score, 3),
            "threat": round(threat_score, 3),
            "profanity_matches": profanity_count + explicit_matches,
            "explicit_rule_matches": explicit_matches,
            "languages_checked": languages_checked,
            "languages_with_matches": sorted(matched_languages),
            "detector_failures": detector_failures,
        },
        "categories": categories,
        "reasons": reasons,
    }
