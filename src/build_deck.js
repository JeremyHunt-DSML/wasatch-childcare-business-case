// Builds the 12-slide executive deck from the charts that notebooks/02_chart_build.ipynb saves.
// Run from anywhere: node src/build_deck.js  ->  outputs/WWW_Childcare_Business_Case.pptx
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require("./vendor/apply_theme.js");   // Apache-2.0, see vendor/LICENSE-apply_theme.txt

const ROOT = path.join(__dirname, "..");
const CH = path.join(ROOT, "outputs", "charts", "deck") + path.sep;
const OUT = path.join(ROOT, "outputs", "WWW_Childcare_Business_Case.pptx");

const THEME = {
  name: "Wasatch Wonder Works",
  headFontFace: "Calibri",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1E2430", lt1: "FFFFFF", dk2: "1F3A5F", lt2: "F4F5F7",
    accent1: "1F3A5F", accent2: "E07A3F", accent3: "8A94A6", accent4: "D9DEE3",
    accent5: "5B6475", accent6: "AFC3DA", hlink: "1F3A5F", folHlink: "5B6475",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.author = "Jeremy Hunt";
pres.company = "Wasatch Wonder Works";
pres.title = "The Missing Workforce - Childcare Benefit Business Case";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

const W = 13.333, M = 0.6, CW = W - 2 * M;

// ---------------------------------------------------------------- layouts
pres.defineSlideMaster({
  title: "WWW Title Dark",
  background: { color: C.accent1 },
  objects: [
    { rect: { x: M, y: 2.05, w: 0.22, h: 0.22, fill: { color: C.accent2 } } },
    { text: { text: "Leadership briefing  |  People Analytics  |  Fall 2026",
              options: { x: M, y: 6.75, w: 8, h: 0.35, fontSize: 12, color: C.accent6, margin: 0 } } },
    { placeholder: { options: { name: "kicker", type: "body", x: M + 0.38, y: 1.98, w: 10, h: 0.36, fontSize: 14, bold: true,
                                color: C.accent6, charSpacing: 2, margin: 0, valign: "middle" }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: M, y: 2.55, w: 11.6, h: 1.9, fontSize: 48, bold: true,
                                color: C.background1, margin: 0, valign: "top", align: "left" }, text: "" } },
    { placeholder: { options: { name: "subtitle", type: "body", x: M, y: 4.6, w: 11.6, h: 0.6, fontSize: 22,
                                color: C.accent6, margin: 0, valign: "top" }, text: "" } },
  ],
});

const contentObjects = (dark) => [
  { rect: { x: M, y: 0.48, w: 0.16, h: 0.16, fill: { color: C.accent2 } } },
  { text: { text: "Wasatch Wonder Works  |  The Missing Workforce",
            options: { x: M, y: 7.02, w: 8, h: 0.3, fontSize: 10, color: dark ? C.accent6 : C.accent3, margin: 0 } } },
];
const contentPlaceholders = (dark) => [
  { placeholder: { options: { name: "kicker", type: "body", x: M + 0.28, y: 0.4, w: 10, h: 0.32, fontSize: 12, bold: true,
                              color: dark ? C.accent6 : C.accent2, charSpacing: 2, margin: 0, valign: "middle" }, text: "" } },
  { placeholder: { options: { name: "title", type: "title", x: M, y: 0.78, w: CW, h: 1.2, fontSize: 32, bold: true,
                              color: dark ? C.background1 : C.accent1, margin: 0, valign: "bottom", align: "left" }, text: "" } },
  { placeholder: { options: { name: "support", type: "body", x: M, y: 2.05, w: CW, h: 0.75, fontSize: 16,
                              color: dark ? C.accent4 : C.accent5, margin: 0, valign: "top", lineSpacingMultiple: 1.05 }, text: "" } },
];
pres.defineSlideMaster({ title: "WWW Content", background: { color: C.background1 },
  objects: [...contentObjects(false), ...contentPlaceholders(false)],
  slideNumber: { x: W - M - 0.6, y: 7.02, w: 0.6, h: 0.3, fontSize: 10, color: C.accent3, align: "right" } });
pres.defineSlideMaster({ title: "WWW Content Dark", background: { color: C.accent1 },
  objects: [...contentObjects(true), ...contentPlaceholders(true)],
  slideNumber: { x: W - M - 0.6, y: 7.02, w: 0.6, h: 0.3, fontSize: 10, color: C.accent6, align: "right" } });

