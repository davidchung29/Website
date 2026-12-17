// This file contains data specifically for display on the pages
// (may differ from chat.js which has more detailed info)

export const workExperience = [
  {
    org: "Figma",
    logo: "/assets/logos/figma.svg",
    logoClass: "figma-logo",
    role: "Software Engineer Intern",
    desc: "ML/Evals for Editor and Product for Code Layers",
    date: "Summer 2026",
    companyUrl: "https://www.figma.com/blog/introducing-code-layers/",
    // Opens the bento modal instead of expanding inline
    modal: true,
    // Each entry is one scroll view inside the modal: media on the left,
    // project copy on the right.
    modalViews: [
      {
        media: {
          type: "youtube",
          // youtube.com/embed + start seconds; the watch URL cannot be framed.
          // muted=1 is required — browsers block autoplay with sound.
          src: "https://www.youtube.com/embed/2ZCc4k_IV5w?start=983&autoplay=1&mute=1&rel=0"
        },
        heading: "Code Layers (Product)",
        description: "Worked on the Editor screen for Figma Make, including device frame support, information bar, and on canvas interactions. Ramped to 100% in prod, shipped in 3 weeks."
      },
      {
        // bg matches the X dark-theme card (#15202B) so the cropped-border
        // card blends into the slide behind it
        media: {
          type: "tweet",
          src: "https://x.com/figma/status/2082913429765968109",
          bg: "#15202B"
        },
        heading: "Make Direct Manipulation (ML)",
        description: "Built an ML repository classifier for web apps, allowing for faster agent turns for Direct Manipulation edits in Figma Make, dropped -11% p50 and -57% p95. Ramped to 100%, 8 weeks from design to shipping."
      }
    ],
    expandableLinks: [
      { text: "Keynote Demo", url: "https://www.youtube.com/live/2ZCc4k_IV5w?si=w_6-dS3iRNfnXWTF&t=983" },
      { text: "Team", url: "https://www.figma.com/blog/introducing-code-layers/" }
    ]
  },
  {
    org: "Amazon",
    logo: "/assets/logos/amazon.svg",
    logoClass: "",
    role: "Software Engineer Intern",
    desc: "Built scalable backend systems for digital payments team",
    date: "Summer 2025",
    companyUrl: "https://www.amazon.com",
    modal: true,
    modalViews: [
      {
        // Self-hosted animated tile: a fixed 1000x1000 stage, scaled to fit.
        // bg matches the stage's own background so the whole media panel
        // reads as one seamless surface
        media: {
          type: "frame",
          src: "/assets/projects/matrix/ingest-tile.html",
          width: 1000,
          height: 1000,
          bg: "#3D6BFF"
        },
        heading: "Matrix",
        description: "Built an OpenSearch data warehouse and zero-ETL ingestion pipelines for the Digital Payments team. All payment logs are now stored there. Ramped to 100% in prod across 3 regions and cut query times by 14x."
      }
    ],
    expandableLinks: []
  }
];

export const educationExperience = [
  {
    org: "Carnegie Mellon University",
    logo: "/assets/logos/cmu.svg",
    logoClass: "cmu-logo",
    role: "B.S. in Computer Science and Information Systems",
    // Modal subtitle variant: the programs link out; rows keep plain text
    modalRole:
      "B.S. in [Computer Science](https://csd.cmu.edu/academics/bachelors/overview) and [Information Systems](https://www.cmu.edu/information-systems/)",
    desc: "B.S. in Computer Science and Information Systems",
    date: "Fall 2024 - Present",
    companyUrl: "https://www.cmu.edu/",
    modal: true,
    modalViews: [
      {
        // The tile artwork's own ground is CMU red (#C41230), so the whole
        // panel takes the same and the art reads as one surface
        media: { type: "image", src: "/assets/logos/cmu-tile.png", bg: "#C41230" },
        copy: [
          {
            heading: "Classes",
            // SCS courses link to their own homepages; the rest to the
            // university course catalog entry
            description:
              "[15210 Parallel Data Structures and Algorithms](https://www.cs.cmu.edu/~15210/)\n" +
              "[15213 Computer Systems](https://www.cs.cmu.edu/~213/)\n" +
              "[15251 Theoretical CS](https://www.cs.cmu.edu/~15251/)\n" +
              "[15150 Functional Programming](https://www.cs.cmu.edu/~15150/)\n" +
              "[15122 Imperative Programming](https://www.cs.cmu.edu/~15122/)\n" +
              "[10301 Machine Learning](https://coursecatalog.web.cmu.edu/search/?P=10-301)\n" +
              "[21127 Discrete Math](https://coursecatalog.web.cmu.edu/search/?P=21-127)\n" +
              "[36218 Probability for CS](https://coursecatalog.web.cmu.edu/search/?P=36-218)\n" +
              "-\n" +
              "[67272 Application Development](https://coursecatalog.web.cmu.edu/search/?P=67-272)\n" +
              "[67262 Database Design](https://coursecatalog.web.cmu.edu/search/?P=67-262)"
          },
          {
            heading: "Activities",
            description: "[Alpha Kappa Psi](https://cmuakpsi.squarespace.com/)"
          }
        ]
      }
    ],
    expandableLinks: []
  }
];

