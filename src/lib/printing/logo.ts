export interface PrintLogo {
  /** The logo with its empty margins cut off. */
  url: string;
  /** Copies whose stand-alone dark (or white) parts are recoloured, so they show on that surface. */
  onDark: string;
  onLight: string;
  fileName: string;
  /** Has a see-through background, so foil can follow its shape. */
  transparent: boolean;
  /** Width divided by height, after trimming. */
  ratio: number;
}

const WORKING_SIZE = 1000;
const OUTPUT_SIZE = 900;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("unreadable"));
    image.src = url;
  });
}

function newCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("unreadable");
  return { canvas, context };
}

function toUrl(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(URL.createObjectURL(blob)) : reject(new Error("unreadable"))), "image/png"),
  );
}

/** The box around everything that differs from the background. */
function contentBox({ data, width, height }: ImageData, transparent: boolean) {
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * 4;
      const filled = transparent
        ? data[at + 3] > 16
        : Math.max(Math.abs(data[at] - data[0]), Math.abs(data[at + 1] - data[1]), Math.abs(data[at + 2] - data[2])) > 26;
      if (!filled) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  return right < 0 ? { x: 0, y: 0, width, height } : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

/** Turns a white background clear, as a printer would. White inside the logo becomes the paper too. */
function clearWhite({ data, width, height }: ImageData) {
  const lowest = (at: number) => Math.min(data[at], data[at + 1], data[at + 2]);
  const white = new Uint8Array(width * height);
  for (let pixel = 0; pixel < white.length; pixel += 1) white[pixel] = lowest(pixel * 4) > 232 ? 1 : 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = y * width + x;
      const at = pixel * 4;
      if (white[pixel]) {
        data[at + 3] = 0;
        continue;
      }
      const beside = (x > 0 && white[pixel - 1]) || (x < width - 1 && white[pixel + 1]) || (y > 0 && white[pixel - width]) || (y < height - 1 && white[pixel + width]);
      if (!beside) continue;
      // Soft edges are part white: take that share out, or a pale rim shows on dark paper.
      const cover = Math.max(1 - lowest(at) / 255, 0.05);
      for (let channel = 0; channel < 3; channel += 1) data[at + channel] = 255 - (255 - data[at + channel]) / cover;
      data[at + 3] = cover * 255;
    }
  }
}

/**
 * Recolours black (or white) shapes that stand alone on the clear background, such as lettering.
 * Shapes enclosed by other colours, such as white letters in a badge, are left as they are.
 */
function recolour({ data, width, height }: ImageData, from: "dark" | "white", to: readonly [number, number, number]): boolean {
  const seen = new Uint8Array(width * height);
  const matches = (pixel: number) => {
    const at = pixel * 4;
    if (data[at + 3] <= 20) return false;
    const high = Math.max(data[at], data[at + 1], data[at + 2]);
    return from === "dark" ? high < 92 : Math.min(data[at], data[at + 1], data[at + 2]) > 222;
  };
  let changed = false;
  for (let start = 0; start < seen.length; start += 1) {
    if (seen[start] || !matches(start)) continue;
    const shape = [start];
    seen[start] = 1;
    let clear = 0;
    let edge = 0;
    for (let index = 0; index < shape.length; index += 1) {
      const pixel = shape[index];
      const x = pixel % width;
      const y = (pixel - x) / width;
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        const next = ny * width + nx;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height || data[next * 4 + 3] <= 20) {
          clear += 1;
          edge += 1;
        } else if (!seen[next]) {
          if (matches(next)) {
            seen[next] = 1;
            shape.push(next);
          } else edge += 1;
        }
      }
    }
    if (clear < edge * 0.5) continue;
    changed = true;
    for (const pixel of shape) data.set(to, pixel * 4);
  }
  return changed;
}

/** Reads, trims and prepares an uploaded logo. Everything stays in the browser. */
export async function readLogo(file: File): Promise<PrintLogo> {
  const source = URL.createObjectURL(file);
  try {
    const image = await loadImage(source);
    // Some SVG files have no size of their own.
    const [width, height] = [image.naturalWidth || WORKING_SIZE, image.naturalHeight || WORKING_SIZE];
    const scan = WORKING_SIZE / Math.max(width, height);
    const small = newCanvas(width * scan, height * scan);
    small.context.drawImage(image, 0, 0, small.canvas.width, small.canvas.height);
    const pixels = small.context.getImageData(0, 0, small.canvas.width, small.canvas.height);
    const corners = [0, pixels.width - 1, pixels.width * (pixels.height - 1), pixels.width * pixels.height - 1];
    const clear = corners.some((pixel) => pixels.data[pixel * 4 + 3] < 40);
    const onWhite = !clear && corners.every((pixel) => pixels.data.subarray(pixel * 4, pixel * 4 + 3).every((channel) => channel > 240));
    const transparent = clear || onWhite;
    const box = contentBox(pixels, clear);

    // Drawn again from the original, so a small logo in a large file stays sharp.
    const zoom = OUTPUT_SIZE / Math.max(box.width, box.height);
    const trimmed = newCanvas(box.width * zoom, box.height * zoom);
    trimmed.context.imageSmoothingQuality = "high";
    trimmed.context.drawImage(image, -box.x * zoom, -box.y * zoom, small.canvas.width * zoom, small.canvas.height * zoom);
    if (onWhite) {
      const copy = trimmed.context.getImageData(0, 0, trimmed.canvas.width, trimmed.canvas.height);
      clearWhite(copy);
      trimmed.context.putImageData(copy, 0, 0);
    }
    const url = await toUrl(trimmed.canvas);

    const variant = async (from: "dark" | "white", to: readonly [number, number, number]) => {
      if (!transparent) return url;
      const copy = trimmed.context.getImageData(0, 0, trimmed.canvas.width, trimmed.canvas.height);
      if (!recolour(copy, from, to)) return url;
      const { canvas, context } = newCanvas(copy.width, copy.height);
      context.putImageData(copy, 0, 0);
      return toUrl(canvas);
    };
    return {
      url,
      onDark: await variant("dark", [248, 243, 234]),
      onLight: await variant("white", [34, 30, 27]),
      fileName: file.name,
      transparent,
      ratio: box.width / box.height,
    };
  } finally {
    URL.revokeObjectURL(source);
  }
}

/** A photo, turned upright and made small enough to draw quickly. */
export async function readPhoto(file: File): Promise<string> {
  const source = URL.createObjectURL(file);
  try {
    const image = await loadImage(source);
    const scale = Math.min(1, 700 / Math.min(image.naturalWidth, image.naturalHeight));
    const { canvas, context } = newCanvas(image.naturalWidth * scale, image.naturalHeight * scale);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await toUrl(canvas);
  } finally {
    URL.revokeObjectURL(source);
  }
}

export function releaseLogo(logo: PrintLogo) {
  for (const url of new Set([logo.url, logo.onDark, logo.onLight])) URL.revokeObjectURL(url);
}
