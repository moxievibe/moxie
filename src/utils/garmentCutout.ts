/**
 * Automatic Client-Side Garment Silhouette Cutout Engine (PNG Transparent Output)
 *
 * Strips studio white, concrete gray, colored backdrops, and wide scene rims
 * from any product image (existing or newly uploaded via Admin) directly in the
 * browser and outputs a tightly cropped transparent PNG data URL so garments
 * float organically over #F1F0F0 with zero rectangular boxes or frames.
 */

const cutoutCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string>>();

interface RGB {
  r: number;
  g: number;
  b: number;
}

function colorDist(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  // Perceptual weighted Euclidean RGB distance
  return Math.sqrt(dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114);
}

function getChroma(r: number, g: number, b: number): number {
  return Math.max(r, g, b) - Math.min(r, g, b);
}

function getLuma(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function trimCanvasToAlphaBounds(
  canvas: HTMLCanvasElement,
  alphaThreshold = 14,
  padding = 4
): string {
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas.toDataURL('image/png');

  const { width, height } = canvas;
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x++) {
      const a = data[rowOffset + x * 4 + 3];
      if (a > alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return canvas.toDataURL('image/png');
  }

  const cropX = Math.max(0, minX - padding);
  const cropY = Math.max(0, minY - padding);
  const cropW = Math.min(width - cropX, maxX - minX + 1 + padding * 2);
  const cropH = Math.min(height - cropY, maxY - minY + 1 + padding * 2);

  const out = document.createElement('canvas');
  out.width = cropW;
  out.height = cropH;
  const outCtx = out.getContext('2d');
  if (!outCtx) return canvas.toDataURL('image/png');

  outCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
  return out.toDataURL('image/png');
}

function extractPerimeterClusters(
  data: Uint8ClampedArray,
  w: number,
  h: number
): { clusters: RGB[]; avgBg: RGB; neutralRatio: number; avgLuma: number } {
  const samples: RGB[] = [];
  const step = Math.max(1, Math.floor(Math.min(w, h) / 90));
  const rimThickness = 3;

  for (let y = 0; y < h; y += step) {
    for (let dx = 0; dx < rimThickness; dx++) {
      const idxL = (y * w + dx) * 4;
      const idxR = (y * w + (w - 1 - dx)) * 4;
      samples.push({ r: data[idxL], g: data[idxL + 1], b: data[idxL + 2] });
      samples.push({ r: data[idxR], g: data[idxR + 1], b: data[idxR + 2] });
    }
  }
  for (let x = 0; x < w; x += step) {
    for (let dy = 0; dy < rimThickness; dy++) {
      const idxT = (dy * w + x) * 4;
      const idxB = ((h - 1 - dy) * w + x) * 4;
      samples.push({ r: data[idxT], g: data[idxT + 1], b: data[idxT + 2] });
      samples.push({ r: data[idxB], g: data[idxB + 1], b: data[idxB + 2] });
    }
  }

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let neutralCount = 0;

  // Quantize into 24-step buckets to find top 5 perimeter color clusters
  const buckets = new Map<string, { rSum: number; gSum: number; bSum: number; count: number }>();

  for (const s of samples) {
    sumR += s.r;
    sumG += s.g;
    sumB += s.b;
    if (getChroma(s.r, s.g, s.b) < 28) neutralCount++;

    const qr = Math.round(s.r / 22);
    const qg = Math.round(s.g / 22);
    const qb = Math.round(s.b / 22);
    const key = `${qr}_${qg}_${qb}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.rSum += s.r;
      existing.gSum += s.g;
      existing.bSum += s.b;
      existing.count += 1;
    } else {
      buckets.set(key, { rSum: s.r, gSum: s.g, bSum: s.b, count: 1 });
    }
  }

  const total = Math.max(1, samples.length);
  const sorted = Array.from(buckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
    .map((b) => ({
      r: Math.round(b.rSum / b.count),
      g: Math.round(b.gSum / b.count),
      b: Math.round(b.bSum / b.count),
    }));

  const avgBg = {
    r: Math.round(sumR / total),
    g: Math.round(sumG / total),
    b: Math.round(sumB / total),
  };

  return {
    clusters: sorted.length > 0 ? sorted : [avgBg],
    avgBg,
    neutralRatio: neutralCount / total,
    avgLuma: getLuma(avgBg.r, avgBg.g, avgBg.b),
  };
}

function minClusterDist(r: number, g: number, b: number, clusters: RGB[]): number {
  let best = 255;
  for (let i = 0; i < clusters.length; i++) {
    const c = clusters[i];
    const d = colorDist(r, g, b, c.r, c.g, c.b);
    if (d < best) best = d;
  }
  return best;
}

function computeSobelGradient(data: Uint8ClampedArray, w: number, h: number): Float32Array {
  const luma = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    luma[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }

  const grad = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const gx =
        -luma[(y - 1) * w + (x - 1)] +
        luma[(y - 1) * w + (x + 1)] -
        2 * luma[y * w + (x - 1)] +
        2 * luma[y * w + (x + 1)] -
        luma[(y + 1) * w + (x - 1)] +
        luma[(y + 1) * w + (x + 1)];

      const gy =
        -luma[(y - 1) * w + (x - 1)] -
        2 * luma[(y - 1) * w + x] -
        luma[(y - 1) * w + (x + 1)] +
        luma[(y + 1) * w + (x - 1)] +
        2 * luma[(y + 1) * w + x] +
        luma[(y + 1) * w + (x + 1)];

      grad[idx] = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 0.25);
    }
  }
  return grad;
}

function runEdgeFloodFill(
  data: Uint8ClampedArray,
  grad: Float32Array,
  w: number,
  h: number,
  clusters: RGB[],
  neutralStudioBackdrop: boolean,
  avgBgLuma: number
): Uint8Array {
  const total = w * h;
  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const trySeed = (idx: number) => {
    if (isBg[idx]) return;
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const d = minClusterDist(r, g, b, clusters);
    const neutral = getChroma(r, g, b) < 26;
    const luma = getLuma(r, g, b);

    // Seed border pixels that look like studio/edge backdrop
    if (
      d < 46 ||
      (neutralStudioBackdrop && neutral && Math.abs(luma - avgBgLuma) < 95)
    ) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed outer 3px perimeter ring
  for (let x = 0; x < w; x++) {
    for (let dy = 0; dy < 3 && dy < h; dy++) {
      trySeed(dy * w + x);
      trySeed((h - 1 - dy) * w + x);
    }
  }
  for (let y = 0; y < h; y++) {
    for (let dx = 0; dx < 3 && dx < w; dx++) {
      trySeed(y * w + dx);
      trySeed(y * w + (w - 1 - dx));
    }
  }

  const dxArr = [-1, 1, 0, 0, -1, 1, -1, 1];
  const dyArr = [0, 0, -1, 1, -1, -1, 1, 1];

  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % w;
    const cy = (curr / w) | 0;
    const cp = curr * 4;
    const cr = data[cp];
    const cg = data[cp + 1];
    const cb = data[cp + 2];

    for (let k = 0; k < 8; k++) {
      const nx = cx + dxArr[k];
      const ny = cy + dyArr[k];
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;

      const nIdx = ny * w + nx;
      if (isBg[nIdx]) continue;

      const np = nIdx * 4;
      const nr = data[np];
      const ng = data[np + 1];
      const nb = data[np + 2];

      const gEdge = grad[nIdx];
      const dCluster = minClusterDist(nr, ng, nb, clusters);
      const dLocal = colorDist(cr, cg, cb, nr, ng, nb);
      const nChroma = getChroma(nr, ng, nb);
      const nLuma = getLuma(nr, ng, nb);

      // Strong garment silhouette edge stops flood fill cleanly
      if (gEdge > 38 && dCluster > 18) continue;

      // 1) Close to outer perimeter color cluster without crossing sharp contour
      const matchesPerimeter = dCluster < 26 && gEdge < 34 && dLocal < 22;

      // 2) Smooth continuation of studio backdrop (walls, concrete plinth shadows, sweep paper)
      const smoothBackdropTransition =
        dLocal < 11 && dCluster < 48 && gEdge < 24 && (!neutralStudioBackdrop || nChroma < 24);

      // 3) Neutral concrete/gray plinth & wall removal when perimeter is neutral light/mid studio
      const neutralPlinthRemoval =
        neutralStudioBackdrop &&
        avgBgLuma > 125 &&
        nChroma < 18 &&
        nLuma > 74 &&
        gEdge < 30 &&
        dLocal < 20 &&
        dCluster < 88;

      if (matchesPerimeter || smoothBackdropTransition || neutralPlinthRemoval) {
        isBg[nIdx] = 1;
        queue[tail++] = nIdx;
      }
    }
  }

  return isBg;
}

/**
 * Fallback for wide environmental/editorial scenes where the edge touches dark garments
 * or multi-toned room architecture so no rectangular room borders remain.
 */
function carveComplexOuterFrame(
  data: Uint8ClampedArray,
  grad: Float32Array,
  isBg: Uint8Array,
  w: number,
  h: number
): void {
  // Check how much of the foreground still spans to the outer 4% border
  let borderTotal = 0;
  let borderFg = 0;
  const marginX = Math.max(2, Math.floor(w * 0.03));
  const marginY = Math.max(2, Math.floor(h * 0.03));

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x < marginX || x >= w - marginX || y < marginY || y >= h - marginY) {
        borderTotal++;
        if (!isBg[y * w + x]) borderFg++;
      }
    }
  }

  let fgCount = 0;
  for (let i = 0; i < w * h; i++) {
    if (!isBg[i]) fgCount++;
  }
  const fgRatio = fgCount / (w * h);
  const borderFgRatio = borderFg / Math.max(1, borderTotal);

  // Only invoke if flood-fill left > 64% foreground OR > 42% of outer frame edge is opaque
  if (fgRatio < 0.64 && borderFgRatio < 0.42) return;

  // Build local rim color model from top/left/right outer 10%
  const rimSamples: RGB[] = [];
  const step = Math.max(1, Math.floor(Math.min(w, h) / 60));
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const inOuterRim = x < w * 0.12 || x > w * 0.88 || y < h * 0.14;
      if (inOuterRim) {
        const p = (y * w + x) * 4;
        rimSamples.push({ r: data[p], g: data[p + 1], b: data[p + 2] });
      }
    }
  }

  // BFS inward from outer perimeter using wider perceptual match to outer architectural tones
  // while stopping on high-contrast central subjects inside [0.16..0.84] x [0.08..0.94]
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;
  const visited = new Uint8Array(w * h);

  const enqueueBorder = (idx: number) => {
    if (!visited[idx]) {
      visited[idx] = 1;
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueueBorder(x);
    enqueueBorder((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    enqueueBorder(y * w);
    enqueueBorder(y * w + (w - 1));
  }

  const dxArr = [-1, 1, 0, 0];
  const dyArr = [0, 0, -1, 1];

  while (head < tail) {
    const curr = queue[head++];
    const cx = curr % w;
    const cy = (curr / w) | 0;

    for (let k = 0; k < 4; k++) {
      const nx = cx + dxArr[k];
      const ny = cy + dyArr[k];
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const nIdx = ny * w + nx;
      if (visited[nIdx]) continue;
      visited[nIdx] = 1;

      if (isBg[nIdx]) {
        queue[tail++] = nIdx;
        continue;
      }

      const np = nIdx * 4;
      const nr = data[np];
      const ng = data[np + 1];
      const nb = data[np + 2];

      const normX = nx / w;
      const normY = ny / h;
      const distCenter = Math.hypot((normX - 0.5) * 1.15, (normY - 0.52) * 1.0);
      const isOuterZone = normX < 0.14 || normX > 0.86 || normY < 0.1 || normY > 0.92;

      // Minimum distance to outer architectural rim colors
      let rimMinDist = 255;
      for (let s = 0; s < rimSamples.length; s += 2) {
        const rs = rimSamples[s];
        const d = colorDist(nr, ng, nb, rs.r, rs.g, rs.b);
        if (d < rimMinDist) rimMinDist = d;
      }

      const edgeMag = grad[nIdx];
      const threshold = isOuterZone ? 46 : distCenter > 0.34 ? 32 : 18;

      if (edgeMag < 34 && rimMinDist < threshold) {
        isBg[nIdx] = 1;
        queue[tail++] = nIdx;
      }
    }
  }
}

function keepMainForegroundComponents(isBg: Uint8Array, w: number, h: number): void {
  const total = w * h;
  const labels = new Int32Array(total);
  const compSizes: number[] = [0];
  const compTouchesCenter: boolean[] = [false];
  const queue = new Int32Array(total);

  let nextLabel = 1;
  const cMinX = w * 0.25;
  const cMaxX = w * 0.75;
  const cMinY = h * 0.2;
  const cMaxY = h * 0.85;

  for (let i = 0; i < total; i++) {
    if (isBg[i] || labels[i] !== 0) continue;

    const label = nextLabel++;
    let size = 0;
    let touchesCenter = false;
    let head = 0;
    let tail = 0;

    labels[i] = label;
    queue[tail++] = i;

    while (head < tail) {
      const curr = queue[head++];
      size++;
      const x = curr % w;
      const y = (curr / w) | 0;
      if (x >= cMinX && x <= cMaxX && y >= cMinY && y <= cMaxY) {
        touchesCenter = true;
      }

      if (x > 0) {
        const n = curr - 1;
        if (!isBg[n] && labels[n] === 0) {
          labels[n] = label;
          queue[tail++] = n;
        }
      }
      if (x < w - 1) {
        const n = curr + 1;
        if (!isBg[n] && labels[n] === 0) {
          labels[n] = label;
          queue[tail++] = n;
        }
      }
      if (y > 0) {
        const n = curr - w;
        if (!isBg[n] && labels[n] === 0) {
          labels[n] = label;
          queue[tail++] = n;
        }
      }
      if (y < h - 1) {
        const n = curr + w;
        if (!isBg[n] && labels[n] === 0) {
          labels[n] = label;
          queue[tail++] = n;
        }
      }
    }

    compSizes[label] = size;
    compTouchesCenter[label] = touchesCenter;
  }

  let maxSize = 0;
  for (let l = 1; l < nextLabel; l++) {
    if (compSizes[l] > maxSize) maxSize = compSizes[l];
  }

  // Keep primary garment silhouette and significant nearby details (ignore corner specks)
  const keepLabel = new Uint8Array(nextLabel);
  for (let l = 1; l < nextLabel; l++) {
    if (compSizes[l] === maxSize || (compSizes[l] > maxSize * 0.14 && compTouchesCenter[l])) {
      keepLabel[l] = 1;
    }
  }

  for (let i = 0; i < total; i++) {
    if (!isBg[i]) {
      const l = labels[i];
      if (!keepLabel[l]) {
        isBg[i] = 1;
      }
    }
  }
}

function applySoftSilhouetteAlpha(
  data: Uint8ClampedArray,
  isBg: Uint8Array,
  avgBg: RGB,
  w: number,
  h: number
): void {
  const total = w * h;
  const alpha = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    alpha[i] = isBg[i] ? 0 : 1;
  }

  // 1px fringe erosion + smooth box feather (2 passes) for crisp anti-aliased garment edges
  const distToBg = new Uint8Array(total);
  distToBg.fill(3);

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (isBg[idx]) {
        distToBg[idx] = 0;
      } else if (
        isBg[idx - 1] ||
        isBg[idx + 1] ||
        isBg[idx - w] ||
        isBg[idx + w]
      ) {
        distToBg[idx] = 1;
      } else if (
        isBg[idx - 2] ||
        isBg[idx + 2] ||
        isBg[idx - 2 * w] ||
        isBg[idx + 2 * w]
      ) {
        distToBg[idx] = 2;
      }
    }
  }

  for (let i = 0; i < total; i++) {
    const d = distToBg[i];
    if (d === 0) {
      data[i * 4 + 3] = 0;
    } else if (d === 1) {
      // Softly feather outermost 1px boundary & decontaminate residual studio tint
      const p = i * 4;
      data[p + 3] = 96;
      data[p] = Math.max(0, Math.min(255, Math.round(data[p] + (data[p] - avgBg.r) * 0.28)));
      data[p + 1] = Math.max(0, Math.min(255, Math.round(data[p + 1] + (data[p + 1] - avgBg.g) * 0.28)));
      data[p + 2] = Math.max(0, Math.min(255, Math.round(data[p + 2] + (data[p + 2] - avgBg.b) * 0.28)));
    } else if (d === 2) {
      data[i * 4 + 3] = 228;
    } else {
      data[i * 4 + 3] = 255;
    }
  }
}

async function computeGarmentCutout(src: string): Promise<string> {
  const img = await loadImage(src);

  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  if (!natW || !natH) return src;

  const maxDim = 580;
  const scale = Math.min(1, maxDim / Math.max(natW, natH));
  const w = Math.max(16, Math.round(natW * scale));
  const h = Math.max(16, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return src;

  ctx.drawImage(img, 0, 0, w, h);
  let imgData: ImageData;
  try {
    imgData = ctx.getImageData(0, 0, w, h);
  } catch {
    // Tainted cross-origin image: fall back gracefully
    return src;
  }

  const data = imgData.data;

  // 1. Check if the uploaded image ALREADY has genuine PNG transparency around the perimeter
  let perimChecked = 0;
  let perimTransparent = 0;
  const step = Math.max(1, Math.floor(Math.min(w, h) / 64));
  for (let x = 0; x < w; x += step) {
    perimChecked += 2;
    if (data[x * 4 + 3] < 235) perimTransparent++;
    if (data[((h - 1) * w + x) * 4 + 3] < 235) perimTransparent++;
  }
  for (let y = 0; y < h; y += step) {
    perimChecked += 2;
    if (data[y * w * 4 + 3] < 235) perimTransparent++;
    if (data[(y * w + (w - 1)) * 4 + 3] < 235) perimTransparent++;
  }

  if (perimTransparent / Math.max(1, perimChecked) > 0.14) {
    return trimCanvasToAlphaBounds(canvas, 14, 4);
  }

  // 2. Analyze perimeter background clusters (studio white, concrete gray, or solid backdrop)
  const { clusters, avgBg, neutralRatio, avgLuma } = extractPerimeterClusters(data, w, h);
  const neutralStudioBackdrop = neutralRatio > 0.72;

  // 3. Compute Sobel edge boundary strength
  const grad = computeSobelGradient(data, w, h);

  // 4. Edge-seeded multi-cluster BFS background removal
  const isBg = runEdgeFloodFill(data, grad, w, h, clusters, neutralStudioBackdrop, avgLuma);

  // 5. Complex environmental / architectural scene rim carving fallback
  carveComplexOuterFrame(data, grad, isBg, w, h);

  // 6. Keep main garment silhouette components & discard corner noise
  keepMainForegroundComponents(isBg, w, h);

  // Safety check: if segmentation accidentally erased almost everything (< 4% remaining), revert safely
  let fgPixels = 0;
  for (let i = 0; i < w * h; i++) {
    if (!isBg[i]) fgPixels++;
  }
  if (fgPixels < w * h * 0.04) {
    return src;
  }

  // 7. Apply smooth anti-aliased alpha & edge color decontamination
  applySoftSilhouetteAlpha(data, isBg, avgBg, w, h);
  ctx.putImageData(imgData, 0, 0);

  // 8. Trim transparent margins so the garment silhouette fills its stage cleanly
  return trimCanvasToAlphaBounds(canvas, 18, 4);
}

export function getCachedCutout(src: string): string | null {
  return cutoutCache.get(src) || null;
}

export async function generateGarmentCutout(src: string): Promise<string> {
  if (!src) return src;
  const cached = cutoutCache.get(src);
  if (cached) return cached;

  const existingPromise = inFlightCache.get(src);
  if (existingPromise) return existingPromise;

  const promise = computeGarmentCutout(src)
    .then((result) => {
      cutoutCache.set(src, result);
      inFlightCache.delete(src);
      return result;
    })
    .catch(() => {
      inFlightCache.delete(src);
      return src;
    });

  inFlightCache.set(src, promise);
  return promise;
}