export const researchExperience = [
  {
    org: "CMU Generative Creativity Lab",
    logo: "/assets/logos/gclef.png",
    logoClass: "gclef-logo",
    role: "Research Intern",
    desc: "Generative model development for creative tasks",
    date: "Spring 2026",
    companyUrl: "https://gclef-cmu.org/",
    modal: true,
    modalViews: [
      {
        // bg matches the site's own body background (#fafcfc) so the frame,
        // its inset ring, and the page read as one seamless surface
        // pageHeight: the site's full height at the 1100px embed viewport
        // (measured headless), so the whole page scrolls inside our wrapper
        media: { type: "page", src: "https://yewon-kim.com/decomposer/", bg: "#fafcfc", pageHeight: 5850 },
        heading: "Decomposer (ICLR 2027)",
        description: "Worked on post-compilation framework for decompiling music. Specifically in taking multi-track MIDI inputs and outputting Strudel, a JS-based music programming language. Produced higher faithfulness and frontier LLMs and higher readability than a heuristic converter"
      },
      {
        // Self-hosted page images rather than a framed PDF: the pages are ours,
        // so scrolling and clicks behave normally instead of being shielded.
        media: {
          type: "paper",
          pages: 14,
          path: "/assets/papers/decomposer/page-"
        }
        // No heading or description: both views are the same project, so the
        // copy panel shows one block covering the site and the paper alike.
      }
    ],
    // Rendered above the links; the entry with no url is shown bold, unlinked
    authors: [
      { name: "Yewon Kim", url: "https://scholar.google.com/citations?user=JkSutBwAAAAJ&hl=en" },
      { name: "Apurva Gandhi", url: "https://scholar.google.com/citations?user=elzCF8sAAAAJ&hl=en" },
      // self keeps the bold subject styling while linking out
      { name: "David Chung", url: "https://scholar.google.com/citations?hl=en&user=84tMXwIAAAAJ&view_op=list_works&gmla=AD5itAogPYo1T1njbZB2BMyhco6UPYmkE-zFw-uW76g-Zzf9exXwVrd_Y1iuUU7qM08qJhw7qgDQkUJBmo0nKcr-i1IBV-9Dlz0g3aEOpYhqWhTsztDsxXgpxDXP", self: true },
      { name: "Graham Neubig", url: "https://scholar.google.com/citations?user=wlosgkoAAAAJ&hl=en" },
      { name: "Chris Donahue", url: "https://scholar.google.com/citations?user=MgzHAPQAAAAJ&hl=en" }
    ],
    expandableLinks: [
      { text: "Paper", url: "https://arxiv.org/abs/2607.01849" },
      { text: "Website", url: "https://yewon-kim.com/decomposer/" },
      { text: "Lab", url: "https://gclef-cmu.org/" }
    ]
  },
  {
    org: "University of Pittsburgh Medical Center",
    logo: "/assets/logos/upmc.png",
    logoClass: "upmc-logo",
    role: "Research Engineer",
    desc: "Developing Multimodal VLMs for Resuscitation in ICUs",
    date: "Spring 2026",
    companyUrl: "https://www.upmc.com/",
    modal: true,
    modalViews: [
      {
        media: {
          type: "paper",
          pages: 1,
          path: "/assets/papers/cpr-safar/page-"
        },
        heading: "CPR Sandbox",
        description: "Building a multi-cam VLM pipeline scoring CPR quality from 3 GoPros, applying pose estimation and SAM 3D to reconstruct hand placement and compression form in 3D. Supported by Meta's [Project Aria](https://www.projectaria.com/) research platform and presented at the 2026 Safar Symposium."
      }
    ],
    expandableLinks: [
      { text: "Abstract [Presented @ Safar Symposium]", url: "https://www.safar.pitt.edu/wp-content/uploads/2026/04/2026-TRD-ABSTRACT-BOOKLET-final-v2.pdf" }
    ]
  },
  {
    org: "UCR CONPAM Lab",
    logo: "/assets/logos/ucr.png",
    logoClass: "ucr-logo",
    role: "Research Intern",
    desc: "Eye-tracking to neurological attention span using computer vision",
    date: "Summer 2024",
    companyUrl: "https://memory.ucr.edu/",
    expandableLinks: [
      { text: "Lab", url: "https://memory.ucr.edu/" }
    ]
  }
];

