import re, unicodedata


def numbers(s):
    s = "".join(str(unicodedata.decimal(c)) if c.isdecimal() else c for c in s)
    return [v.replace(",", "") for v in re.findall(r"\d+(?:,\d+)*(?:\.\d+)?", s)]
