import { describe, expect, test } from "bun:test";

import { getPosterGrid, POSTER_GAP } from "./layout";

describe("getPosterGrid", () => {
  test("handles zero width gracefully", () => {
    expect(getPosterGrid(0)).toEqual({ columns: 1, width: 0, height: 0 });
  });

  test("keeps 3 columns on compact folded iPhone Duo width", () => {
    const grid = getPosterGrid(350);
    expect(grid.columns).toBe(3);
    expect(grid.width * grid.columns + POSTER_GAP * (grid.columns - 1)).toBeCloseTo(350);
  });

  test("keeps 3 columns on Split View window width", () => {
    const grid = getPosterGrid(353);
    expect(grid.columns).toBe(3);
    expect(grid.width * grid.columns + POSTER_GAP * (grid.columns - 1)).toBeCloseTo(353);
  });

  test("uses even column count on open Duo portrait width", () => {
    const grid = getPosterGrid(637);
    expect(grid.columns).toBe(4);
    expect(grid.columns % 2).toBe(0);
    expect(grid.width * grid.columns + POSTER_GAP * (grid.columns - 1)).toBeCloseTo(637);
  });

  test("rounds 5 raw columns up to 6 on open Duo landscape width so the fold falls between columns", () => {
    const grid = getPosterGrid(835);
    expect(grid.columns).toBe(6);
    expect(grid.columns % 2).toBe(0);
    expect(grid.width * grid.columns + POSTER_GAP * (grid.columns - 1)).toBeCloseTo(835);
  });
});
