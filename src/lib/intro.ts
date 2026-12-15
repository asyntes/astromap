export type IntroState = {
  elapsed: number;
  skipped: boolean;
  /** 1 while the armillary grid is fully shown, 0 once it has faded out. */
  veil: number;
};

export const INTRO_END = 5.2;
