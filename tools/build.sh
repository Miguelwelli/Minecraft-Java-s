#!/usr/bin/env bash
# Empacota BP + RP em um .mcaddon pronto para importar.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="dist"
NAME="SP-Survival-Plus"
rm -rf /tmp/spbuild
mkdir -p /tmp/spbuild "$OUT"
cp -R pack/BP /tmp/spbuild/SP_Survival_Plus_BP
cp -R pack/RP /tmp/spbuild/SP_Survival_Plus_RP
(cd /tmp/spbuild && zip -qr "$OLDPWD/$OUT/$NAME.mcaddon" SP_Survival_Plus_BP SP_Survival_Plus_RP)
echo "Gerado: $OUT/$NAME.mcaddon"
unzip -l "$OUT/$NAME.mcaddon" | head -20