// ---------------------------------------------------------------- helpers
function content(section, kicker, title, support, dark = false) {
  const s = pres.addSlide({ masterName: dark ? "WWW Content Dark" : "WWW Content", sectionTitle: section });
  s.addText(kicker.toUpperCase(), { placeholder: "kicker" });
  s.addText(title, { placeholder: "title" });
  s.addText(support, { placeholder: "support" });
  return s;
}
function chart(s, file, x, y, w, h, name) {
  s.addImage({ path: CH + file, x, y, w, h, sizing: { type: "contain", w, h }, objectName: name, altText: name });
}
function sizeOf(file) {
  // read PNG header for natural size so "contain" math stays exact
  const fs = require("fs"); const b = fs.readFileSync(CH + file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}
function chartFit(s, file, x, y, w, h, name) {
  const n = sizeOf(file); const r = Math.min(w / n.w, h / n.h);
  const dw = n.w * r, dh = n.h * r;
  const ix = x + (w - dw) / 2, iy = y + (h - dh) / 2;
  s.addImage({ path: CH + file, x: ix, y: iy, w: dw, h: dh, objectName: name, altText: name });
  return { x: ix, y: iy, w: dw, h: dh };
}
function stat(s, x, y, w, big, label, color, name, bigSize = 54) {
  s.addText([
    { text: big, options: { fontSize: bigSize, bold: true, color, breakLine: true } },
    { text: label, options: { fontSize: 14, color: C.accent5 } },
  ], { x, y, w, h: 1.5, margin: 0, valign: "top", isTextBox: true, objectName: name });
}

// ---------------------------------------------------------------- analysis panel helpers
const PW = 4.05, GAP = 0.3, CHW = CW - PW - GAP, PX = M + CHW + GAP, TOP = 2.95, AREA_H = 3.9;
function panel(s, bullets, statOpt) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: PX, y: TOP, w: PW, h: AREA_H, fill: { color: C.background2 },
    line: { color: C.background2 }, rectRadius: 0.08, objectName: "Analysis panel" });
  s.addText("WHAT THIS TELLS US", { x: PX + 0.28, y: TOP + 0.2, w: PW - 0.56, h: 0.3, fontSize: 11, bold: true,
    color: C.accent2, charSpacing: 2, margin: 0, isTextBox: true, objectName: "Analysis heading" });
  let y = TOP + 0.55;
  if (statOpt) {
    s.addText([
      { text: statOpt.big, options: { fontSize: 40, bold: true, color: statOpt.color, breakLine: true } },
      { text: statOpt.label, options: { fontSize: 13, color: C.accent5 } },
    ], { x: PX + 0.28, y, w: PW - 0.56, h: 1.05, margin: 0, valign: "top", isTextBox: true, objectName: "Analysis stat" });
    y += 1.12;
  }
  const runs = bullets.map((b, i) => ({ text: b, options: { bullet: { indent: 14 }, breakLine: i < bullets.length - 1,
    paraSpaceAfter: 9 } }));
  s.addText(runs, { x: PX + 0.28, y, w: PW - 0.5, h: TOP + AREA_H - y - 0.15, fontSize: statOpt ? 12.5 : 13.5,
    color: C.text1, margin: 0, valign: "top", lineSpacingMultiple: 1.05, isTextBox: true, objectName: "Analysis bullets" });
}
function chartLeft(s, file, name, h = AREA_H) { return chartFit(s, file, M, TOP, CHW, h, name); }

// ---------------------------------------------------------------- 1. title
pres.addSection({ title: "Opening" });
{
  const s = pres.addSlide({ masterName: "WWW Title Dark", sectionTitle: "Opening" });
  s.addText("WASATCH WONDER WORKS  |  PEOPLE ANALYTICS", { placeholder: "kicker" });
  s.addText("We Train Them. Their Daycare Bill Plays Headhunter.", { placeholder: "title" });
  s.addText("A childcare benefit business case for Wasatch Wonder Works", { placeholder: "subtitle" });
}

