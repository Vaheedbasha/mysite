/* Turns src/config.js into HTML at build time. */
import { SITE } from "./config.js";
import { icon } from "./icons.js";
import { craft, stepArt } from "./visuals.js";
import { WORD_WIDTH, letterPaths } from "./letters.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wa = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappText)}`;
const ext = 'target="_blank" rel="noopener"';
const newTab = '<span class="sr">(opens in a new tab)</span>';

const shot = (p, sizes, alt = "", file = p.slug) =>
  `<img src="/images/projects/${file}-800.webp" srcset="/images/projects/${file}-800.webp 800w, /images/projects/${file}.webp 1600w" sizes="${sizes}" width="1600" height="1000" loading="lazy" decoding="async" alt="${esc(alt)}">`;

const nav = [["Work", "work"], ["Services", "services"], ["Process", "process"], ["About", "about"], ["Contact", "contact"]];
const navLinks = nav.map(([label, id]) => `<a href="#${id}">${label}</a>`).join("");
const count = (test) => String(SITE.projects.filter(test).length).padStart(2, "0");
const isDemo = (p) => p.status === "Demo";
const isLive = (p) => p.status === "Live";
const themeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/></g></svg>';
const arrow = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

// A slide's starting place in the carousel arc, so the first paint is already right.
const arc = (p) => {
  const n = SITE.projects.filter(isLive).length;
  const i = SITE.projects.filter(isLive).indexOf(p);
  const o = i >= n / 2 ? i - n : i;
  return `--o:${o};--far:${Math.abs(o)};z-index:${1000 - Math.abs(o) * 100}`;
};
const card = (p) => `
<li class="slide" style="${arc(p)}"><article class="card" data-tilt>
  <div class="shot"${p.case ? ` data-case="${p.slug}"` : ""}>${shot(p, "(min-width: 1000px) 560px, 76vw", `${p.name} home page`)}<span class="status">${esc(p.status)}</span></div>
  <div class="card-text">
    <p class="kind">${esc(p.kind)}</p>
    <h3>${esc(p.name)}</h3>
    <p>${esc(p.summary)}</p>
    <div class="actions">${p.case ? `<button class="pill" type="button" data-case="${p.slug}">Case study<span class="sr">: ${esc(p.name)}</span></button>` : ""}<a class="text-link" href="${esc(p.url)}" ${ext}>${esc(p.linkLabel)}${arrow}${newTab}</a></div>
  </div>
</article><i class="shade"></i></li>`;

// Demo apps: a large card with a closer screenshot
const appCard = (p) => `
<li class="item"><article class="card app" data-tilt>
  <div class="shot" data-case="${p.slug}">${shot(p, "(min-width: 1000px) 620px, 92vw", `${p.name} in use`, `${p.slug}-close`)}</div>
  <div class="card-text">
    <p class="kind">${esc(p.kind)}</p>
    <h3>${esc(p.name)}</h3>
    <p>${esc(p.summary)}</p>
    <ul class="ticks">${p.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    <div class="actions"><a class="btn" href="${esc(p.url)}" ${ext}>${esc(p.linkLabel)}<span class="sr">: ${esc(p.name)}</span>${newTab}</a><button class="pill" type="button" data-case="${p.slug}">Case study<span class="sr">: ${esc(p.name)}</span></button></div>
  </div>
</article></li>`;

// Anything not live yet: one slim row
const soonRow = (p) => `
<li><a class="soon" href="${esc(p.url)}" ${ext}>
  ${shot(p, "160px")}
  <span class="soon-text"><b>${esc(p.name)}</b><span>${esc(p.summary)}</span></span>
  <span class="soon-status">${esc(p.status)}</span>
  <span class="text-link">${esc(p.linkLabel)}${arrow}${newTab}</span>
</a></li>`;

