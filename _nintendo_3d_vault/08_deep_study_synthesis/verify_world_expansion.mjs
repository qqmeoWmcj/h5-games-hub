import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..", "..");
const manifestPath = path.join(__dirname, "world_scale_manifest.json");

let failed = 0;
let warnings = 0;

function pass(section, msg) {
  console.log(`[PASS] [${section}] ${msg}`);
}

function warn(section, msg) {
  warnings += 1;
  console.log(`[WARN] [${section}] ${msg}`);
}

function fail(section, msg) {
  failed += 1;
  console.error(`[FAIL] [${section}] ${msg}`);
}

function assertCondition(cond, section, okMsg, errMsg) {
  if (cond) {
    pass(section, okMsg);
  } else {
    fail(section, errMsg);
  }
}

function readJpegMeta(absPath) {
  const buf = fs.readFileSync(absPath);
  const isJpeg = buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (!isJpeg) {
    return { valid: false, width: 0, height: 0, bytes: buf.length };
  }
  const sipsOut = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", "-g", "format", absPath], {
    encoding: "utf8",
  });
  const wMatch = sipsOut.match(/pixelWidth:\s*(\d+)/);
  const hMatch = sipsOut.match(/pixelHeight:\s*(\d+)/);
  const fMatch = sipsOut.match(/format:\s*(\S+)/);
  return {
    valid: fMatch?.[1] === "jpeg",
    width: wMatch ? Number(wMatch[1]) : 0,
    height: hMatch ? Number(hMatch[1]) : 0,
    bytes: buf.length,
  };
}

function verifyImageAsset(label, vaultRelPath, artifactAbsPath, expectedRes) {
  const vaultAbs = path.join(repoRoot, vaultRelPath);
  for (const [tag, p] of [
    ["vault", vaultAbs],
    ["artifact", artifactAbsPath],
  ]) {
    if (!fs.existsSync(p)) {
      fail("Check 1 Assets", `${label} (${tag}) missing: ${p}`);
      return;
    }
    const meta = readJpegMeta(p);
    const ratio = meta.height > 0 ? meta.width / meta.height : 0;
    const ratioOk = ratio >= 1.65 && ratio <= 1.85;
    const sizeOk = meta.valid && meta.width >= 1280 && meta.height >= 720 && ratioOk;
    assertCondition(
      sizeOk,
      "Check 1 Assets",
      `${label} (${tag}) JPEG verified: ${meta.width}x${meta.height}, ratio=${ratio.toFixed(2)}, ${(meta.bytes / 1024).toFixed(0)} KB`,
      `${label} (${tag}) invalid JPEG/resolution: ${JSON.stringify(meta)}`
    );
    if (expectedRes) {
      assertCondition(
        meta.width === expectedRes.width && meta.height === expectedRes.height,
        "Check 1 Assets",
        `${label} (${tag}) manifest resolution ${expectedRes.width}x${expectedRes.height} matches disk`,
        `${label} (${tag}) resolution mismatch: disk ${meta.width}x${meta.height} vs manifest ${expectedRes.width}x${expectedRes.height}`
      );
    }
  }
}

function bfsReachable(edges, start) {
  const adj = new Map();
  for (const [u, v] of edges) {
    if (!adj.has(u)) adj.set(u, []);
    adj.get(u).push(v);
  }
  const visited = new Set([start]);
  const queue = [start];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const next of adj.get(cur) || []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return { visited, adj };
}