// ---------------------------------------------------------------- 2. intro
{
  const s = pres.addSlide({ masterName: "WWW Content", sectionTitle: "Opening" });
  s.addText("EXECUTIVE SUMMARY", { placeholder: "kicker" });
  s.addText("In a Nutshell", { placeholder: "title" });
  const cards = [
    ["The problem", "Infant care costs more than double what's considered affordable. And moms of young kids are working at lower rates than moms of school-age kids.", false],
    ["What does it cost us?", "About 150 of our people are in those high-cost parenting years right now, and each one we lose costs us $30,000.", false],
    ["The ask", "A $98K-a-year daycare pilot built around our shifts. If we can keep just four people it's going to pay for itself.", true],
  ];
  const g = 0.35, cw = (CW - 2 * g) / 3, cy = 2.45, ch = 4.3;
  cards.forEach(([h, b, hot], i) => {
    const x = M + i * (cw + g);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: cy, w: cw, h: ch, fill: { color: hot ? C.accent1 : C.background2 },
      line: { color: hot ? C.accent1 : C.background2 }, rectRadius: 0.1, objectName: `Summary card ${i + 1}` });
    s.addText(`0${i + 1}`, { x: x + 0.4, y: cy + 0.4, w: 1.2, h: 0.7, fontSize: 36, bold: true, color: C.accent2,
      margin: 0, isTextBox: true, objectName: `Summary number ${i + 1}` });
    s.addText(h, { x: x + 0.4, y: cy + 1.2, w: cw - 0.8, h: 0.5, fontSize: 22, bold: true,
      color: hot ? C.background1 : C.accent1, margin: 0, isTextBox: true, objectName: `Summary heading ${i + 1}` });
    s.addText(b, { x: x + 0.4, y: cy + 1.85, w: cw - 0.8, h: ch - 2.15, fontSize: 17, color: hot ? C.accent4 : C.accent5,
      margin: 0, valign: "top", lineSpacingMultiple: 1.1, isTextBox: true, objectName: `Summary body ${i + 1}` });
  });
}

// ---------------------------------------------------------------- 3-4. the cost
pres.addSection({ title: "The Cost" });
{
  const s = content("The Cost", "The cost", "Uncle Sam Says Daycare Should Cost 7%. It Costs More Than Twice That.",
    "In 99.8% of U.S. counties, center-based infant care blows right past the 7% federal benchmark. The typical county perches ominously at 16%.");
  chartLeft(s, "d1_cost_burden_distribution.png", "Cost burden distribution chart");
  panel(s, ["Only 4 of 2,360 counties come in at or under the federal 7% benchmark.",
            "Half of all counties are bleeding between 14% and 19% of their household income towards childcare.",
            "It's like this all over the country. Anywhere we try to recruit, infant care takes a mortgage-sized chunk of the budget."]);
}
{
  const s = content("The Cost", "The cost", "Bigger Paychecks = Zero Net Gain (Courtesy of Daycare Math)",
    "From 2014 to 2018, prices outran incomes three years straight. Giving someone a raise doesn't fix a problem that grows with the raise. It's like trying to swim to the surface of a pool that someone's filling with a firehose.");
  chartLeft(s, "d2_price_vs_income.png", "Price vs income growth chart");
  panel(s, ["Just in 2015 alone, childcare prices jumped 5% while incomes moved less than 1%.",
            "Paychecks didn't catch up until 2018, and the cost burden never really budged from 16%.",
            "Broad-based raises get swallowed by that same bill and inflation, whereas a targeted childcare subsidy will protect some of that take-home pay."]);
}

// ---------------------------------------------------------------- 5-6. the talent
pres.addSection({ title: "The Talent" });
{
  const s = content("The Talent", "The talent", "Experienced Talent Is Sitting on the Sidelines",
    "Moms of young kids work 7 points less than moms of school-age kids. The gap has been cut in half since 2008, but it still persists.");
  chartLeft(s, "d3_participation_gap.png", "Participation gap chart");
  panel(s, ["72% of moms with a child under 6 are working, versus 79% of moms that have only school-age kids.",
            "The gap has halved since 2008 - but more than half of that came from school-age moms' numbers dropping, not young-kid moms rising.",
            "These are experienced workers stepping out of the workforce during the most expensive years of parenthood."]);
}
{
  const s = content("The Talent", "The talent", "95,930 Wasatch Front Households Are Running on One Paycheck",
    "Not all of them want a second paycheck, but even a fraction of them sure beats having to stand behind a folding table with a bowl of free pens at a job fair.");
  chartLeft(s, "d4_wasatch_household_mix.png", "Wasatch household mix chart");
  panel(s, ["In Utah County, one-paycheck households outnumber dual-earner ones (36,537 to 22,955).",
            "Salt Lake and Utah counties contain three-quarters of the Wasatch Front pool.",
            "We've already been hiring from the biggest pool in the state."]);
}

