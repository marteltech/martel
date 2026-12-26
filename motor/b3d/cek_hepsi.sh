#!/usr/bin/env bash
# Tüm planları 4 süreçte çeker; yarıda kalırsa yeniden çalıştırınca kaldığı yerden sürer.
# Kullanım: bash motor/b3d/cek_hepsi.sh <bolum> [en] [örnek]
set -euo pipefail
B="$1"; EN="${2:-1280}"; SPP="${3:-6}"; PY="${B3D_PYTHON:-/opt/b3d/bin/python}"; D="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$B/cikti"
PLANLAR="$("$PY" -c "import re,ast,sys; print(*[p[0] for p in ast.literal_eval(re.search(r'PLANLAR = (\[.*?\)\])', open(sys.argv[1]).read(), re.S).group(1))])" "$B/film.py")"
for i in 0 1; do for p in $PLANLAR; do echo "$p $i/2"; done; done |
  xargs -P 4 -L 1 bash -c '"$0" "$1/cek.py" "$2" kare "$5" --parca "$6" --en "$3" --ornek "$4" --cekirdek 1 2>&1 | grep -E "PLAN|Error|line" || true' "$PY" "$D" "$B" "$EN" "$SPP"
