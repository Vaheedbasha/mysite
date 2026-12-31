/* ==========================================================================
   SITE CONTENT: the one file to edit for text, projects and contact details.
   The page HTML is generated from this at build time (see src/render.js),
   so Google and visitors without JavaScript get everything too.
   ========================================================================== */

export const SITE = {
  url: "https://vaheed.vercel.app", // no trailing slash. Also update public/robots.txt and sitemap.xml

  name: "Vaheed Basha",
  email: "vaheedbasha882@gmail.com",
  whatsapp: "919550926882",
  whatsappText: "Hi Vaheed, I'd like to discuss a website project.",
  linkedin: "https://www.linkedin.com/in/vaheed-basha/",
  github: "https://github.com/Vaheedbasha",
  googleVerification: "V3R9T2NcTMjWA-oSXJix97oXnZlZEwcn1emcCI4qt4I", // proves to Google Search Console that you own the site. Do not remove

  title: "Vaheed Basha | Web Developer in India for Business Websites & Web Apps",
  description:
    "Independent web developer in India. I design, build and look after fast, mobile-first websites and custom web apps that help businesses get more enquiries.",

  hero: {
    lead: ["Independent", "Web Developer"],
    roles: ["Web Experience Creator", "Full-Stack Developer", "Product Builder"], // take turns after the "&"
    text: "Building digital experiences with clarity, craft and purpose.",
    quote: "I design and develop responsive business websites and practical web applications that help businesses establish their online presence and operate more effectively.",
  },

  /* ---------------------------------------------------------------------
     Currently working on: a slim strip above the live projects.
     Set to null to hide it. Screenshots must only show made-up data.
     --------------------------------------------------------------------- */
  current: {
    slug: "vasavi-stores",
    name: "Vasavi Pipes Stores Management",
    kind: "Inventory system",
    stack: "PHP, Laravel, Livewire, Tailwind CSS, MariaDB",
    summary: "A web app for a pipe factory’s stores: what came in, which machine used it, and what is left.",
    case: [
      ["The problem", "On spreadsheets, stock can go negative, entries get changed later, and nobody can say who issued what to which machine."],
      ["What I’m building", "Every receipt and issue is a posted entry. Mistakes are reversed with a reason, never deleted, so the stock and its value can always be traced."],
      ["Who sees what", "Stores operators work with quantities only. Admins approve new items and see costs and reports."],
    ],
  },

  /* ---------------------------------------------------------------------
     Projects
     status: "Live" -> carousel. "Demo" -> large app card, with `points` and a
     closer screenshot named <slug>-close.webp. Anything else -> slim row below the apps.
     case:  optional. Adds a case study window. Only write what is true.
     --------------------------------------------------------------------- */
  projects: [
    {
      slug: "urban-club",
      name: "Urban Club Relocation",
      kind: "Business website",
      status: "Live",
      url: "https://urbanclubpackersandmovers.in/",
      linkLabel: "Visit site",
      summary: "A relocation company’s front door, with clear services and an enquiry path that is never more than a tap away.",
      stack: "HTML, CSS, JavaScript, PHP, SEO",
      case: [
        ["The problem", "The business was competing with large aggregators and needed to look credible on a phone, where most of its customers arrive."],
        ["What I built", "A fast, mobile-first site with dedicated moving and packing sections, visible call and WhatsApp actions, and an enquiry form that reaches the owner directly."],
        ["The result", "The site is now the company’s day-to-day front door for local enquiries, and the owner has one clear link to share."],
      ],
    },
    {
      slug: "move-express",
      name: "Move Express Packers",
      kind: "Moving and packing",
      summary: "Built around the questions customers ask first: what is covered, how pricing works and how to book.",
      status: "Live",
      url: "https://movexpresspacker.in/",
      linkLabel: "Visit site",
      stack: "HTML, CSS, JavaScript, PHP, SEO",
      case: [
        ["The problem", "A newer moving business needed a professional presence that could earn trust against older local competitors."],
        ["What I built", "A clean site with service coverage, a simple quote request, and phone and WhatsApp actions that stay reachable while scrolling."],
        ["The result", "Enquiries arrive in one inbox with the customer’s details already filled in, so the first reply needs no back-and-forth."],
      ],
    },
    {
      slug: "trust-line",
      name: "Trust Line Cargo",
      kind: "Cargo transport",
      summary: "Household shifting, office moves and cargo transport, each explained in its own clear section.",
      status: "Live",
      url: "https://trustlinecargopackersandmovers.in/",
      linkLabel: "Visit site",
      stack: "HTML, CSS, JavaScript, PHP, SEO",
      case: [
        ["The problem", "Several services were explained on one long page, which made the business look smaller than it is."],
        ["What I built", "A site that separates each service, repeats the enquiry actions in sensible places and keeps the writing short."],
        ["The result", "Visitors reach the service they need in a couple of taps, and the site is easy to update as services grow."],
      ],
    },
    {
      slug: "brillify",
      name: "Brillify Packers and Movers",
      kind: "Moving and packing",
      summary: "A Gandhinagar moving company’s site, with a quote form on the first screen and a page for each service.",
      status: "Live",
      url: "https://brillifypackers.in/",
      linkLabel: "Visit site",
    },
    {
      slug: "cool-logistics",
      name: "Cool Logistics",
      kind: "Logistics",
      summary: "A packers and movers site focused on quick enquiries and clear service coverage.",
      status: "Live",
      url: "https://coollogisticspackers.in/",
      linkLabel: "Visit site",
    },
    {
      slug: "shiftezy",
      name: "ShiftEzy",
      kind: "Moving and packing",
      summary: "A relocation brand with a light, modern feel and a simple path to a quote.",
      status: "Live",
      url: "https://shiftezy.in/",
      linkLabel: "Visit site",
    },
    {
      slug: "shiv-transport",
      name: "Shiv Transport",
      kind: "Transport",
      summary: "A transport and packing site made for straightforward browsing on mobile.",
      status: "Live",
      url: "https://www.shivtransportpackers.in/",
      linkLabel: "Visit site",
    },
    {
      slug: "coachdesk",
      name: "CoachDesk",
      kind: "Web app",
      status: "Demo",
      url: "https://aqua-louse-772157.hostingersite.com/",
      linkLabel: "Open demo",
      summary: "A coaching centre’s registers, moved into one app: students, batches, attendance, fees and receipts.",
      points: ["Attendance in a tap", "Part payments tracked", "Numbered receipts"],
      stack: "HTML, CSS, JavaScript, PHP, MySQL",
      case: [
        ["The problem", "Coaching centres often run on paper registers, so attendance, dues and receipts end up in different places."],
        ["What I built", "One app where a whole class is marked present in a tap, partial fee payments are tracked, and every receipt is numbered and shows the balance due."],
        ["Who sees what", "Teachers get the day-to-day tools. Only the owner manages staff, plans and billing."],
      ],
    },
    {
      slug: "freshsupply",
      name: "FreshSupply",
      kind: "Ordering app",
      status: "Demo",
      url: "https://lavenderblush-barracuda-324357.hostingersite.com/",
      linkLabel: "Open demo",
      summary: "Wholesale vegetable ordering for hotels, restaurants and homes, from today’s prices to checkout.",
      points: ["Today’s prices", "English, Hindi and Telugu", "Order tracking"],
      stack: "HTML, CSS, JavaScript, PHP, MySQL",
      case: [
        ["The problem", "Buying vegetables in bulk usually means an early market trip or a long phone call."],
        ["What I built", "A single ordering screen with current prices, quick quantity buttons and a running order summary, followed by checkout and order tracking."],
        ["Made for daily use", "It works in English, Hindi and Telugu, and customers can still look around when they are offline."],
      ],
    },
    {
      slug: "easy-shift",
      name: "Easy Shift Relocations",
      kind: "Relocation",
      summary: "Finished and delivered to the owner, now waiting for its own domain before launch.",
      status: "Launching soon",
      url: "https://darkred-albatross-330697.hostingersite.com/",
      linkLabel: "Preview site",
    },
  ],

  /* Each service has a matching 3D object, in this order (src/scene.js). */
  services: [
    {
      title: "Business websites",
      text: "Mobile-first sites that explain what you do quickly and make it easy to call, message or book.",
      points: "Call and WhatsApp actions, enquiry forms, local SEO, domain and SSL setup",
    },
    {
      title: "Web apps and portals",
      text: "Custom tools that replace registers and messy spreadsheets with one place to run the work.",
      points: "PHP and MySQL, admin dashboards, staff roles, records and reports",
    },
    {
      title: "Interface design",
      text: "Clear screens designed for touch first, so customers and staff know what to do next.",
      points: "Page structure, readable type, simple flows, testing on real phones",
    },
    {
      title: "Speed, SEO and care",
      text: "Faster loading, a better technical base for search, and a developer you can reach directly after launch.",
      points: "Core Web Vitals, search metadata, updates, ongoing maintenance",
    },
  ],

  process: [
    { title: "Understand", text: "We talk through your business, your customers and what the site has to achieve." },
    { title: "Plan the design", text: "I map out the pages and show you a clear, mobile-first design to review." },
    { title: "Build", text: "I write clean, lightweight code and test it on real phones." },
    { title: "Launch", text: "Domain, SSL, forms and search setup are all checked before the site goes live." },
    { title: "Look after it", text: "You can still reach me directly for updates, new features and maintenance." },
  ],

  about: {
    heading: "One person, from the first call to launch day.",
    text: [
      "I studied Computer Science, Mathematics and Electronics (B.Sc.), and I now build websites and web apps for businesses across India.",
      "You deal with me directly. I handle the design, the code, the database, hosting and technical SEO, so nothing gets lost between teams.",
    ],
    skills: [ // [group, [icon in src/icons.js, label], ...]
      ["Front end", ["html5", "HTML"], ["css3", "CSS"], ["javascript", "JavaScript"]],
      ["Back end", ["php", "PHP"], ["mysql", "MySQL"]],
      ["Launch", ["hosting", "Hosting"], ["domains", "Domains"], ["deployment", "Deployment"], ["seo", "SEO"]],
    ],
    learning: "Python and automation",
  },
};
