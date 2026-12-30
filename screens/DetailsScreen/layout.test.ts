import { describe, expect, it } from "bun:test";

import { getDetailsLayout, HINGE_HALF_GUTTER } from "./layout";

describe("getDetailsLayout", () => {
  it("splits iPhone Duo unfolded landscape cleanly around the center hinge", () => {
    const layout = getDetailsLayout({
      width: 951,
      height: 669,
      insets: { left: 0, right: 88 },
      hasSecondaryContent: true,
    });

    const hingeCenter = 951 / 2;
    expect(layout.useTwoPane).toBe(true);
    expect(layout.leftPaneWidth).toBe(475);
    expect(layout.rightPaneWidth).toBe(476);
    expect(layout.leftPaneWidth - layout.leftPadEnd).toBe(455);
    expect(layout.leftPaneWidth - layout.leftPadEnd).toBeLessThan(hingeCenter);
    expect(layout.leftPaneWidth + layout.rightPadStart).toBe(495);
    expect(layout.leftPaneWidth + layout.rightPadStart).toBeGreaterThan(
      hingeCenter,
    );
    expect(
      layout.leftPaneWidth + layout.rightPadStart + layout.rightInnerWidth,
    ).toBe(847);
    expect(
      layout.leftPaneWidth + layout.rightPadStart + layout.rightInnerWidth,
    ).toBeLessThan(951 - 88);
    expect(layout.leftPadEnd).toBe(HINGE_HALF_GUTTER);
    expect(layout.rightPadStart).toBe(HINGE_HALF_GUTTER);
  });

  it("stays single-column in iPhone Duo unfolded portrait", () => {
    const layout = getDetailsLayout({
      width: 669,
      height: 951,
      insets: { left: 0, right: 0 },
      hasSecondaryContent: true,
    });

    expect(layout.useTwoPane).toBe(false);
    expect(layout.contentWidth).toBe(637);
  });

  it("stays single-column when iPhone Duo is folded", () => {
    const layout = getDetailsLayout({
      width: 466,
      height: 678,
      insets: { left: 0, right: 0 },
      hasSecondaryContent: true,
    });

    expect(layout.useTwoPane).toBe(false);
    expect(layout.contentWidth).toBe(434);
  });

  it("stays single-column in iPhone 18 Pro portrait", () => {
    const layout = getDetailsLayout({
      width: 402,
      height: 874,
      insets: { left: 0, right: 0 },
      hasSecondaryContent: true,
    });

    expect(layout.useTwoPane).toBe(false);
    expect(layout.contentWidth).toBe(370);
  });

  it("uses symmetric two-pane split in iPhone 18 Pro landscape", () => {
    const layout = getDetailsLayout({
      width: 874,
      height: 402,
      insets: { left: 62, right: 62 },
      hasSecondaryContent: true,
    });

    expect(layout.useTwoPane).toBe(true);
    expect(layout.leftPaneWidth).toBe(437);
    expect(layout.rightPaneWidth).toBe(437);
    expect(layout.leftInnerWidth).toBe(339);
    expect(layout.rightInnerWidth).toBe(339);
  });

  it("stays single-column when there is no secondary content", () => {
    const layout = getDetailsLayout({
      width: 951,
      height: 669,
      insets: { left: 0, right: 88 },
      hasSecondaryContent: false,
    });

    expect(layout.useTwoPane).toBe(false);
  });

  it("enables two-pane split when partially open even in portrait aspect", () => {
    const layout = getDetailsLayout({
      width: 669,
      height: 951,
      insets: { left: 0, right: 0 },
      hasSecondaryContent: true,
      isPartiallyOpen: true,
    });

    expect(layout.useTwoPane).toBe(true);
  });
});
