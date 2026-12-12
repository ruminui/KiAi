#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
TMP=$(mktemp -d);trap 'rm -rf "$TMP"' EXIT
npm pack @mediapipe/tasks-vision@0.10.21 --pack-destination "$TMP" >/dev/null
mkdir -p "$TMP/unpack" web/vendor
tar -xzf "$TMP"/*.tgz -C "$TMP/unpack"
cp "$TMP/unpack/package/vision_bundle.mjs" web/vendor/
cp -r "$TMP/unpack/package/wasm" web/vendor/
curl --fail --location --retry 2 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task' -o web/vendor/pose_landmarker_lite.task
(cd web/vendor && sha256sum vision_bundle.mjs pose_landmarker_lite.task wasm/* > SHA256SUMS)