// Work in progress: a slim strip above the live projects
const nowStrip = (p) => `
<section class="now" id="now" aria-labelledby="now-title"><div class="wrap"><article class="card">
  <div class="shot" data-case="${p.slug}">${shot(p, "(min-width: 640px) 220px, 92vw", `${p.name} dashboard with sample data`)}</div>
  <div class="now-text">
    <p class="kind">Currently working on</p>
    <h2 id="now-title">${esc(p.name)}</h2>
    <p>${esc(p.summary)}</p>
  </div>
  <button class="pill" type="button" data-case="${p.slug}">See details<span class="sr">: ${esc(p.name)}</span></button>
</article></div></section>`;

const caseStudy = (p) => `
<dialog class="case" id="case-${p.slug}" aria-labelledby="case-title-${p.slug}">
  <div class="case-body">
    <button class="case-close" type="button" data-close aria-label="Close case study"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
    <div class="case-shot">${shot(p, "(min-width: 760px) 304px, 88px", `${p.name} home screen`)}</div>
    <div class="case-intro">
    <p class="kind">${esc(p.kind)}</p>
    <h2 id="case-title-${p.slug}">${esc(p.name)}</h2>
    <div class="actions">${p.url ? `<a class="btn" href="${esc(p.url)}" ${ext}>${esc(p.linkLabel)}${newTab}</a>` : ""}<a class="${p.url ? "text-link" : "btn"}" href="#contact" data-close>Start something similar</a></div>
    </div>
    <dl>${p.case.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}<div><dt>Built with</dt><dd>${esc(p.stack)}</dd></div></dl>
  </div>
</dialog>`;

const live = SITE.projects.filter(isLive);

const service = (s) => `
<li class="card service" data-tilt data-object>
  <div class="object-slot" aria-hidden="true"></div>
  <h3>${esc(s.title)}</h3>
  <p>${esc(s.text)}</p>
  <p class="points">${esc(s.points)}</p>
</li>`;

const cases = [SITE.current, ...SITE.projects].filter((p) => p?.case);
const { hero, about } = SITE;

