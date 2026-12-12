package main

// Explicit allowlist: no directory browsing, arbitrary paths or remote fallback.
var poseAssetTypes = map[string]string{
 "/pose/pose.js": "text/javascript; charset=utf-8",
 "/pose/pose_solution_packed_assets_loader.js": "text/javascript; charset=utf-8",
 "/pose/pose_solution_packed_assets.data": "application/octet-stream",
 "/pose/pose_solution_simd_wasm_bin.data": "application/octet-stream",
 "/pose/pose_solution_simd_wasm_bin.js": "text/javascript; charset=utf-8",
 "/pose/pose_solution_simd_wasm_bin.wasm": "application/wasm",
 "/pose/pose_solution_wasm_bin.js": "text/javascript; charset=utf-8",
 "/pose/pose_solution_wasm_bin.wasm": "application/wasm",
 "/pose/pose_landmark_lite.tflite": "application/octet-stream",
 "/pose/pose_landmark_full.tflite": "application/octet-stream",
 "/pose/pose_landmark_heavy.tflite": "application/octet-stream",
 "/pose/pose_web.binarypb": "application/octet-stream",
 "/pose/manifest.json": "application/json; charset=utf-8",
 "/pose/LICENSE.txt": "text/plain; charset=utf-8",
}