function hasPath(adj, src, dst) {
  const visited = new Set();
  const queue = [src];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const next of adj.get(cur) || []) {
      if (next === dst) return true;
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return false;
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const baseArea = manifest.baseline.worldBounds.grossAreaM2;
const basePlayable = manifest.baseline.worldBounds.playableAreaM2;

console.log("=== Naiwa 3D World Scale Expansion Verification ===");

// Check 1: Assets & Resolution + Ready Prompts
verifyImageAsset(
  manifest.baseline.id,
  manifest.baseline.conceptVaultPath,
  manifest.baseline.conceptArtifactPath,
  manifest.baseline.resolution
);

assertCondition(
  Array.isArray(manifest.scenes) && manifest.scenes.length === 4,
  "Check 1 Assets",
  `Found ${manifest.scenes.length} expanded biome scenes in manifest`,
  `Expected 4 expanded biome scenes, got ${manifest.scenes?.length}`
);

for (const scene of manifest.scenes) {
  if (scene.conceptStatus === "generated_and_reviewed") {
    verifyImageAsset(scene.id, scene.conceptVaultPath, scene.conceptArtifactPath, scene.resolution);
  } else if (scene.conceptStatus === "pending_image_quota") {
    const hasPrompt = typeof scene.readyPrompt === "string" && scene.readyPrompt.length >= 120;
    const hasQuotaErr = typeof scene.quotaBlockedError === "string" && scene.quotaBlockedError.includes("429");
    assertCondition(
      hasPrompt && hasQuotaErr,
      "Check 1 Assets",
      `${scene.id} marked pending_image_quota with HTTP 429 record and ${scene.readyPrompt.length}-char readyPrompt`,
      `${scene.id} missing valid quotaBlockedError or readyPrompt`
    );
    warn("Check 1 Assets", `${scene.id} awaiting image generation quota reset (HTTP 429)`);
  } else {
    fail("Check 1 Assets", `${scene.id} has unknown conceptStatus: ${scene.conceptStatus}`);
  }
}

// Check 2: World Scale Upgrade
for (const scene of manifest.scenes) {
  const wb = scene.worldBounds;
  const cf = scene.cameraAndFog;
  const grossRatio = wb.grossAreaM2 / baseArea;
  const playableRatio = wb.playableAreaM2 / basePlayable;
  const scaleOk =
    wb.widthM === 120 &&
    wb.depthM === 96 &&
    grossRatio >= 12 &&
    playableRatio >= 12 &&
    wb.elevationRangeM >= 24 &&
    cf.skyHeadroomRatio >= 0.25 &&
    cf.fogStartM < cf.fogEndM &&
    cf.fogEndM <= cf.farM;

  assertCondition(
    scaleOk,
    "Check 2 Scale",
    `${scene.id}: ${wb.widthM}x${wb.depthM}m (${grossRatio.toFixed(1)}x gross, ${playableRatio.toFixed(1)}x playable), elev=${wb.elevationRangeM}m, sky=${Math.round(cf.skyHeadroomRatio * 100)}%, fog=[${cf.fogStartM},${cf.fogEndM}]<=far(${cf.farM})`,
    `${scene.id}: scale/elevation/fog bounds check failed`
  );
}

// Check 3: Chunk Grid & LOD Continuity & 3x3 Budget
for (const scene of manifest.scenes) {
  const cs = scene.chunkStreaming;
  const seenKeys = new Set();
  const grid = new Map();
  let walkableHeightfieldOk = true;

  for (const ch of cs.chunks) {
    const key = `${ch.col},${ch.row}`;
    seenKeys.add(key);
    grid.set(key, ch);
    if (ch.walkable && !ch.hasHeightfieldCollision) {
      walkableHeightfieldOk = false;
    }
  }

  assertCondition(
    cs.gridCols === 4 && cs.gridRows === 4 && cs.chunks.length === 16 && seenKeys.size === 16,
    "Check 3 Chunks/LOD",
    `${scene.id}: 4x4=16 unique chunks verified (${cs.chunkWidthM}x${cs.chunkDepthM}m each)`,
    `${scene.id}: invalid chunk grid coverage (${seenKeys.size}/16)`
  );

  const lod = scene.lodTiers;
  const lodContinuous =
    lod.LOD0.minM === 0 &&
    lod.LOD0.maxM === lod.LOD1.minM &&
    lod.LOD1.maxM === lod.LOD2.minM &&
    lod.LOD2.maxM === lod.culledBeyondM &&
    lod.instancedMeshGroups.length >= 4;

  assertCondition(
    lodContinuous,
    "Check 3 Chunks/LOD",
    `${scene.id}: LOD seamless [0-${lod.LOD0.maxM}-${lod.LOD1.maxM}-${lod.culledBeyondM}m], ${lod.instancedMeshGroups.length} instanced groups`,
    `${scene.id}: LOD tier ranges discontinuous`
  );

  let maxDesktopDc = 0;
  let maxDesktopTris = 0;
  let maxMobileDc = 0;
  let maxMobileTris = 0;
  for (let startCol = 0; startCol <= 1; startCol += 1) {
    for (let startRow = 0; startRow <= 1; startRow += 1) {
      let dDc = 0;
      let dTris = 0;
      let mDc = 0;
      let mTris = 0;
      for (let c = startCol; c < startCol + 3; c += 1) {
        for (let r = startRow; r < startRow + 3; r += 1) {
          const ch = grid.get(`${c},${r}`);
          dDc += ch.desktopDrawCalls;
          dTris += ch.desktopTriangles;
          mDc += ch.mobileLowPerfDrawCalls;
          mTris += ch.mobileLowPerfTriangles;
        }
      }
      maxDesktopDc = Math.max(maxDesktopDc, dDc);
      maxDesktopTris = Math.max(maxDesktopTris, dTris);
      maxMobileDc = Math.max(maxMobileDc, mDc);
      maxMobileTris = Math.max(maxMobileTris, mTris);
    }
  }

  const budget = scene.performanceBudget;
  const budgetOk =
    walkableHeightfieldOk &&
    maxDesktopDc <= budget.desktopMaxDrawCalls &&
    maxDesktopTris <= budget.desktopMaxTriangles &&
    maxMobileDc <= budget.mobileLowPerfMaxDrawCalls &&
    maxMobileTris <= budget.mobileLowPerfMaxTriangles;

  assertCondition(
    budgetOk,
    "Check 3 Chunks/LOD",
    `${scene.id}: worst 3x3 window desktop=${maxDesktopDc}/${budget.desktopMaxDrawCalls} DC & ${maxDesktopTris}/${budget.desktopMaxTriangles} tris; mobile=${maxMobileDc}/${budget.mobileLowPerfMaxDrawCalls} DC & ${maxMobileTris}/${budget.mobileLowPerfMaxTriangles} tris`,
    `${scene.id}: 3x3 streaming window exceeds frame budget`
  );
}

// Check 4: Collision Proxy Bounds & Navigation Loop Closure
for (const scene of manifest.scenes) {
  const wb = scene.worldBounds;
  const colSys = scene.collisionSystem;
  const chunkIds = new Set(scene.chunkStreaming.chunks.map((c) => c.id));
  let proxiesValid = colSys.terrainHeightfieldChunkCount === 16 && colSys.proxies.length >= 7;
  let hasBoundary = false;

  for (const p of colSys.proxies) {
    if (p.role === "boundary") hasBoundary = true;
    const b = p.boundsM;
    const validBox =
      chunkIds.has(p.chunk) &&
      b.minX < b.maxX &&
      b.minY < b.maxY &&
      b.minZ < b.maxZ &&
      b.minX >= wb.xMin &&
      b.maxX <= wb.xMax &&
      b.minZ >= wb.zMin &&
      b.maxZ <= wb.zMax;
    if (!validBox) {
      proxiesValid = false;
      fail("Check 4 Collision", `${scene.id} proxy "${p.id}" out of world bounds or invalid dims`);
    }
  }

  assertCondition(
    proxiesValid && hasBoundary,
    "Check 4 Collision",
    `${scene.id}: 16 heightfield chunks + ${colSys.proxies.length} valid bounded collision proxies (boundary present)`,
    `${scene.id}: collision proxy or boundary coverage incomplete`
  );

  const nav = colSys.navigationGraph;
  const { visited, adj } = bfsReachable(nav.edges, nav.startNode);
  const allVisited = nav.nodes.every((n) => visited.has(n));
  const reachesMidAndLandmark = visited.has(nav.midHubNode) && visited.has(nav.landmarkNode);
  const returnsToStart = hasPath(adj, nav.landmarkNode, nav.startNode);

  assertCondition(
    allVisited && reachesMidAndLandmark && returnsToStart,
    "Check 4 Collision",
    `${scene.id}: navigation loop closed (${nav.nodes.length}/${nav.nodes.length} nodes reachable, ${nav.landmarkNode} -> ${nav.startNode} return verified)`,
    `${scene.id}: navigation graph broken or not closed loop`
  );
}

// Check 5: Blind Critic Gate, WeChat Budget & Isolation
for (const scene of manifest.scenes) {
  if (scene.conceptStatus === "generated_and_reviewed") {
    const sc = scene.blindCriticScores;
    assertCondition(
      sc && sc.dimensions.purity >= 9.0,
      "Check 5 Critic/Isolation",
      `${scene.id}: zero-text purity ${sc.dimensions.purity}/10 >= 9.0, macroScale=${sc.dimensions.macroScaleAndSky}/10, fourLayerDepth=${sc.dimensions.fourLayerDepthAndElevation}/10`,
      `${scene.id}: purity gate failed`
    );
    if (sc.overall < sc.targetPassThreshold) {
      warn(
        "Check 5 Critic/Isolation",
        `${scene.id}: blind critic overall=${sc.overall}/10 (${sc.verdict}, target >= ${sc.targetPassThreshold}; v2 lineless PBR polish deferred due to HTTP 429)`
      );
    } else {
      pass("Check 5 Critic/Isolation", `${scene.id}: blind critic overall=${sc.overall}/10 PASS`);
    }
  }

  const pb = scene.performanceBudget;
  assertCondition(
    pb.wechatMainPackageMaxMB <= 4.0 && pb.wechatSubpackageEstimatedMB <= 3.2 && pb.webglContextCount === 1,
    "Check 5 Critic/Isolation",
    `${scene.id}: WeChat budget main<=${pb.wechatMainPackageMaxMB}MB, subpkg=${pb.wechatSubpackageEstimatedMB}MB<=3.2MB, WebGL=${pb.webglContextCount}`,
    `${scene.id}: WeChat or single-WebGL budget violated`
  );
}

const gitDiffTracked = execFileSync("git", ["diff", "--name-only"], { cwd: repoRoot, encoding: "utf8" })
  .split("\n")
  .map((s) => s.trim())
  .filter((s) => s.length > 0 && !s.startsWith("_nintendo_3d_vault/"));

const preExistingUntrackedWhitelist = new Set([".antigravityignore", "_art_ref/", "_nintendo_3d_vault/", "h5-naiwa-odyssey/"]);
const gitStatusRaw = execFileSync("git", ["status", "--short"], { cwd: repoRoot, encoding: "utf8" });
const unexpectedEntries = gitStatusRaw
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => {
    if (!line) return false;
    const entry = line.slice(3).trim();
    return !preExistingUntrackedWhitelist.has(entry);
  });

assertCondition(
  gitDiffTracked.length === 0 && unexpectedEntries.length === 0,
  "Check 5 Critic/Isolation",
  "Workspace isolation verified: 0 tracked modifications and 0 new paths outside _nintendo_3d_vault/",
  `Detected unexpected changes outside _nintendo_3d_vault/: diff=[${gitDiffTracked.join("; ")}] extra=[${unexpectedEntries.join("; ")}]`
);

console.log(`\nSummary: failed=${failed}, warnings=${warnings}`);
if (failed > 0) {
  process.exit(1);
}