export const renderBody = () => `
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap">
  <a class="logo" href="#top" aria-label="Vaheed, back to top">VAHEED<i>.</i></a>
  <nav class="nav" aria-label="Main">${navLinks}</nav>
  <div class="tools">
    <button class="theme" type="button" aria-label="Light mode" aria-pressed="false">${themeIcon}</button>
    <a class="pill" href="#contact">Let’s talk</a>
    <button class="menu-btn" type="button" popovertarget="menu">Menu</button>
  </div>
  <nav class="menu" id="menu" popover aria-label="Mobile">${navLinks}</nav>
</div></header>

<main id="main">
  <section class="hero" id="top">
    <div class="wrap hero-grid">
      <div class="intro">
        <h1><span class="sr">Vaheed Basha, </span>${hero.lead.map(esc).join(" <br>")} <br><span class="sr">and ${esc(hero.roles[0])}</span><span class="roles" aria-hidden="true">${hero.roles.map((r, i) => `<em${i ? "" : ' class="is-on"'}><b>&amp;</b> ${esc(r)}</em>`).join("")}</span></h1>
        <p class="tagline">${esc(hero.text)}</p>
        <a class="btn" href="#work">Explore work</a>
      </div>
      <div class="figure">
        <div class="halo" aria-hidden="true"></div>
        <picture><source type="image/avif" srcset="/images/portrait-640.avif 640w, /images/portrait-1091.avif 1091w" sizes="(min-width: 1000px) 420px, 290px"><img class="portrait" src="/images/portrait_image.webp" srcset="/images/portrait-640.webp 640w, /images/portrait_image.webp 1091w" sizes="(min-width: 1000px) 420px, 290px" width="1091" height="1442" fetchpriority="high" alt="Portrait of Vaheed Basha"></picture>
      </div>
      <div class="aside">
        <blockquote class="quote" data-tilt><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 7H5v6h3c0 2-1 3-3 3v2c4 0 5-2.5 5-5V7Zm9 0h-5v6h3c0 2-1 3-3 3v2c4 0 5-2.5 5-5V7Z"/></svg><p>${esc(hero.quote)}</p></blockquote>
        <ul class="social">
          <li><a href="${SITE.linkedin}" ${ext} aria-label="LinkedIn, opens in a new tab">${icon("linkedin")}</a></li>
          <li><a href="${SITE.github}" ${ext} aria-label="GitHub, opens in a new tab">${icon("github")}</a></li>
          <li><a href="${wa}" ${ext} aria-label="WhatsApp, opens in a new tab">${icon("whatsapp")}</a></li>
        </ul>
      </div>
      <div class="name" aria-hidden="true">
        <svg class="wordmark" viewBox="0 0 ${WORD_WIDTH} 100"><defs><linearGradient id="wm" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffa02e"/><stop offset="1" stop-color="#ff5200"/></linearGradient></defs><g fill="url(#wm)">${letterPaths()}</g></svg>
        <canvas></canvas>
      </div>
    </div>
    <dl class="wrap stats">
      <div><dt>Live sites</dt><dd>${count(isLive)}</dd></div>
      <div><dt>Demo apps</dt><dd>${count(isDemo)}</dd></div>
      <div><dt>Launching soon</dt><dd>${count((p) => !isLive(p) && !isDemo(p))}</dd></div>
    </dl>
  </section>

${SITE.current ? nowStrip(SITE.current) : ""}

  <section class="work" id="work"><div class="wrap">
    <div class="head"><h2>Live projects, not mockups</h2><p>Real client websites, online now. Open any of them and see for yourself.</p></div>
    <div class="carousel" role="region" aria-roledescription="carousel" aria-label="Live client websites">
      <ul class="slides">${live.map(card).join("")}</ul>
      <div class="controls">
        <button class="round" type="button" data-go="-1" aria-label="Previous website"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button>
        <div class="dots">${live.map((p) => `<button type="button" aria-label="Show ${esc(p.name)}"><i></i></button>`).join("")}</div>
        <button class="round" type="button" data-go="1" aria-label="Next website"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg></button>
      </div>
    </div>
    <div class="head head-sub"><h2>Web apps you can try</h2><p>Beyond business websites, I build tools for daily work. Open a demo and look around.</p></div>
    <ul class="cards">${SITE.projects.filter(isDemo).map(appCard).join("")}</ul>
    <ul class="soon-list">${SITE.projects.filter((p) => !isLive(p) && !isDemo(p)).map(soonRow).join("")}</ul>
  </div></section>

  <section class="services" id="services"><div class="wrap">
    <div class="head"><h2>Built around what your business needs</h2><p>Hand-written code, clear design and one person responsible for all of it.</p></div>
    <div class="service-stage"><ul class="service-grid">${SITE.services.map(service).join("")}</ul><canvas class="objects" aria-hidden="true"></canvas></div>
  </div></section>

  <section class="process" id="process"><div class="wrap">
    <div class="head"><h2>Five steps, complete clarity</h2><p>You always know what is happening now and what comes next.</p></div>
    <ol class="steps">${SITE.process.map((s, i) => `<li><span class="node">${i + 1}</span><div>${stepArt[i] ?? ""}<h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div></li>`).join("")}</ol>
  </div></section>

  <section class="about" id="about"><div class="wrap about-grid">
    <div>
      <h2>${esc(about.heading)}</h2>
      ${about.text.map((t) => `<p>${esc(t)}</p>`).join("")}
    </div>
    <div class="card skills" data-tilt>
      ${craft}
      <div class="skill-rows">
      ${about.skills.map(([group, ...items]) => `<div><h3>${esc(group)}</h3><ul>${items.map(([i, label]) => `<li class="s-${i}">${icon(i)}${esc(label)}</li>`).join("")}</ul></div>`).join("")}
      </div>
      <p>Currently learning ${esc(about.learning)}</p>
    </div>
  </div></section>

  <section class="contact" id="contact"><div class="wrap contact-grid">
    <div>
      <div class="hello"><p><b>${esc(SITE.name)}</b>I read and answer every message myself.</p></div>
      <h2>Have a project in mind?</h2>
      <p>Tell me what your business does and what the site needs to achieve. I’ll reply with honest advice, a rough timeline and a clear next step.</p>
      <ul class="channels">
        <li><a href="${wa}" ${ext}>${icon("whatsapp")}<span><b>WhatsApp</b>Fastest, usually within 24 hours</span>${newTab}</a></li>
        <li><a href="mailto:${SITE.email}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg><span><b>Email</b>${SITE.email}</span></a></li>
        <li><a href="${SITE.linkedin}" ${ext}>${icon("linkedin")}<span><b>LinkedIn</b>Connect or send a message</span>${newTab}</a></li>
      </ul>
    </div>
    <form class="card" data-whatsapp="${SITE.whatsapp}" action="/api/contact" method="post" novalidate>
      <div class="field"><label for="name">Name</label><input id="name" name="name" autocomplete="name" required maxlength="80" aria-describedby="name-error"><p class="error" id="name-error"></p></div>
      <div class="field"><label for="email">Email</label><input type="email" id="email" name="email" autocomplete="email" required maxlength="120" aria-describedby="email-error"><p class="error" id="email-error"></p></div>
      <div class="field"><label for="message">About the project</label><textarea id="message" name="message" rows="4" required maxlength="4000" aria-describedby="message-error"></textarea><p class="error" id="message-error"></p></div>
      <div class="hp" aria-hidden="true"><label for="company">Company</label><input id="company" name="company" tabindex="-1" autocomplete="off"></div>
      <button class="btn" type="submit">Send message</button>
      <p class="status-line" role="status"></p>
      <p class="hint">Your details are only used to reply to this enquiry.</p>
    </form>
  </div></section>
</main>

<footer class="site-footer"><div class="wrap"><p>© ${new Date().getFullYear()} ${esc(SITE.name)}</p><p><a href="#top">Back to top</a></p></div></footer>
${cases.map(caseStudy).join("")}`;

