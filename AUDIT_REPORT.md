# KiAi Repository Audit Report

**Date:** 2026-12-12
**Auditor:** OpenCode (Senior CV/ML Engineer)

---

## 1. EXISTING IMPLEMENTATION SUMMARY

### Architecture: Desktop (Go + Web)
- **Go server** (`main.go`): Embedded file server, CSP, serves MediaPipe vendor assets offline
- **Web app** (`app/`): MediaPipe Pose + custom comparison engine
- **Communication**: HTTP on localhost:18743, WebGL/WASM for pose inference

### Core Components (WORKING)

| Component | File | Status | Key Features |
|-----------|------|--------|--------------|
| **Angle Engine** | `engine.js` | ✅ Complete | 8 joints, 3D angle calc, tolerance comparison, calibration (median 12), stability (750ms), backup validation |
| **Dynamic Motion** | `motion.js` | ✅ Complete | Recorder, Cycle detection, DTW-like normalize(32 frames), reference validation |
| **Motion UI** | `motion-ui.js` | ✅ Complete | Recording UI, cycle counting, match scoring, history |
| **Main App** | `app.js` | ✅ Complete | Camera/video, static/motion modes, 6 techniques, voice feedback, export/import |
| **Go Server** | `main.go` | ✅ Complete | Embedded assets, CSP, vendor serving, installer |
| **Tests** | `tests/` | ✅ Passing | 64 Node tests, Go tests, 20 Playwright DOM tests |

### MediaPipe Integration
- **Version**: `@mediapipe/pose@0.5.1675469404`
- **Model**: `pose_landmark_full.tflite` (modelComplexity=1)
- **WASM**: Normal + SIMD binaries embedded
- **Offline**: Fully working via `/vendor/` embedded in Go binary

---

## 2. WHAT WORKS (Reusable)

✅ **MediaPipe Pose loading** - Offline, embedded, WASM with correct MIME
✅ **33 landmark extraction** - World + screen coordinates, visibility scores
✅ **8-joint angle measurement** - Elbows, shoulders, hips, knees from world landmarks
✅ **Static pose comparison** - Tolerance-based scoring (0-100), issue detection
✅ **Calibration system** - 12-sample median, movement rejection, occlusion reset
✅ **Dynamic movement** - Recorder → Reference (32-frame normalized) → Cycle detection → DTW-like compare
✅ **Persistence** - localStorage with schema validation, export/import JSON
✅ **CSP/Security** - No external CDN, strict CSP, host validation
✅ **Tests** - Comprehensive unit + DOM integration tests

---

## 3. WHAT'S INCOMPLETE FOR MVP

| Gap | Current | Required for MVP |
|-----|---------|------------------|
| **Boxing techniques** | Generic (guardia, jab, cross, patada, bloqueo, postura) | Orthodox guard, Southpaw guard, Basic stance, Jab, Cross |
| **Reference database** | Live calibration only | Pre-validated instructor references with metadata |
| **Instructor validation** | None | Approval workflow, quality status, source metadata |
| **Body normalization** | Raw world coordinates | Torso-centered, scale-invariant, orientation-aware |
| **Stance handling** | None | Orthodox/Southpaw mirroring, lead/rear joint mapping |
| **Camera view** | Single unspecified | Front/side view support, view-specific joints |
| **Feedback engine** | Raw angle diffs only | Natural language corrections ("lead hand too low") |
| **Confidence weighting** | Binary visibility (≥0.65) | Weighted by visibility, landmark confidence |
| **Visual comparison** | Current skeleton only | Side-by-side reference skeleton overlay |
| **Validation status** | None | Reference quality grades, instructor approval flags |

---

## 4. EXTERNAL DATASETS EVALUATION

| Dataset | License | Boxing Data | Usability for MVP |
|---------|---------|-------------|-------------------|
| **MA-Pose** | Unknown (paper) | 13 disciplines, 33 landmarks | ❌ No public download found, license unclear |
| **MediaPipe Pose** | Apache-2.0 | 33 landmarks, world coords | ✅ Already integrated, use as backbone |
| **CDEHP** | Unknown | Boxing/kicking sequences | ❌ No public download, license unclear |
| **MMA Fighter** | CC BY-NC-SA 4.0 | Annotated fighter keypoints | ❌ **Non-commercial only** - cannot use in hackathon project |

**Decision**: Do NOT depend on external datasets. Generate instructor-validated references locally.

---

## 5. MVP IMPLEMENTATION PLAN

