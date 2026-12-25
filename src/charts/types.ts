// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

export interface Series {
  name: string;
  /** `null` leaves a gap. */
  values: (number | null)[];
  /** Chart colour of the theme. Default: the position of the series. */
  color?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
}

export interface Limit {
  name: string;
  value: number;
  /** Shades the area above or below the limit. */
  zone?: 'above' | 'below';
}

export interface ChartOptions {
  /** Categories, or dates with `time: true`. */
  labels: string[];
  series: Series[];
  /** `labels` are evenly spaced dates ('2027-01-14') or times ('2027-01-14T09:20'). */
  time?: boolean;
  title?: string;
  /** Accessible name. Default: the title. */
  label?: string;
  unit?: string;
  locale?: string;
  format?: (value: number) => string;
  /** Height in pixels. */
  height?: number;
  limits?: Limit[];
  /** Text of the button that opens the data table. */
  tableLabel?: string;
  /** Header of the first column in the data table. */
  categoryLabel?: string;
}

export interface LineChartOptions extends ChartOptions {
  /** Fills the area below the line. */
  area?: boolean;
  /** Includes zero on the value axis. Default for areas. */
  zero?: boolean;
}

export interface BarChartOptions extends ChartOptions {
  stacked?: boolean;
  /** Horizontal bars show one series with values of zero or more. */
  horizontal?: boolean;
}

export interface Chart<Options extends ChartOptions> {
  /** Merges the given options with the current ones and draws again. */
  update(options: Partial<Options>): void;
  destroy(): void;
}

export type ResolvedOptions<Options extends ChartOptions> = Options &
  Required<Pick<ChartOptions, 'height' | 'limits'>>;

/** Everything a chart type needs for drawing. */
export interface DrawContext<Options extends ChartOptions> {
  svg: SVGSVGElement;
  width: number;
  options: ResolvedOptions<Options>;
  formatValue: (value: number | null | undefined) => string;
}

/** What a chart type reports back after drawing. */
export interface ChartView {
  height: number;
  /** Index of the data point at a position in the plot, or -1. */
  findIndex(x: number, y: number): number;
  tooltipPosition(index: number): [x: number, y: number];
  /** Highlights a data point. -1 removes the highlight. */
  highlight(index: number): void;
}
