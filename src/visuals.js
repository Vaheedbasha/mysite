/* Small drawings for the sections, coloured by the theme in styles.css.
   Classes: l = outline, d = dashed outline, f = soft fill, a = accent, g = green. */
const art = (body) => `<svg class="art" viewBox="0 0 200 124" aria-hidden="true">${body}</svg>`;
const frame = '<rect class="l" x="26" y="12" width="148" height="100" rx="8"/><path class="l" d="M26 29h148"/><circle class="f" cx="36" cy="20.500" r="2.500"/><circle class="f" cx="44" cy="20.500" r="2.500"/><circle class="f" cx="52" cy="20.500" r="2.500"/>'.replace(/\.500/g, ".5");
const page = '<rect class="i" x="38" y="42" width="54" height="8" rx="3"/><rect class="f" x="38" y="55" width="42" height="4" rx="2"/><rect class="a" x="38" y="66" width="30" height="11" rx="5.5"/><rect class="f" x="106" y="40" width="56" height="38" rx="5"/><rect class="f" x="38" y="88" width="36" height="14" rx="4"/><rect class="f" x="82" y="88" width="36" height="14" rx="4"/><rect class="f" x="126" y="88" width="36" height="14" rx="4"/>';

/* One page, followed from the first chat to life after launch. Same order as `process` in config.js. */
export const stepArt = [
  art('<path class="l" d="M36 18h84a9 9 0 0 1 9 9v24a9 9 0 0 1-9 9H56L42 72V60h-6a9 9 0 0 1-9-9V27a9 9 0 0 1 9-9Z"/><path class="t" d="M43 33h66M43 45h42"/><path class="a" d="M92 70h72a9 9 0 0 1 9 9v18a9 9 0 0 1-9 9h-4v9l-13-9H92a9 9 0 0 1-9-9V79a9 9 0 0 1 9-9Z"/><path class="k" d="M99 83h56M99 94h34"/>'),
  art(frame + '<g class="d"><rect x="38" y="41" width="54" height="9" rx="3"/><rect x="38" y="66" width="30" height="11" rx="5.5"/><rect x="106" y="40" width="56" height="38" rx="5"/><path d="m106 40 56 38M162 40l-56 38"/><rect x="38" y="88" width="36" height="14" rx="4"/><rect x="82" y="88" width="36" height="14" rx="4"/><rect x="126" y="88" width="36" height="14" rx="4"/></g>'),
  art(frame + '<path class="s" d="m48 44-10 9 10 9M62 44l10 9-10 9"/><path class="t" d="M40 77h34M48 87h38M40 97h22"/><path class="l" d="M100 29v83"/><rect class="i" x="112" y="42" width="44" height="8" rx="3"/><rect class="a" x="112" y="58" width="28" height="11" rx="5.5"/><rect class="f" x="112" y="80" width="50" height="22" rx="4"/>'),
  art(frame + '<rect class="f" x="64" y="16.5" width="82" height="8" rx="4"/>' + page + '<circle class="g" cx="170" cy="100" r="15"/><path class="c" d="m163 100 5 5 9-10"/>'),
  art(frame + page + '<circle class="b" cx="168" cy="98" r="20"/><path class="s" d="M157 98a11 11 0 0 1 19-7.500M179 98a11 11 0 0 1-19 7.500"/><path class="s" d="M177 84v7h-7M159 112v-7h7"/>'.replace(/\.500/g, ".5")),
];

/* About: a few lines of code and the page they become. */
export const craft = `
<div class="craft" aria-hidden="true">
  <div class="code"><div class="bar"><i></i><i></i><i></i><span>index.html</span></div>
<pre><b>&lt;section</b> class=<u>"hero"</u><b>&gt;</b>
  <b>&lt;h2&gt;</b>Moving made simple<b>&lt;/h2&gt;</b>
  <b>&lt;p&gt;</b>Packed, moved, delivered.<b>&lt;/p&gt;</b>
  <b>&lt;a</b> href=<u>"/quote"</u><b>&gt;</b>Get a quote<b>&lt;/a&gt;</b>
<b>&lt;/section&gt;</b></pre></div>
  <div class="result"><strong>Moving made simple</strong><span>Packed, moved, delivered.</span><em>Get a quote</em></div>
</div>`;
