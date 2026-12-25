from .entity_checker import numbers
import re
import unicodedata as ud

TAGS = re.compile(
    r"</?(?:happy|sad|angry|fear|confused|lust|whisper|shout)>|\[(?:LAUGH|CRY|SIGH|COUGH)\]"
)


def words(text):
    text = ud.normalize("NFC", text.casefold())
    return "".join(" " if ud.category(c).startswith("P") else c for c in text).split()


def compare(script, transcript):
    reference = TAGS.sub(" ", script)
    a, b = words(reference), words(transcript)
    if not a:
        raise ValueError("Missing words")
    # Minimum word edits. Preserve combining marks in Indian scripts.
    d = [list(range(len(b) + 1))]
    for i, x in enumerate(a, 1):
        row = [i]
        for j, y in enumerate(b, 1):
            row.append(min(row[-1] + 1, d[-1][j] + 1, d[-1][j - 1] + (x != y)))
        d.append(row)
    i, j = len(a), len(b)
    edits = []
    while i or j:
        if i and j and d[i][j] == d[i - 1][j - 1] + (a[i - 1] != b[j - 1]):
            i -= 1
            j -= 1
            if a[i] != b[j]:
                edits.append([a[i], b[j]])
        elif i and d[i][j] == d[i - 1][j] + 1:
            i -= 1
            edits.append([a[i], "∅"])
        else:
            j -= 1
            edits.append(["∅", b[j]])
    expected, heard = numbers(reference), numbers(transcript)
    return dict(
        wer=round(len(edits) / len(a), 4),
        edits=edits[::-1],
        expected=expected,
        heard=heard,
        check_numbers=expected != heard,
    )
