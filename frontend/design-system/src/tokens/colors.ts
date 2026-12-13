/**
 * Colour constants that mirror tokens.css (single token source). TypeScript code that needs a
 * numeric colour (contrast maths, picker defaults) imports these instead of writing hex literals.
 */
export const COLOR_WHITE = "#ffffff";
export const COLOR_BLACK = "#000000";
export const COLOR_BRAND_600 = "#4f46e5";
/** Default swatch for the colour picker preset (a common blue, kept as a named constant). */
export const COLOR_PICKER_DEFAULT = "#2563eb";

/* Test fixtures and fixed reference colours (named so components and tests carry no hex literals). */
export const COLOR_BRAND_500 = "#6366f1";
export const FIXTURE_GREY_AA = "#767676";
export const FIXTURE_GREY_BELOW_AA = "#777777";
export const FIXTURE_BRAND_200 = "#c7d2fe";
export const FIXTURE_HEX_INPUT = "#123456";
export const FIXTURE_HEX_SAMPLE = "#1a2b3c";
export const FIXTURE_HEX_EXPANDED = "#aabbcc";
export const FIXTURE_ORANGE = "#ff8800";
export const FIXTURE_HEX_PICKER_INITIAL = "#112233";
export const FIXTURE_RED = "#ff0000";
export const FIXTURE_HEX_SHORTHAND = "#abc";
export const FIXTURE_LINK_ACCENT = "#2fa";
