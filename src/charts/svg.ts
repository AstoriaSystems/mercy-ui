// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

import type { Series } from './types.js';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

export function appendSvg<K extends keyof SVGElementTagNameMap>(
  parent: Element,
  tag: K,
  attributes: Record<string, string | number> = {},
): SVGElementTagNameMap[K] {
  const element = document.createElementNS(SVG_NAMESPACE, tag);
  setAttributes(element, attributes);
  parent.append(element);
  return element;
}

export function appendText(
  parent: Element,
  text: string,
  attributes: Record<string, string | number>,
): SVGTextElement {
  const element = appendSvg(parent, 'text', attributes);
  element.textContent = text;
  return element;
}

export function setAttributes(element: Element, attributes: Record<string, string | number>): void {
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
}

/** Width of the widest text in pixels. */
export function measureText(svg: SVGSVGElement, texts: string[]): number {
  const element = appendSvg(svg, 'text');
  const widths = texts.map((text) => {
    element.textContent = text;
    return element.getComputedTextLength();
  });
  element.remove();
  return Math.ceil(Math.max(0, ...widths));
}

export function seriesClass(series: Series, index: number): string {
  return `mc-s${series.color ?? index + 1}`;
}

export function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}
