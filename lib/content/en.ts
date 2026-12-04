import type { FooterCopy, HeroCopy, NavCopy } from "@/lib/marketing-types";

export const en = {
  nav: {
    home: "Home",
    projects: "Projects",
    about: "The lab",
    contribute: "Contribute",
    github: "GitHub",
    openMenu: "Open navigation",
    closeMenu: "Close navigation",
    language: "Change language",
    mainNavigation: "Main navigation",
    skipToContent: "Skip to content",
  } satisfies NavCopy,
  footer: {
    statement: "Infrastructure around the model. Built in the open.",
    independence: "An independent lab. Not yet incorporated.",
    sections: "Sections",
    projects: "Projects",
    resources: "Resources",
    discussions: "Discussions",
    support: "Support us",
    crypto: "Crypto",
    handbook: "Handbook",
    handbookPending: "In preparation",
    conduct: "Code of conduct",
    security: "Security policy",
    trademark: "Trademark policy",
    contactPending: "Email not yet available. Find us on GitHub.",
    builtOpen: "built in the open",
  } satisfies FooterCopy,
  hero: {
    title: "The model is the beginning —",
    titleWords: ["NOT THE SYSTEM"],
    description:
      "We build local-first trust infrastructure around AI models and agents. VantaDB, an embedded persistent memory engine, is the public evidence to inspect first.",
    primaryAction: "Start with VantaDB",
    secondaryAction: "Contribute",
    note: "Public code; evidence before promises.",
    pauseMotion: "Pause animation",
    resumeMotion: "Resume animation",
    reducedMotion: "Reduced motion enabled",
  } satisfies HeroCopy,
  meta: {
    home: {
      title: "Infrastructure around the model",
      description:
        "An independent lab building local-first infrastructure for agentic work. Inspect VantaDB, the active embedded persistent memory engine, and its public evidence.",
    },
    projects: {
      title: "Projects",
      description:
        "VantaDB is active. Scopegrain is in incubation. Explore the projects and understand the boundary between working software and our longer-term vision.",
    },
    vantadb: {
      title: "VantaDB: embedded memory for AI agents",
      description:
        "Persistent memory and hybrid retrieval for AI agents. A Rust core with Python and TypeScript bindings, local-first operation and an Apache-2.0 core.",
    },
    about: {
      title: "The lab",
      description:
        "Why NEGENT MIND exists, how we work, and which directions remain research. An independent lab building local-first infrastructure for agentic work.",
    },
    contribute: {
      title: "Contribute",
      description:
        "Help improve documentation, report a reproducible bug or contribute a scoped change. Start with the contribution guide or ask in GitHub Discussions.",
    },
  },
  common: {
    active: "Active",
    incubation: "In incubation",
    vision: "Direction",
    source: "Source code",
    readDocs: "Read the README",
    exploreVantadb: "Explore VantaDB",
    allProjects: "All projects",
    principles: "How we work",
    discussions: "Ask in Discussions",
    contributionGuide: "Read the contribution guide",
    conceptual: "Conceptual diagram, not a product interface.",
    gallery: "Component gallery",
  },
  home: {
    statement: {
      title: "The model is a beginning, not the whole system.",
      body: "Work with AI agents should be automatable, delegable, auditable, and safe. NEGENT MIND builds local-first infrastructure around models so those qualities exist in inspectable software rather than as promises.",
      aside: "VantaDB is the concrete starting point: an embedded persistent memory engine with public source. What does not exist yet is labeled research or direction, never a feature.",
      system: {
        controls: "Explore the mission criteria",
        orbAction: "Pin or release the accent color",
        boundary: "A model at the center, with four quality criteria around it. These criteria are not shipped modules or a product suite.",
        items: [
          { label: "Model", body: "The model is the center of this diagram, not the whole system. Infrastructure around it determines how agent work can be controlled and inspected." },
          { label: "Automatable", body: "Repeatable agent work should be expressible as inspectable steps rather than ad hoc interaction." },
          { label: "Delegable", body: "Delegation requires explicit scope, context and boundaries; responsibility must remain visible." },
          { label: "Auditable", body: "Auditability requires durable evidence about what happened, what was used and what changed." },
          { label: "Safe", body: "Safe operation depends on local control, explicit constraints and narrow access to tools." },
        ],
      },
    },
    work: {
      title: "An agent's memory, kept in one file.",
      description:
        "VantaDB is the lab's first product: an embedded engine that governs the lifecycle of agent memory — keep, retrieve, prioritize, update, invalidate and audit.",
      vanta: {
        name: "VantaDB",
        tagline: "Embedded memory engine — “SQLite for AI Agents” as a local-first deployment analogy.",
        problem:
          "The context window is a workbench that empties when the session ends, not a memory system: recall fades in the middle, every token has a cost, and nothing governs what the agent keeps.",
        body: "VantaDB keeps an agent's memory inside the application: one .vanta file, no daemon, no required cloud service. Three layers stratify what is worth keeping — an append-only episodic log, a semantic graph of atomic facts and a protected procedural core — while an asynchronous consolidation run promotes what survives.",
        art: {
          layers: ["Episodic", "Semantic", "Procedural"],
          core: ".vanta",
        },
      },
      /* Consumed cross-page: projects renders these chips verbatim. */
      vantadbFacts: ["Rust core", "Python + TypeScript", "Apache-2.0 core"],
      scopegrainName: "Scopegrain",
      scopegrainSummary: "A separate prototype, still taking shape.",
      scopegrainBody: "Scopegrain is public work in progress. It remains in incubation, without a product launch announcement.",
    },
    holons: {
      title: "What exists. What is only direction.",
      definition: "VantaDB is active software. The other cells describe qualities and research questions around agent work, not separate products.",
      usage: "Use this map to inspect the boundary between evidence and direction; it does not announce a platform, a product suite, or dates.",
      boundary: "These are directions and quality criteria, not available products. VantaDB is the only active software in this map.",
      controls: "Explore the directions and VantaDB",
      whole: "agent work",
      /* The built piece of the map — seats last in the explorer as a solid
         membrane among permeable ones. */
      vanta: {
        name: "VantaDB",
        tagline: "Embedded memory engine — “SQLite for AI Agents” as a local-first deployment analogy.",
        body: "Embedded persistent memory for AI agents — the active software in this map.",
      },
      items: [
        { name: "Automatable", role: "Mission criterion", body: "A quality bar for agent infrastructure, not an available automation product." },
        { name: "Delegable", role: "Mission criterion", body: "A quality bar for bounded delegation, not an available delegation product." },
        { name: "Auditable", role: "Mission criterion", body: "A quality bar for inspectable work, not an available audit product." },
        { name: "Safe", role: "Mission criterion", body: "A quality bar for constrained operation, not an available safety product." },
        { name: "Session verification", role: "Research direction", body: "Verification of agentic sessions is research; no product or date is announced." },
        { name: "Session provenance", role: "Research direction", body: "Provenance for agentic sessions is research; no product or date is announced." },
        { name: "Embedded memory", role: "Active through VantaDB", body: "Persistent memory exists as VantaDB; this cell is not a separate product." },
        { name: "Local-first deployment", role: "Deployment principle", body: "A constraint visible in VantaDB's embedded design, not a separate product." },
        { name: "Public evidence", role: "Publication principle", body: "Code and reproducible evidence come before claims; this is not a feature." },
      ],
    },
    method: {
      title: "From source code to a concrete conversation.",
      description: "Open the repository, examine what it does, and bring a case we can reproduce.",
      evidence: {
        controls: "Choose a way to examine the work",
        code: "Source code",
        context: "Written context",
        conversation: "Conversation",
        conversationTitle: "Bring a concrete case",
        conversationBody: "GitHub Discussions is a place to bring a question with context. A link to the relevant work and a reproducible case make that conversation more concrete.",
      },
      items: [
        {
          title: "Start with an artifact",
          body: "VantaDB's source is the starting point for understanding its real implementation.",
        },
        {
          title: "Read the written context",
          body: "The README is the starting point for installation, documented usage and current limitations. Read it alongside the implementation; it does not replace inspecting the code.",
        },
      ],
      sourceAction: "Inspect VantaDB on GitHub",
      methodAction: "Read our working principles",
    },
    principles: {
      title: "Principles before promises.",
      description: "Working criteria, not slogans. Each one can be checked against the repository.",
      items: [
        {
          term: "Evidence before marketing",
          detail: "The code and the README are the source. What does not exist yet is labeled vision, never product.",
          mark: "evidence",
          check: "checkable in the source and the README",
        },
        {
          term: "Local-first",
          detail: "The capability lives next to the application: a local file, no daemon, no required cloud service.",
          mark: "local",
          check: "checkable in the documented install",
        },
        {
          term: "Open core",
          detail: "The core is open and auditable — VantaDB ships under Apache-2.0 — and project governance is public.",
          mark: "open",
          check: "checkable in the Apache-2.0 license",
        },
      ],
    },
    invitation: {
      title: "Bring a useful question.",
      body: "You do not need a large pull request to contribute. A confusing paragraph, a reproducible failure or a well-scoped change is a meaningful place to begin.",
      action: "Find your way in",
    },
    faqTitle: "Before you open the repository.",
    faq: [
      {
        question: "How do I start with VantaDB?",
        answer: "Clone the repository and follow the README: it holds the installation, the Python and TypeScript bindings and the current limitations. The README is the maintained source; we link to it rather than reproduce an API snippet that can drift.",
      },
      {
        question: "What license is the code under?",
        answer: "VantaDB's core is released under Apache-2.0. Each repository's license governs; a project name is not a substitute for its license.",
      },
      {
        question: "Can I contribute without writing code?",
        answer: "Yes. A reproducible bug report, a documentation fix or a question with context in GitHub Discussions are all valid contributions. The Contribute page details the three paths and the context to include.",
      },
      {
        question: "Does VantaDB depend on a broader product suite?",
        answer: "No. VantaDB is standalone software for embedded persistent memory. Verification and provenance remain research directions, not announced products.",
      },
    ],
  },
  projects: {
    title: "Software, with its status attached.",
    description: "NEGENT MIND builds independent, composable projects around AI models. Here is what is active, what is still a prototype, and what remains a direction.",
    vantadb: {
      summary: "Embedded persistent memory and hybrid retrieval for AI agents.",
      body: "The current flagship. A local-first Rust engine with documented Python and TypeScript bindings. Applications can persist context and retrieve it across sessions without requiring a cloud service.",
      detail: "Apache-2.0 core. Source and installation instructions live in the repository.",
    },
    scopegrain: {
      summary: "A prototype in incubation, not a released product.",
      body: "Scopegrain is separate from VantaDB. Its public work-in-progress status is not a launch announcement or a promise of product readiness.",
      detail: "No launch date or release offer is being announced here.",
    },
    boundary: {
      title: "A capability map is not a product catalogue.",
      body: "Research and design directions are not packages you can install. VantaDB is active software; Scopegrain remains in incubation, and no integrated product suite is announced.",
      action: "Understand the lab's direction",
    },
    closing: {
      title: "Start with the software that exists.",
      body: "VantaDB is active and documented; Scopegrain is public work in progress. The repositories are the honest source of truth.",
    },
  },
  vantadb: {
    title: "Context should outlive the session.",
    description: "VantaDB is embedded persistent memory and hybrid retrieval for AI agents. It is the current flagship of NEGENT MIND, not the whole of the lab.",
    intro: "Keep memory in the application, rather than making a cloud service a prerequisite. A Rust core handles storage and retrieval, with Python and TypeScript bindings documented in the repository.",
    diagram: {
      title: "Persist. Retrieve. Reuse.",
      description: "A conceptual view of how an application can carry context across sessions. This is a mechanism diagram, not a live demo.",
      /* Strata plate labels — the .vanta artifact the mechanism acts on,
         outer to inner; same names as the home work section. */
      art: {
        layers: ["Episodic", "Semantic", "Procedural"],
        core: ".vanta",
      },
      steps: [
        {
          title: "Persist",
          body: "The application saves context worth keeping beyond the current session.",
          detail: "From a session into persistent storage.",
        },
        {
          title: "Retrieve",
          body: "Hybrid retrieval finds stored context relevant to the application's next request.",
          detail: "From stored context into a useful selection.",
        },
        {
          title: "Reuse",
          body: "The application supplies that context to a later interaction with the model.",
          detail: "Across sessions, under application control.",
        },
      ],
      note: "The application decides what to store and what to pass to the model. Persistent storage is not a claim that an agent autonomously learns or verifies its answers.",
    },
    fit: {
      title: "A building block, not a hosted dependency.",
      items: [
        {
          title: "An agent returning to a task",
          body: "Keep relevant context available after a session ends, rather than relying only on the current conversation.",
        },
        {
          title: "Retrieval inside an application",
          body: "Use embedded memory as one component in your own agent workflow. The model and orchestration remain your choice.",
        },
        {
          title: "Local-first development",
          body: "Work without making a cloud deployment a requirement for persistent memory.",
        },
      ],
    },
    facts: {
      title: "The concrete facts.",
      rows: [
        { term: "Core", detail: "Rust" },
        { term: "Bindings", detail: "Python and TypeScript, documented in the repository" },
        { term: "Retrieval", detail: "Hybrid retrieval" },
        { term: "Operation", detail: "Embedded and local-first; no cloud service required" },
        { term: "Core license", detail: "Apache-2.0" },
      ],
      boundary: "The repository is the source of truth for supported behavior and current limitations. This overview does not promise compatibility with every model, framework or workload.",
    },
    start: {
      title: "Start with the source.",
      body: "Use the real README for installation and usage. We link to the maintained instructions instead of reproducing an API snippet that can drift.",
      docsAction: "Installation and documentation",
      codeAction: "Browse the repository",
      question: "Have a question about the project?",
    },
  },
  about: {
    title: "Build what belongs around the model.",
    description: "NEGENT MIND is an independent lab building local-first trust infrastructure for agentic work. We start with persistent memory and label verification and provenance as research, not product promises.",
    mission: {
      title: "Models are not complete agents.",
      body: "Making agent work automatable, delegable, auditable, and safe requires infrastructure as well as models. Our work is to build useful pieces of that surrounding system, as independent projects that can stand on their own.",
      boundary: "We are not a model provider. Nor are we announcing an integrated platform or product suite.",
    },
    principles: {
      title: "A few constraints worth keeping.",
      items: [
        { title: "Local-first", body: "Do not make a remote service a prerequisite when a capability can live with the application." },
        { title: "Evidence before marketing", body: "Prefer inspectable code, written limitations and reproducible reports to unsupported claims." },
        { title: "Independent, composable pieces", body: "A project should have a clear purpose without requiring the rest of a future ecosystem." },
        { title: "Transparent open-core", body: "Make licensing boundaries explicit. VantaDB's core is Apache-2.0; a project name is not a substitute for its license." },
        { title: "Written collaboration", body: "Keep decisions and technical context understandable to someone who was not in the conversation." },
      ],
    },
    vision: {
      title: "Research directions. Not shipped software.",
      description: "Session verification and provenance are research directions for making agent work inspectable. They are not announced products, and no date is promised.",
      note: "The active project is VantaDB. No integrated platform or product suite is announced.",
    },
    founder: {
      title: "Small enough to name the maintainer.",
      name: "Eros",
      role: "Founder and maintainer",
      body: "NEGENT MIND is currently an independent lab, not yet incorporated. Eros maintains the work; contributions and technical conversations happen through GitHub.",
      action: "Eros on GitHub",
    },
    invitation: {
      title: "The direction is broad. The next change should not be.",
      body: "Choose a concrete part of the work, explain the problem and help make it clearer or more useful.",
      action: "Contribute to the work",
    },
  },
  contribute: {
    title: "Useful work starts small.",
    description: "A clearer explanation, a reproducible failure, a scoped code change. Pick one concrete thing and leave enough context for someone else to follow it.",
    pathsTitle: "Three ways to help.",
    paths: [
      {
        id: "docs",
        title: "Improve the documentation",
        body: "Find the paragraph that stopped you. Explain what you expected to understand and propose a more precise example or explanation.",
        evidence: "Include the page, the confusing passage and the correction.",
        action: "Open the VantaDB README",
      },
      {
        id: "bugs",
        title: "Report a reproducible bug",
        body: "Reduce the failure to the smallest useful case. Describe what happened and what you expected instead.",
        evidence: "Include the environment, version and steps needed to reproduce it.",
        action: "Browse the open issues",
      },
      {
        id: "code",
        title: "Contribute scoped code",
        body: "Start from a clear issue or discuss the change first. Keep the pull request focused, explain the trade-offs and include relevant tests.",
        evidence: "Show why the change works, not just that the code was generated.",
        action: "Read the contribution guide",
      },
    ],
    expectations: {
      title: "Understand what you submit.",
      body: "Quality comes from explanation, tests and evidence. If you use AI to help write a contribution, you are still responsible for understanding the result, reviewing it and being able to explain its behavior.",
      note: "Read the contribution guide before opening a pull request. A small, well-explained change is easier to review than an unrelated bundle of fixes.",
    },
    conversation: {
      title: "A question is a valid starting point.",
      body: "Use GitHub Discussions for questions and an initial conversation about a possible contribution. Check the support guide when deciding where a request belongs.",
      support: "Read the support guide",
    },
    safety: {
      title: "Keep collaboration safe.",
      conductTitle: "People",
      conductBody: "Our code of conduct sets expectations for participation. Read it before joining the conversation.",
      conductAction: "Code of conduct",
      securityTitle: "Security",
      securityBody: "Read the security policy before disclosing a possible vulnerability publicly. Follow the reporting instructions in that policy.",
      securityAction: "Security policy",
    },
    faqTitle: "Before you open a pull request.",
    faq: [
      {
        question: "Do I need to contribute code?",
        answer: "No. Documentation corrections and reproducible bug reports are valuable contributions. Choose a concrete issue and provide enough context for someone else to act on it.",
      },
      {
        question: "Can I submit AI-assisted work?",
        answer: "You must understand, review and take responsibility for everything you submit. Include the tests and explanation required by the contribution guide; generated code is not evidence that a change is correct.",
      },
      {
        question: "Can I build a future research direction?",
        answer: "Research directions are not active repositories or a ready-made issue list. Start with the existing projects and discuss a scoped proposal before committing to a large implementation.",
      },
    ],
    closing: {
      title: "Bring the next concrete change.",
      body: "The contribution guide explains the workflow; Discussions is where a question becomes a plan.",
      note: "Prefer a task that is already queued?",
    },
  },
  gallery: {
    title: "The Orbital component room.",
    description: "Development only. Real components, shared tokens and interactive states. This route is excluded from the public sitemap.",
    brand: "Wordmark and symbol",
    type: "Type and reading hierarchy",
    typeSample: "Infrastructure around the model.",
    bodySample: "IBM Plex Sans carries the headings and the interface. Source Serif 4 carries the explanation. Monospace is reserved for actual technical identifiers.",
    neutrals: "Carbon and silver",
    spectrum: "Expressive spectrum",
    surfaces: "Surfaces",
    surface: "Surface",
    raised: "Raised",
    spectrumSurface: "Spectrum",
    actions: "Actions and interaction states",
    actionsNote: "Hover and keyboard-focus these real links. Disabled is shown as a non-interactive control, never a dead link.",
    primary: "Primary",
    secondary: "Secondary",
    text: "Text link",
    disabled: "Unavailable",
    status: "Project states",
    cards: "Project compositions",
    faq: "Disclosure",
    motion: "Motion preferences",
    motionActive: "Animation is allowed.",
    motionPaused: "Animation is paused.",
    motionReduced: "The operating system requests reduced motion.",
    motionUnknown: "Animation stays off until preferences are known.",
    artwork: "Open the artwork renderer",
    liveScene: "Live scene",
    demos: "Scenes / live demos",
    demosNote:
      "Real mounts at fixed dimensions. Canvases only run inside the viewport and every piece honors the site's motion preference.",
    demosHeadings: "Animated headings",
    demosHeadingsNote:
      "The same phrase through all four entrance effects. Title face by default; the transition lab can switch it to Orbital Display.",
    demosFields: "Ambient fields",
    demosBands: "Transition bands",
    demosInstruments: "Instruments and plates",
    demosComposed: "Page compositions",
    demosComposedNote:
      "These pieces mount inside the home style scope, exactly as they do in production.",
    demosUi: "Product primitives",
    uiCardTitle: "Product card",
    uiCardNote:
      "Card, Label, Input and an enabled Button — shadcn primitives without the Orbital layer.",
    uiField: "Email",
    uiPlaceholder: "name@domain.dev",
    uiSubmit: "Send",
    external: "Adapted external pieces",
    externalNote:
      "Stock from the React Bits and Aceternity registries, retokenized to --nm2-* and wired to the site motion gate. Library only — none of it is mounted in production routes yet.",
    externalText: "Text animations",
    externalScenes: "Backgrounds and surfaces",
    branding: "Brand assets",
    brandingNote:
      "Canonical files served from /brand plus the app icon set. Dimensions are each asset's intrinsic size; the GIFs are copied from github-profile/profile for inspection only.",
    inventory: "Component inventory",
    inventoryNote:
      "Live audit of the internal library. “In use” lists the routes or mounted components that import each piece; “library” marks stock without a live consumer.",
    inUse: "In use",
    libraryOnly: "Library",
    usedInLabel: "Mounted by",
    catLayout: "Layout",
    catChrome: "Chrome & motion",
    catContent: "Content",
    catScenes: "Scenes & canvas",
    catLegacy: "Legacy v1",
    catUi: "shadcn primitives",
    pieces: "pieces",
  },
};

/** Strings remain widened: translated copy must match structure, not EN literals. */
export type SiteCopy = typeof en;