// ---------------------------------------------------------------- 7-9. the objections
pres.addSection({ title: "The Objections" });
{
  const s = content("The Objections", "Objection 1 of 3  |  \"Isn't this a personal issue?\"", "Newsflash - Childcare Is Already Our Problem",
    "~150 of our people are raising a child under 5. Since that's 1 in 13 of our employees, it stops being a personal struggle and starts being a staffing issue.");
  chartLeft(s, "d5_www_employees_in_window.png", "WWW employees waffle chart");
  panel(s, ["That's about 7.5% of our workforce in the years when care costs are at their highest.",
            "This isn't a recruiting problem we have to deal with down the road... It's already a retention risk on our payroll."],
        { big: "1 in 13", label: "of our people is raising a child under 5", color: C.accent2 });
}
{
  const s = content("The Objections", "Objection 2 of 3  |  \"It doesn't make us any money\"", "Would You Rather Get a Bill from a Mechanic for $3,000 or $30,000?",
    "Our net cost for a daycare slot runs under $3,000 a year. Replacing the person who needs it runs $30,000. You don't need a calculator for math like that.");
  chartLeft(s, "d6_replacement_vs_care.png", "Replacement vs care cost chart");
  panel(s, ["Replacing a $60,000 technician runs $30,000 (that's with SHRM's conservative 50% baseline for recruiting, onboarding, and lost shift productivity).",
            "Subsidizing a dedicated daycare slot costs us $2,857/year net after applying the Section 45F employer childcare tax credit - 10x less than replacing someone.",
            "Just keeping one employee is going to cover about ten daycare slots."]);
}
{
  const s = content("The Objections", "Objection 3 of 3  |  \"Shouldn't this be part of their FSA?\"", "Our FSA Cuts the Tax Bill, but the Daycare Bill Still Looms Large",
    "Even maxed out, an FSA saves a typical shift worker about $1,800. The other $7,700 still hits them right in their wallet.");
  const r = chartFit(s, "d7_fsa_coverage.png", M, TOP, CHW, 2.6, "FSA coverage chart");
  const cy = r.y + r.h + 0.2, chh = TOP + AREA_H - cy;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: cy, w: CHW, h: chh, fill: { color: C.background2 }, line: { color: C.background2 },
    rectRadius: 0.08, objectName: "FSA explainer card" });
  s.addText([
    { text: "How an FSA works:  ", options: { bold: true, color: C.accent1 } },
    { text: "employees set aside up to $7,500 of their own money before taxes, so they are still footing the bill. The FSA just gives them a tax break on it.", options: { color: C.accent5 } },
  ], { x: M + 0.3, y: cy, w: CHW - 0.6, h: chh, fontSize: 14, margin: 0, valign: "middle", isTextBox: true, objectName: "FSA explainer text" });
  panel(s, ["A maxed-out FSA saves a typical shift worker about $1,800.",
            "The family is still stuck paying about 81% of the bill.",
            "An FSA is just a tax discount on their own money, not any benefit from us that keeps them from walking out the door."]);
}

// ---------------------------------------------------------------- 10. the ask (dark)
pres.addSection({ title: "The Ask" });
{
  const s = content("The Ask", "The ask", "The Ask: We Offer Extended-Hours Care and a Backup Plan for When the Sitter Cancels at 5 AM",
    "It comes in at $98,000 a year after the federal 45F credit, which will pay for itself if we retain four people... which isn't much more than a rounding error on the org chart.", true);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 3.0, w: 8.2, h: 3.85, fill: { color: C.background1 }, line: { color: C.background1 },
    rectRadius: 0.08, objectName: "Options chart card" });
  chartFit(s, "d8_benefit_options.png", M + 0.15, 3.12, 7.9, 3.6, "Benefit options chart");
  const sx = M + 8.55, sw = CW - 8.55;
  const rows = [["$164K", "total cost per year, before the tax credit"], ["-$66K", "paid back by the 45F tax credit"],
                ["$98K", "what WWW actually pays"], ["4 people", "we need to keep to break even"]];
  rows.forEach(([big, lab], i) => {
    s.addText([
      { text: big, options: { fontSize: 30, bold: true, color: i === 2 ? C.accent2 : C.background1, breakLine: true } },
      { text: lab, options: { fontSize: 13, color: C.accent6 } },
    ], { x: sx, y: 3.0 + i * 0.97, w: sw, h: 0.92, margin: 0, valign: "top", isTextBox: true, objectName: `Ask stat ${i + 1}` });
  });
}

