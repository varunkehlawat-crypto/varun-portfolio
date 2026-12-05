import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { CanvasTexture, SRGBColorSpace } from 'three';
import type { SkillItem } from '@/data/skills';
import { TechIcon } from '@/frontend/components/TechIcon';

export interface IconAtlasResult {
  texture: CanvasTexture | null;
  uvOffsets: Map<string, readonly [number, number]>;
}

const GRID_SIZE = 4;
const CELL_PX = 128;
const ATLAS_PX = GRID_SIZE * CELL_PX;
const ICON_PX = 72;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode SVG icon image'));
    img.src = src;
  });
}

function drawRoundedCell(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  accentColor: string,
  img: HTMLImageElement
): void {
  const x0 = col * CELL_PX;
  const y0 = row * CELL_PX;
  const cx = x0 + CELL_PX / 2;
  const cy = y0 + CELL_PX / 2;
  const radius = CELL_PX * 0.43;

  // Dark disc backdrop so node icons remain legible against bright background stars
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10, 14, 28, 0.92)';
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.strokeStyle = accentColor;
  ctx.stroke();

  const iconOffset = (CELL_PX - ICON_PX) / 2;
  ctx.drawImage(img, x0 + iconOffset, y0 + iconOffset, ICON_PX, ICON_PX);
  ctx.restore();
}

/**
 * Rasterizes the local TechIcon React SVGs into a single 512x512 CanvasTexture atlas.
 * Falls back cleanly to null texture (glow dots) if SVG serialization or canvas upload fails.
 */
export async function buildIconAtlas(skills: readonly SkillItem[]): Promise<IconAtlasResult> {
  const uvOffsets = new Map<string, readonly [number, number]>();
  const capped = skills.slice(0, GRID_SIZE * GRID_SIZE);

  capped.forEach((skill, idx) => {
    const col = idx % GRID_SIZE;
    const row = Math.floor(idx / GRID_SIZE);
    // CanvasTexture uses flipY = true by default, so top row maps to v = 0.75..1.0
    uvOffsets.set(skill.id, [col / GRID_SIZE, 1 - (row + 1) / GRID_SIZE]);
  });

  if (typeof document === 'undefined') {
    return { texture: null, uvOffsets };
  }

  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:0;height:0;overflow:hidden;';
  document.body.appendChild(host);
  const root = createRoot(host);

  try {
    const serializer = new XMLSerializer();
    const canvas = document.createElement('canvas');
    canvas.width = ATLAS_PX;
    canvas.height = ATLAS_PX;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { texture: null, uvOffsets };
    }

    const svgDataUrls: Array<{ skill: SkillItem; idx: number; url: string }> = [];

    flushSync(() => {
      root.render(
        createElement(
          'div',
          null,
          capped.map((skill) =>
            createElement(
              'div',
              { key: skill.id, 'data-skill-id': skill.id },
              createElement(TechIcon, {
                iconKey: skill.iconKey,
                color: skill.color,
                className: 'w-16 h-16',
              })
            )
          )
        )
      );
    });

    for (let idx = 0; idx < capped.length; idx++) {
      const skill = capped[idx];
      const svgEl = host.querySelector(`[data-skill-id="${skill.id}"] svg`);
      if (!svgEl) continue;

      const clone = svgEl.cloneNode(true) as SVGSVGElement;
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', String(CELL_PX));
      clone.setAttribute('height', String(CELL_PX));
      clone.setAttribute('color', skill.color);

      const serialized = serializer.serializeToString(clone);
      const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
      svgDataUrls.push({ skill, idx, url });
    }

    const loadedImages = await Promise.all(
      svgDataUrls.map(async (entry) => ({
        ...entry,
        img: await loadImage(entry.url),
      }))
    );

    for (const { skill, idx, img } of loadedImages) {
      const col = idx % GRID_SIZE;
      const row = Math.floor(idx / GRID_SIZE);
      drawRoundedCell(ctx, col, row, skill.color, img);
    }

    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;

    return { texture, uvOffsets };
  } catch {
    return { texture: null, uvOffsets };
  } finally {
    root.unmount();
    host.remove();
  }
}
