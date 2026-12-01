export type ProjectState = "active" | "incubation" | "vision";

export type NavCopy = {
  home: string;
  projects: string;
  about: string;
  contribute: string;
  github: string;
  openMenu: string;
  closeMenu: string;
  language: string;
  /** Landmark name for the primary <nav> (WCAG 1.3.1/2.4.1). */
  mainNavigation: string;
  skipToContent: string;
};

export type HeroCopy = {
  /** Static title text ending before the rotating word (usually with a colon). */
  title: string;
  /** Words rendered in Orbital lettering inside the title; first word is the
   *  static fallback. Also joined into the accessible title text. */
  titleWords: readonly string[];
  description: string;
  primaryAction: string;
  secondaryAction: string;
  note: string;
  pauseMotion: string;
  resumeMotion: string;
  reducedMotion: string;
};

export type FooterCopy = {
  statement: string;
  independence: string;
  sections: string;
  projects: string;
  resources: string;
  discussions: string;
  support: string;
  crypto: string;
  handbook: string;
  handbookPending: string;
  conduct: string;
  security: string;
  trademark: string;
  contactPending: string;
  builtOpen: string;
};