export const otherExperience = [
  {
    org: "Felicis",
    logo: "/assets/logos/felicis.svg",
    logoClass: "felicis-logo",
    role: "VC Fellow",
    desc: "1 of 13 fellows, worked with partners to support founders",
    date: "Spring 2026",
    companyUrl: "https://www.felicis.com/fellows",
    modal: true,
    modalViews: [
      {
        // LinkedIn's embed is a fixed-size iframe, scaled to fit the tile.
        // Height matches the card's measured content height (not LinkedIn's
        // suggested 627): the card's grey bottom border then lands on the
        // frame edge, where the clip crops it along with the side borders.
        media: {
          type: "linkedin",
          src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7416524531491713042?collapsed=1",
          width: 504,
          height: 606
        },
        heading: "VC Fellows 2026",
        description: "1 of 13 fellows selected. Worked alongside partners to source and support early-stage founders."
      }
      // No felicis.com/fellows view: the site sends
      // `frame-ancestors 'self'`, so a browser refuses to embed it and the
      // slide would render blank. The header's "About Fellowship" link already
      // points there.
    ],
    expandableLinks: [
      { text: "About Fellowship", url: "https://www.felicis.com/fellows" }
    ]
  }
];

export const projectsDisplay = [
  {
    name: "VLM Sandbox",
    awards: "Safar Resuscitation Symposium",
    desc: "Multi-view VLM pipeline scoring CPR quality from 3 GoPros using pose tracking and SAM 3D",
    date: "Spring 2026",
    thumbnail: "/assets/projects/vlm-sandbox/demo.gif",
    oneliner: "Multi-view VLM pipeline scoring CPR quality from 3 GoPros using pose tracking and SAM 3D",
    githubUrl: "",
    demoUrl: "",
    projectKey: "vlm-sandbox"
  },
  {
    name: "Haven",
    awards: "#1 YC, #1 Fetch.ai, #1 LiveKit @ CalHacks",
    desc: "Multi-agent hospital command center. 1/700+ teams",
    date: "Oct 2025",
    thumbnail: "/assets/projects/haven/Haven AI Chat.gif",
    oneliner: "Multi-agent hospital command center. 1/700+ teams",
    githubUrl: "https://github.com/scrappydevs/haven",
    demoUrl: "https://devpost.com/software/haven-536r1q",
    projectKey: "haven"
  },
  {
    name: "Healthier",
    awards: "#2 @ NexHacks",
    desc: "AI-powered elderly care with pill scanning, voice journaling, and 3D tracking. 2/300 teams",
    date: "Jan 2026",
    thumbnail: "/assets/projects/nexhacks/demo.gif",
    oneliner: "AI-powered elderly care with pill scanning, voice journaling, and 3D tracking. 2/300 teams",
    githubUrl: "https://github.com/scrappydevs/healthier",
    demoUrl: "https://devpost.com/software/healthier-w0baus",
    projectKey: "healthier"
  },
  {
    name: "Medicly",
    awards: "#1 @ HackCMU",
    desc: "Converts smartphone video into clinician-ready findings. 1/250+ teams. Presented at Palantir",
    date: "Sep 2025",
    thumbnail: "/assets/projects/medicly/medicly demo.gif",
    oneliner: "Converts smartphone video into clinician-ready findings. 1/250+ teams. Presented at Palantir.",
    githubUrl: "https://github.com/scrappydevs/medicly",
    demoUrl: "https://yummy-ideas-956789.framer.app/",
    projectKey: "medicly"
  },
  {
    name: "Yumi",
    awards: "#3 @ HackHarvard",
    desc: "Social food network with AI-powered recommendations. 3/180+ teams",
    date: "Oct 2025",
    thumbnail: "/assets/projects/yumi/full demo yumi.gif",
    oneliner: "Social food network with AI-powered recommendations. 3/180+ teams",
    githubUrl: "https://github.com/scrappydevs/Yumi",
    demoUrl: "https://devpost.com/software/yumi",
    projectKey: "yumi"
  }
];
