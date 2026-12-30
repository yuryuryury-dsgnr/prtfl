#!/bin/zsh
#
# Regenerate the two CV PDFs from cv/index.html: Lead and Senior.
#
# The CV page is the source of truth; this is the only thing that turns it into
# the PDFs the site hands out. Run it in the same commit as any edit to the CV
# page, otherwise the downloads drift away from the page.
#
#   ./tools/build-cv-pdf.sh             → replaces the published PDFs
#   ./tools/build-cv-pdf.sh /tmp/check  → writes into that folder, publishes nothing
#
# Serves the repo on a scratch port, prints each CV through Chrome, checks the
# result is a single A4 page, and only when both pass replaces the published
# files. A CV that has outgrown one page fails here instead of shipping as two.
#
# CV_Yurii_Designer.pdf is the address already out in sent applications: it is a
# copy of the Senior CV and must stay.

set -e

REPO="${0:A:h:h}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
# any free port: a fixed one stays busy for a while after the previous run
PORT=$(python3 -c 'import socket; s = socket.socket(); s.bind(("", 0)); print(s.getsockname()[1])')
OUT="${1:-$REPO/assets}"
TMP="$(mktemp -d "${TMPDIR:-/tmp}/cv-build.XXXXXX")"

typeset -A FILES
FILES=(lead   CV_Yurii_Lead_Product_Designer.pdf
       senior CV_Yurii_Senior_Product_Designer.pdf)

[[ -x "$CHROME" ]] || { print -u2 "Chrome not found at $CHROME"; exit 1; }

python3 "$REPO/server.py" "$PORT" >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null || true; rm -rf "$TMP"' EXIT

# wait for the port instead of sleeping a guessed amount
for i in {1..40}; do
  curl -sf -o /dev/null "http://localhost:$PORT/cv/" && break
  sleep 0.25
done
kill -0 $SERVER 2>/dev/null || { print -u2 "The local server did not start"; exit 1; }

# both at once, each with a Chrome profile of its own so they never share one
PRINTS=()
for cv in lead senior; do
  "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
            --user-data-dir="$TMP/profile-$cv" --no-first-run \
            --virtual-time-budget=6000 --print-to-pdf="$TMP/${FILES[$cv]}" \
            "http://localhost:$PORT/cv/?cv=$cv" >"$TMP/$cv.log" 2>&1 &
  PRINTS+=($!)
done
wait $PRINTS || true

for cv in lead senior; do
  pdf="$TMP/${FILES[$cv]}"
  [[ -s "$pdf" ]] || { print -u2 "Chrome produced no PDF for $cv:"; cat "$TMP/$cv.log" >&2; exit 1; }

  # Chrome writes its page objects uncompressed, so no PDF library is needed
  python3 - "$pdf" "$cv" <<'PY'
import re, sys
raw = open(sys.argv[1], "rb").read()
pages = len(re.findall(rb"/Type\s*/Page\b(?!s)", raw))
box = re.search(rb"/MediaBox\s*\[\s*[\d.]+\s+[\d.]+\s+([\d.]+)\s+([\d.]+)", raw)
if not pages or not box:
    sys.exit("  FAILED: could not read the page count or size of the %s CV." % sys.argv[2])
w, h = (float(x) * 25.4 / 72 for x in box.groups())
print("  %-6s  pages: %d   size: %.1f x %.1f mm" % (sys.argv[2], pages, w, h))
if pages != 1:
    sys.exit("  FAILED: the %s CV no longer fits one page — shorten it, or loosen "
             "the sheet in cv/index.html, then run this again." % sys.argv[2])
if abs(w - 210) > 1 or abs(h - 297) > 1:
    sys.exit("  FAILED: page is not A4.")
PY
done

mkdir -p "$OUT"
for cv in lead senior; do
  mv "$TMP/${FILES[$cv]}" "$OUT/${FILES[$cv]}"
  print "  wrote $OUT/${FILES[$cv]} ($(du -h "$OUT/${FILES[$cv]}" | cut -f1))"
done
cp "$OUT/${FILES[senior]}" "$OUT/CV_Yurii_Designer.pdf"
print "  wrote $OUT/CV_Yurii_Designer.pdf (the old address, same as Senior)"
