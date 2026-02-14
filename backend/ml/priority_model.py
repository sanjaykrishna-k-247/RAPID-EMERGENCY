"""Rule-based + keyword priority scoring engine."""

import re
from config import CRITICAL_KEYWORDS, HIGH_KEYWORDS, VULNERABILITY_KEYWORDS


def compute_priority(text: str, emergency_types: list[str], emotion: dict) -> tuple[str, float, list[str]]:
    """
    Compute priority level and score for an emergency call.

    Returns:
        (priority_level, priority_score 0-100, risk_flags)
    """
    text_lower = text.lower()
    score = 0.0
    risk_flags = []

    # ── Critical keyword check ───────────────────────────────────────────────
    critical_hits = [kw for kw in CRITICAL_KEYWORDS if kw in text_lower]
    if critical_hits:
        score += min(len(critical_hits) * 15, 50)
        for kw in critical_hits:
            risk_flags.append(f"Critical keyword: {kw}")

    # ── High keyword check ───────────────────────────────────────────────────
    high_hits = [kw for kw in HIGH_KEYWORDS if kw in text_lower]
    if high_hits:
        score += min(len(high_hits) * 8, 30)

    # ── Emergency type severity ──────────────────────────────────────────────
    type_scores = {"Medical": 15, "Fire": 15, "Police": 12, "Rescue": 12, "Traffic": 10, "Other": 3}
    for et in emergency_types:
        score += type_scores.get(et, 3)

    # Multi-emergency escalation
    if len(emergency_types) > 1:
        score += 10
        risk_flags.append("Multiple emergency types")

    # ── Emotion intensity ────────────────────────────────────────────────────
    fear_score = emotion.get("fear", 0.0)
    anger_score = emotion.get("anger", 0.0)
    if fear_score > 0.5:
        score += 10
        risk_flags.append("High distress/panic detected")
    if anger_score > 0.5:
        score += 5
        risk_flags.append("Aggression detected")

    # ── Vulnerability indicators ─────────────────────────────────────────────
    vuln_hits = [kw for kw in VULNERABILITY_KEYWORDS if kw in text_lower]
    if vuln_hits:
        score += min(len(vuln_hits) * 5, 15)
        for kw in vuln_hits:
            risk_flags.append(f"Vulnerable individual: {kw}")

    # ── Victim count detection ───────────────────────────────────────────────
    victim_match = re.search(r'(\d+)\s*(people|persons|victims|injured|casualties)', text_lower)
    if victim_match:
        count = int(victim_match.group(1))
        if count > 1:
            score += min(count * 5, 20)
            risk_flags.append(f"Multiple victims: {count}")

    # ── Weapon indicators ────────────────────────────────────────────────────
    weapon_words = ["gun", "knife", "weapon", "armed", "firearm", "rifle", "pistol"]
    weapon_hits = [w for w in weapon_words if w in text_lower]
    if weapon_hits:
        score += 15
        risk_flags.append(f"Weapon mentioned: {', '.join(weapon_hits)}")

    # ── Time urgency indicators ──────────────────────────────────────────────
    urgency_words = ["right now", "immediately", "hurry", "quickly", "fast", "dying", "going to die"]
    urgency_hits = [w for w in urgency_words if w in text_lower]
    if urgency_hits:
        score += 10
        risk_flags.append("Time-critical language detected")

    # ── Compute final priority ───────────────────────────────────────────────
    score = min(score, 100.0)

    if score >= 70:
        level = "Critical"
    elif score >= 45:
        level = "High"
    elif score >= 25:
        level = "Medium"
    else:
        level = "Low"

    # Authority level logic
    if level == "Critical" or any(w in text_lower for w in ["gun", "knife", "weapon", "shoot", "kill"]):
        authority_level = "COMMANDER APPROVAL REQUIRED"
    elif level == "High" or "Multiple victims" in risk_flags:
        authority_level = "SUPERVISOR NOTIFIED"
    else:
        authority_level = "STANDARD DISPATCH"

    # Protocol status logic
    protocol_status = "ACTIVE" if score >= 45 else "STANDBY"

    return {
        "priority_level": level,
        "priority_score": round(score, 1),
        "risk_flags": risk_flags,
        "authority_level": authority_level,
        "protocol_status": protocol_status
    }
