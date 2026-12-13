// Bell Gap one-page site checks. No dependencies: `node tests/site.test.mjs [path/to/index.html]`
import { readFileSync } from "node:fs";
import vm from "node:vm";

const file = process.argv[2] || new URL("../index.html", import.meta.url).pathname;
const html = readFileSync(file, "utf8");
let pass = 0, fail = 0;
function check(name, ok, detail = "") {
  if (ok) { pass++; console.log("  ok   " + name); }
  else { fail++; console.log("  FAIL " + name + (detail ? "  — " + detail : "")); }
}
const strip = s => s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

// ---------- 1. demo logic in a tiny fake DOM ----------
console.log("1. audit screen logic");
function el(id, initialInner = "") {
  const attrs = {}, listeners = {};
  return { id, textContent: "", innerHTML: initialInner, hidden: true,
    setAttribute(k, v) { attrs[k] = String(v); }, getAttribute(k) { return attrs[k] ?? null; },
    addEventListener(t, f) { (listeners[t] ||= []).push(f); }, click() { (listeners.click || []).forEach(f => f()); } };
}
const btnMatch = html.match(/<button id="shift"[^>]*aria-pressed="(true|false)"/);
const ids = ["shift", "rows", "summary", "effect", "live-summary", "baseline-line"];
const dom = Object.fromEntries(ids.map(i => [i, el(i)]));
if (btnMatch) dom.shift.setAttribute("aria-pressed", btnMatch[1]);
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const ctx = { document: { getElementById: i => dom[i] || el(i) }, window: {}, String, Math, parseInt };
vm.runInNewContext(script, ctx);
const sum0 = dom.summary.textContent;
check("initial summary 1 on time · 3 not reachable · 1 unconfirmed", sum0 === "1 on time · 3 not reachable · 1 unconfirmed", sum0);
check("initial state: toggle is not pressed (aria-pressed=false)", dom.shift.getAttribute("aria-pressed") === "false", "got " + dom.shift.getAttribute("aria-pressed"));
const rows0 = strip(dom.rows.innerHTML);
dom.shift.click();
const sum1 = dom.summary.textContent;
check("after shift: 2 on time · 2 not reachable · 1 unconfirmed", sum1 === "2 on time · 2 not reachable · 1 unconfirmed", sum1);
check("after shift: toggle is pressed (aria-pressed=true)", dom.shift.getAttribute("aria-pressed") === "true", "got " + dom.shift.getAttribute("aria-pressed"));
check("after shift: baseline line says bell 08:30, gate by 08:25", /Bell 08:30 .* by 08:25/.test(dom["baseline-line"].textContent), dom["baseline-line"].textContent);
const said = (dom.effect.textContent || "") + (dom["live-summary"].textContent || "");
check("after shift: names who is helped (C-03) and who is not (C-07)", /C-03/.test(said) && /C-07/.test(said), said.slice(0, 120));
check("after shift: changed row is marked", /class='changed'|class="changed"/.test(dom.rows.innerHTML));
dom.shift.click();
check("toggle back restores the first summary", dom.summary.textContent === sum0, dom.summary.textContent);
check("toggle back restores the same rows", strip(dom.rows.innerHTML) === rows0);

// ---------- 2. works before / without JavaScript ----------
console.log("2. no-JS and first paint");
const tbodyStatic = (html.match(/<tbody id="rows"[^>]*>([\s\S]*?)<\/tbody>/) || [])[1] || "";
check("table rows are in the HTML before the script runs", (tbodyStatic.match(/<tr/g) || []).length === 5);
check("pre-rendered rows match the script's first render", strip(tbodyStatic) === rows0, strip(tbodyStatic).slice(0, 80) + " | " + rows0.slice(0, 80));
check("noscript note present", /<noscript>/.test(html));

// ---------- 3. colour contrast (WCAG AA 4.5:1 for small text) ----------
console.log("3. colour contrast");
const vars = Object.fromEntries([...html.matchAll(/--([a-z-]+):(#[0-9A-Fa-f]{6})/g)].map(m => [m[1], m[2]]));
function lum(hex) { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function ratio(a, b) { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }
const smallTextColour = vars["amber-text"] || vars["amber"]; // eyebrow + h2 use this
[["grey caption text on white", vars.gray, "#FFFFFF"], ["grey stat labels on panel", vars.gray, vars.bg],
 ["amber eyebrow / section labels on white", smallTextColour, "#FFFFFF"], ["body mid text on white", vars.mid, "#FFFFFF"],
 ["white on Late tag", "#FFFFFF", vars.red], ["white on On-time tag", "#FFFFFF", vars.green]]
  .forEach(([n, f, b]) => { const r = ratio(f, b); check(`${n} ${r.toFixed(2)}:1 ≥ 4.5`, r >= 4.5); });

// ---------- 4. mobile, touch, keyboard, screen reader ----------
console.log("4. mobile and accessibility (static)");
check("viewport-fit=cover for safe areas", /viewport-fit=cover/.test(html));
check("safe-area insets used in padding", /env\(safe-area-inset-(left|right|bottom)\)/.test(html));
check("text-size-adjust fixed (no iOS auto zoom of text)", /text-size-adjust:100%/.test(html));
check("deciding-trip column is NOT hidden on phones", !/nth-child\(4\)[^{]*\{[^}]*display:none/.test(html));
check("buttons/links have min-height:44px", (html.match(/min-height:44px/g) || []).length >= 3);
check(":focus-visible outline defined", /:focus-visible\s*\{|focus-visible\{/.test(html) || /focus-visible[^{]*\{[^}]*outline/.test(html));
check("skip link to the audit screen", /class="skip" href="#audit"/.test(html));
check("table headers have scope=col", (html.match(/<th scope="col"/g) || []).length === 4);
check("table has a caption", /<caption/.test(html));
check("image has width and height (no layout jump)", /<img[^>]*width="\d+"[^>]*height="\d+"/.test(html));
check("below-the-fold image is lazy", /<img[^>]*loading="lazy"/.test(html));
check("a live region announces the bell-shift result", /aria-live="polite"/.test(html));
check("Korean name marked lang=ko", /lang="ko"/.test(html));
check("hero has a link straight to the audit screen", /<a class="btn" href="#audit">/.test(html));
check("10.7% figure is labelled as a Jeju survey", /10\.7%[\s\S]{0,200}Jeju/.test(html));
check("no arithmetic slip: '281%' growth label removed", !/up 281%/.test(html));

// ---------- 5. weight ----------
console.log("5. size");
const kb = Buffer.byteLength(html) / 1024;
check(`HTML ${kb.toFixed(1)} KB < 30 KB (single request, inline CSS/JS)`, kb < 30);
check("no external scripts or fonts", !/<script[^>]+src=|fonts\.googleapis/.test(html));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
