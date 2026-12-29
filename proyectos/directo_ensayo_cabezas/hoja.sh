#!/bin/bash
# hoja.sh <carpeta> <salida.jpg> <columnas> <recorte ffmpeg|no> <nombres de foto sin .jpg...>
cd "$(dirname "$0")/../../salida/directo_ensayo_cabezas/fotos/$1" || exit 1; out=$2; c=$3; r=$4; shift 4; t=$(mktemp -d); n=0
for f in "$@"; do ln -s "$PWD/$f.jpg" "$t/$(printf %03d $n).jpg"; n=$((n+1)); done
[ "$r" = no ] && v="" || v="$r,"
ffmpeg -v error -y -framerate 1 -i "$t/%03d.jpg" -vf "${v}tile=${c}x$(((n+c-1)/c))" -frames:v 1 ../../$out && echo "$out ($n)"; rm -r "$t"
