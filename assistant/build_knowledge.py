#!/usr/bin/env python3
"""Build assistant/knowledge.md, the reference text the regulation chatbot answers from.

Usage: python3 assistant/build_knowledge.py <site-source-dir>

It joins, in this order:
  1. assistant/series-facts.md     confirmed series information
  2. assistant/bulletins/*.md      published bulletins, oldest first (README.md skipped)
  3. the regulations PDFs listed in assistant/sources.json, as plain text (needs pdftotext)

Run it whenever the regulations, a bulletin or the series information changes, then push the
site. The chatbot service re-reads knowledge.md from the live site every few minutes.
"""
import json
import pathlib
import re
import subprocess
import sys

root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
a = root / "assistant"
parts = ["# Super Swift Series reference material\n"]

parts.append("\n# Part 1: Series information\n")
parts.append((a / "series-facts.md").read_text().strip() + "\n")

parts.append("\n# Part 2: Bulletins\n")
bulletins = sorted(p for p in (a / "bulletins").glob("*.md") if p.name.lower() != "readme.md")
if bulletins:
    parts.append("Bulletins override the regulations they change. A later bulletin overrides an earlier one.\n")
    for p in bulletins:
        parts.append("\n" + p.read_text().strip() + "\n")
else:
    parts.append("No bulletins have been published yet.\n")

parts.append("\n# Part 3: Regulations (full text)\n")
for doc in json.loads((a / "sources.json").read_text())["regulations"]:
    text = subprocess.run(["pdftotext", "-layout", str(root / doc["pdf"]), "-"],
                          check=True, capture_output=True, text=True).stdout
    text = re.sub(r"^\s*.*· Page \d+ of \d+\s*$", "", text, flags=re.M)  # page footers
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    parts.append(f"\n## {doc['title']}\nApplies to: {doc['applies_to']}\n"
                 f"PDF: https://superswift.racing/{doc['pdf']}\n\n{text}\n")

out = a / "knowledge.md"
out.write_text("".join(parts))
print(f"wrote {out} ({len(out.read_text().split())} words, {len(bulletins)} bulletins)")