export const renderHead = () => {
  const { url } = SITE;
  const person = {
    "@type": "Person", "@id": `${url}/#vaheed`, name: SITE.name, jobTitle: "Independent Web Developer", url: `${url}/`,
    image: `${url}/images/portrait_image.webp`, email: `mailto:${SITE.email}`, address: { "@type": "PostalAddress", addressCountry: "IN" },
    knowsAbout: ["Web development", "PHP", "MySQL", "HTML", "CSS", "JavaScript", "SEO", "Responsive design"],
    sameAs: [SITE.linkedin, SITE.github],
  };
  const business = {
    "@type": "ProfessionalService", "@id": `${url}/#service`, name: `${SITE.name}, Web Development`, url: `${url}/`,
    image: `${url}/images/og-image.png`, description: SITE.description, areaServed: { "@type": "Country", name: "India" },
    founder: { "@id": `${url}/#vaheed` }, email: SITE.email, telephone: `+${SITE.whatsapp}`,
    makesOffer: SITE.services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.text } })),
  };
  const website = { "@type": "WebSite", "@id": `${url}/#website`, url: `${url}/`, name: SITE.name, publisher: { "@id": `${url}/#vaheed` } };
  return `<title>${esc(SITE.title)}</title>
<meta name="description" content="${esc(SITE.description)}">
<meta name="robots" content="index, follow, max-image-preview:large">${SITE.googleVerification ? `\n<meta name="google-site-verification" content="${esc(SITE.googleVerification)}">` : ""}
<link rel="canonical" href="${url}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${esc(SITE.title)}">
<meta property="og:description" content="${esc(SITE.description)}">
<meta property="og:url" content="${url}/">
<meta property="og:image" content="${url}/images/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(SITE.name)}, independent web developer">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": [person, business, website] }).replace(/</g, "\\u003c")}</script>`;
};
