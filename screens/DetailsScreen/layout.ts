export const HINGE_HALF_GUTTER = 20;
export const TWO_PANE_MIN_WIDTH = 700;

export type DetailsLayoutInput = {
  width: number;
  height: number;
  insets: {
    left: number;
    right: number;
  };
  hasSecondaryContent: boolean;
  isPartiallyOpen?: boolean;
};

export type DetailsLayout = {
  useTwoPane: boolean;
  contentWidth: number;
  leftPaneWidth: number;
  rightPaneWidth: number;
  leftPadStart: number;
  leftPadEnd: number;
  rightPadStart: number;
  rightPadEnd: number;
  leftInnerWidth: number;
  rightInnerWidth: number;
};

// Split at the true window center (`width / 2`) rather than the safe-area
// center: on iPhone Duo landscape the vertical rail sits on one side, so the
// physical hinge crease stays at `width / 2`.
export function getDetailsLayout({
  width,
  height,
  insets,
  hasSecondaryContent,
  isPartiallyOpen = false,
}: DetailsLayoutInput): DetailsLayout {
  const safeWidth = Math.max(0, width);
  const contentWidth = Math.max(0, safeWidth - insets.left - insets.right - 32);
  const useTwoPane =
    hasSecondaryContent &&
    (isPartiallyOpen || (safeWidth >= TWO_PANE_MIN_WIDTH && safeWidth >= height));

  const leftPaneWidth = Math.floor(safeWidth / 2);
  const rightPaneWidth = safeWidth - leftPaneWidth;
  const leftPadStart = insets.left + 16;
  const leftPadEnd = HINGE_HALF_GUTTER;
  const rightPadStart = HINGE_HALF_GUTTER;
  const rightPadEnd = insets.right + 16;

  return {
    useTwoPane,
    contentWidth,
    leftPaneWidth,
    rightPaneWidth,
    leftPadStart,
    leftPadEnd,
    rightPadStart,
    rightPadEnd,
    leftInnerWidth: Math.max(0, leftPaneWidth - leftPadStart - leftPadEnd),
    rightInnerWidth: Math.max(0, rightPaneWidth - rightPadStart - rightPadEnd),
  };
}