// ---------------------------------------------------------------- 11. conclusion
pres.addSection({ title: "Next Steps" });
{
  const s = content("Next Steps", "Next steps", "The Math Makes Sense, so Let's Run the Pilot",
    "The bill is more than double what's affordable, it's impacting our people right now, and it's not going anywhere. Keeping just four technicians from leaving covers the entire $98,000 budget.");
  s.addText("PILOT TIMELINE", { x: M, y: 3.0, w: 6, h: 0.32, fontSize: 12, bold: true, color: C.accent2, charSpacing: 2,
    margin: 0, isTextBox: true, objectName: "Timeline heading" });
  const steps = [["Today", "Approve the pilot budget."], ["Next 60 days", "Sign a daycare partner open 5 AM to 11 PM."],
                 ["Q1 2027", "Launch for early-morning and evening shifts."], ["1 Year Later", "Compare retention for participants against everyone else."]];
  const lw = 2.6, rw = CW - lw;
  const rowsT = steps.map(([w, a], i) => [
    { text: w, options: { bold: true, color: C.background1, fill: { color: C.accent1 }, fontSize: 18, valign: "middle", margin: [0, 0.25, 0, 0.3] } },
    { text: a, options: { color: C.text1, fill: { color: i % 2 ? C.background1 : C.background2 }, fontSize: 18, valign: "middle", margin: [0, 0.3, 0, 0.35] } },
  ]);
  s.addTable(rowsT, { x: M, y: 3.42, w: CW, colW: [lw, rw], rowH: 0.78, border: { type: "solid", pt: 2, color: "FFFFFF" },
    objectName: "Pilot timeline table" });
}

// ---------------------------------------------------------------- 12. sources & assumptions
pres.addSection({ title: "Appendix" });
{
  const s = content("Appendix", "Appendix", "Sources and Assumptions",
    "Market and tax figures are sourced. Wasatch Wonder Works figures are hypothetical - it's a role-play company.");
  const colW = (CW - 0.5) / 2;
  const left = [
    ["National Database of Childcare Prices", "U.S. Department of Labor, Women's Bureau (2024). County-level prices and ACS-derived labor data, 2008-2018. Most figures use 2018."],
    ["Replacement cost", "Society for Human Resource Management (2025): replacing an employee runs 50%-200% of annual salary. We use the low end."],
    ["Section 45F credit", "IRS summary of One Big Beautiful Bill Act changes: 40% of qualified child care spending, up to $500,000 a year, starting 2026."],
    ["Dependent-care FSA", "2026 limit of $7,500. Savings estimate assumes 12% federal + 7.65% FICA + 4.5% Utah. Not tax advice."],
  ];
  const right = [
    ["WWW (hypothetical)", "2,000 employees; ~150 raising a child under 5; skilled tech salary $60,000."],
    ["Pilot design (assumptions)", "25 reserved infant/toddler daycare slots, WWW pays half the $9,522 Salt Lake median; backup care for 150 parents at ~$300 each; stipend comparison at $100/month."],
    ["Data caveats", "Many county prices are statewide figures or estimates between survey years; Utah reports only two price tiers (urban and rural). Nine states and DC reported no 2018 prices (CO, DC, FL, GA, IA, IN, LA, MT, NM, NV), so \"national\" medians cover reporting states only."],
    ["What the data can't say", "It shows how big the cost and the participation gap are - not that one causes the other."],
  ];
  [left, right].forEach((col, ci) => {
    const runs = [];
    col.forEach(([h, b], i) => {
      runs.push({ text: h, options: { bold: true, color: C.accent1, fontSize: 14, breakLine: true } });
      runs.push({ text: b, options: { color: C.accent5, fontSize: 12, breakLine: i < col.length - 1, paraSpaceAfter: 10 } });
    });
    s.addText(runs, { x: M + ci * (colW + 0.5), y: 2.85, w: colW, h: 4.0, margin: 0, valign: "top", isTextBox: true,
                      objectName: ci === 0 ? "Sources column" : "Assumptions column" });
  });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("written", OUT);
})();
