"""Routing service — determines the appropriate emergency response."""

import logging

logger = logging.getLogger(__name__)


def determine_routing(emergency_types: list[str], priority_level: str, risk_flags: list[str]) -> dict:
    """
    Determine the appropriate emergency service to dispatch.
    Returns a dict with 'service_type' (Police, Fire, Medical, Multi-Agency) and 'reasoning'.
    """
    types_lower = [t.lower() for t in emergency_types]
    risks_lower = [r.lower() for r in risk_flags]
    
    service_type = "Police" # Default fallback
    reasoning = "Standard patrol dispatch initiated pending classification."
    
    # Keyword definitions
    fire_keywords = ["fire", "explosion", "gas", "hazmat", "leak", "smoke", "collapse", "alarm"]
    medical_keywords = ["medical", "overdose", "cardiac", "injury", "drowning", "unconscious", 
                        "breathing", "bleeding", "stroke", "seizure", "pain", "fall", "sick", "poison",
                        "ambulance", "paramedic", "ems"]
    police_keywords = ["violence", "robbery", "assault", "weapon", "shooting", "traffic", 
                       "domestic", "gun", "rifle", "shot", "fight", "intruder", "theft", "suspicious",
                       "hostage", "threat", "harassment", "arrest"]

    # Check matches (any keyword in any type string)
    is_fire = any(any(k in t for k in fire_keywords) for t in types_lower)
    is_medical = any(any(k in t for k in medical_keywords) for t in types_lower)
    is_police = any(any(k in t for k in police_keywords) for t in types_lower)
    is_traffic = "traffic" in str(types_lower) or "vehicle" in str(types_lower) or "crash" in str(types_lower)
    
    # Critical Risk Overrides
    critical_risks = any(r in risks_lower for r in ["mass_casualty", "active_shooter", "explosion_risk", "hostage_situation"])
    
    # Logic Decision Tree
    
    # Check for specific "Police Only" keywords to avoid false positives from general terms
    strict_police = any(any(k in t for k in ["gun", "weapon", "shooting", "hostage", "robbery", "assault", "arrest"]) for t in types_lower)

    # Multi-Agency Triggers:
    # 1. Fire + (Police OR Medical)
    # 2. Medical + Violence (Strict Police)
    # 3. Medical + Traffic (Crash with injuries)
    if (is_fire and (is_police or is_medical)) or \
       (is_medical and strict_police) or \
       (is_medical and is_traffic):
        service_type = "Multi-Agency"
        reasoning = "Complex incident requiring coordinated multi-unit response."
    
    elif is_fire:
        service_type = "Fire"
        reasoning = f"Detected fire/hazard keywords in classification."
        
    elif is_medical:
        service_type = "Medical"
        reasoning = f"Detected medical emergency keywords in classification."
        
    elif is_police:
        service_type = "Police"
        reasoning = f"Detected law enforcement keywords in classification."

    # Fallback to Risk Flags if types are unclear
    elif "weapon_detected" in str(risks_lower) or "violence" in str(risks_lower):
         service_type = "Police"
         reasoning = "Risk analysis indicates potential violence."
         
    elif priority_level == "Critical":
         # If critical but mainly medical/fire keywords were weak, double check
         if any(k in str(types_lower) for k in fire_keywords):
             service_type = "Fire"
             reasoning = "Critical priority with fire indicators."
         elif any(k in str(types_lower) for k in medical_keywords):
             service_type = "Medical"
             reasoning = "Critical priority with medical indicators."
         else:
             service_type = "Police"
             reasoning = "Critical priority unclassified incident defaults to highly urgent police response."

    return {
        "service_type": service_type,
        "reasoning": reasoning
    }
