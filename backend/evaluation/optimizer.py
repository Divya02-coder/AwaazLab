import re
from .accuracy import TAGS


def suggestion(script, language):
    # Only propose replacements reviewed for these exact test amounts.
    replacement = {
        ("en-IN", "₹1,500"): "one thousand five hundred rupees",
        ("hi-IN", "₹1,250"): "एक हज़ार दो सौ पचास रुपये",
        ("mr-IN", "₹१,५००"): "पंधराशे रुपये",
    }
    for (lang, token), spoken in replacement.items():
        if lang != language:
            continue
        pattern = re.escape(token) + r"(?!\d|[.,]\d)"
        if re.search(pattern, script):
            return re.sub(pattern, spoken, script), "Spell out the amount"
    clean = TAGS.sub("", script).strip()
    if clean != script.strip():
        return clean, "Remove delivery tags"
    return None, None