### PHASE A: Foundation (Week 1)
- [ ] Boxing-specific joint definitions (lead/rear mapping)
- [ ] Body normalization utilities (torso-centered, scale-invariant)
- [ ] Stance detection (orthodox/southpaw) and mirroring
- [ ] Camera view awareness (front/side joint subsets)

### PHASE B: Reference Database (Week 1-2)
- [ ] JSON reference schema with full metadata
- [ ] Recording utility with instructor approval workflow
- [ ] Sample reference data for 5 techniques
- [ ] Reference quality grades (draft/validated/gold)

### PHASE C: Enhanced Comparison (Week 2)
- [ ] Weighted comparison (visibility, confidence)
- [ ] Relative joint distances (not just angles)
- [ ] Body orientation normalization
- [ ] DTW for dynamic sequences (reuse motion.js normalize)

### PHASE D: Boxing MVP (Week 2-3)
- [ ] Static: Orthodox guard, Southpaw guard, Basic stance
- [ ] Dynamic: Jab, Cross with cycle detection
- [ ] Stance-aware joint mapping (lead/rear elbow, shoulder, hip)
- [ ] Front/side view joint subsets

### PHASE E: Feedback & Polish (Week 3)
- [ ] Natural language feedback engine
- [ ] Visual reference skeleton overlay
- [ ] Confidence/visibility indicators
- [ ] Tests + sample data + documentation

---

## 6. FILES TO MODIFY/CREATE

### New Files
```
desktop/app/
├── reference-db.js          # Reference database schema + CRUD
├── normalization.js         # Body normalization utilities
├── feedback.js              # Natural language feedback engine
├── boxing-techniques.js     # Boxing-specific joint configs
└── reference-samples.json   # Sample instructor-validated references
```

### Modified Files
```
desktop/app/
├── engine.js                # Add: normalization, stance mirroring, weighted compare
├── motion.js                # Add: boxing dynamic techniques, stance-aware cycles
├── app.js                   # Integrate: reference DB, feedback, stance selector
├── index.html               # Add: stance selector, view selector, feedback UI
├── style.css                # Add: feedback panel, reference overlay styles
└── main.go                  # Version bump, any new static assets
```

### Tests
```
desktop/tests/
├── normalization.test.js
├── feedback.test.js
├── boxing-techniques.test.js
└── reference-db.test.js
```

---

## 7. TECHNICAL SPECIFICATIONS

### Reference JSON Schema
```json
{
  "id": "ref_guardia_orthodox_001",
  "martial_art": "boxing",
  "technique": "guard",
  "category": "static",
  "stance": "orthodox",
  "camera_view": "front",
  "landmarks": { "world": [...], "screen": [...] },
  "angles": { "lead_elbow": 95, "rear_elbow": 110, ... },
  "distances": { "hand_to_chin": 0.15, "elbow_to_ribs": 0.08, ... },
  "tolerances": { "lead_elbow": 12, "rear_elbow": 15, ... },
  "quality": "validated",
  "instructor": "Coach Rodriguez",
  "date": "2026-12-10",
  "notes": "Standard olympic guard position"
}
```

### Boxing Joint Mapping (Stance-Aware)
| Joint | Orthodox | Southpaw |
|-------|----------|----------|
| Lead elbow | Right (14,16) | Left (13,15) |
| Rear elbow | Left (13,15) | Right (14,16) |
| Lead shoulder | Right (12,14) | Left (11,13) |
| Rear shoulder | Left (11,13) | Right (12,14) |
| Lead hip | Right (24,26) | Left (23,25) |
| Rear hip | Left (23,25) | Right (24,26) |

### Feedback Rules (Examples)
- `lead_elbow > ref + tolerance` → "Tu mano adelantada está muy baja"
- `rear_elbow < ref - tolerance` → "Tu codo trasero muy separado del torso"
- `stance_width < threshold` → "Tu base está muy estrecha"
- `shoulder_rotation > threshold` → "Rotación de hombros excesiva"

---

## 8. SUCCESS CRITERIA

- [ ] 5 boxing techniques recognized (3 static + 2 dynamic)
- [ ] Instructor can record/validate references via camera
- [ ] Stance selection (orthodox/southpaw) works correctly
- [ ] Natural language feedback for top 3 deviations
- [ ] Visual reference skeleton overlay
- [ ] All tests pass (existing + new)
- [ ] Offline operation maintained
- [ ] < 100ms comparison latency
- [ ] Works with standard 720p webcam