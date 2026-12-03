#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

V86_REF=3d290f2fcdde31e41a70374fc87fc6ba19bc6849
V86_RAW="https://raw.githubusercontent.com/copy/v86/$V86_REF"
PYTHON=${PYTHON:-python3}
WORK=.build
OUT=../public/vm

rm -rf "$WORK" "$OUT"
mkdir -p "$WORK" "$OUT/rootfs"

for f in tools/fs2json.py tools/copy-to-sha256.py bios/seabios.bin bios/vgabios.bin; do
	curl -fsSL "$V86_RAW/$f" -o "$WORK/$(basename "$f")"
done
cp "$WORK/seabios.bin" "$WORK/vgabios.bin" "$OUT/"

docker buildx build --platform linux/386 --output "type=tar,dest=$WORK/rootfs.tar" .

$PYTHON "$WORK/fs2json.py" --zstd --out "$OUT/fs.json" "$WORK/rootfs.tar"
$PYTHON "$WORK/copy-to-sha256.py" --zstd "$WORK/rootfs.tar" "$OUT/rootfs"

node build-state.mjs "$OUT"

rm -rf "$WORK"
