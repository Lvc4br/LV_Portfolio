from app import moderation


class FakeDetector:
    def get_profane_words(self, text):
        return ["idiot"] if "idiot" in text else []


def test_lexicon_only_signal_is_sent_to_human_review(monkeypatch):
    monkeypatch.setattr(moderation, "_detector", lambda language: FakeDetector())
    result = moderation.moderate_message("You are an idiot")
    assert result["status"] == "review"
    assert result["categories"] == ["profanity"]
    assert result["scores"]["profanity"] == 0.55
    assert result["scores"]["languages_checked"] == len(moderation.SUPPORTED_LANGUAGES)


def test_explicit_portuguese_insult_is_blocked_and_quarantined(monkeypatch):
    monkeypatch.setattr(moderation, "_detector", lambda language: FakeDetector())
    result = moderation.moderate_message("Você é um FILHO DA PUTA")
    assert result["status"] == "blocked"
    assert "profanity" in result["categories"]
    assert result["scores"]["explicit_rule_matches"] == 1


def test_obfuscated_explicit_insult_is_detected(monkeypatch):
    monkeypatch.setattr(moderation, "_detector", lambda language: FakeDetector())
    result = moderation.moderate_message("filho.da.puta")
    assert result["status"] == "blocked"


def test_explicit_threat_is_blocked(monkeypatch):
    monkeypatch.setattr(moderation, "_detector", lambda language: FakeDetector())
    result = moderation.moderate_message("I will kill you")
    assert result["status"] == "blocked"
    assert "threat" in result["categories"]
    assert result["scores"]["threat"] == 0.98


def test_harassment_discrimination_and_self_harm_are_blocked(monkeypatch):
    monkeypatch.setattr(moderation, "_detector", lambda language: FakeDetector())
    cases = [
        ("vou te perseguir", "harassment"),
        ("go back to your country", "discrimination"),
        ("go kill yourself", "self_harm_encouragement"),
    ]
    for message, category in cases:
        result = moderation.moderate_message(message)
        assert result["status"] == "blocked"
        assert category in result["categories"]
        assert result["scores"]["overall"] >= 0.95


def test_clean_message_has_no_detected_signals(monkeypatch):
    monkeypatch.setattr(moderation, "_detector", lambda language: FakeDetector())
    result = moderation.moderate_message("Thank you for your portfolio")
    assert result["status"] == "clear"
    assert result["categories"] == []
    assert result["scores"]["overall"] == 0.0


def test_unavailable_moderation_preserves_manual_review_fallback():
    result = moderation.moderation_unavailable()
    assert result["status"] == "not_analyzed"
    assert result["scores"] == {}
    assert result["reasons"]
