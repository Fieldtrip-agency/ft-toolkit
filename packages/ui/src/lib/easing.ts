export const EASING_FUNCTION = {
  exponential: [0.16, 1, 0.3, 1],
  quartic: [0.78, 0, 0.22, 1],
  dialog: [0.43, 0.07, 0.59, 0.94],
} as const;

/** The --duration-* tokens in seconds, for motion/react, which takes a number rather than a CSS variable. */
export const DURATION_SECONDS = { fast: 0.15, base: 0.2, slow: 0.4 } as const;
