from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.lib.utils import ImageReader
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent

# Calibri where it's installed (Windows, macOS with Office), else its metric twin Carlito (Linux: fonts-crosextra-carlito)
FONT_SETS = [
    ("C:/Windows/Fonts/", "calibri.ttf", "calibrib.ttf", "calibrii.ttf"),
    ("/Library/Fonts/Microsoft/", "Calibri.ttf", "Calibri Bold.ttf", "Calibri Italic.ttf"),
    ("/Applications/Microsoft Word.app/Contents/Resources/DFonts/", "Calibri.ttf", "Calibrib.ttf", "Calibrii.ttf"),
    ("/usr/share/fonts/truetype/crosextra/", "Carlito-Regular.ttf", "Carlito-Bold.ttf", "Carlito-Italic.ttf"),
]
F = next((s for s in FONT_SETS if all(Path(s[0], f).exists() for f in s[1:])), None)
if F is None:
    raise SystemExit("Calibri or Carlito not found - install fonts-crosextra-carlito or add your font folder to FONT_SETS")
pdfmetrics.registerFont(TTFont("Body", F[0] + F[1]))
pdfmetrics.registerFont(TTFont("Body-Bold", F[0] + F[2]))
pdfmetrics.registerFont(TTFont("Body-Italic", F[0] + F[3]))
from reportlab.pdfbase.pdfmetrics import registerFontFamily
registerFontFamily("Body", normal="Body", bold="Body-Bold", italic="Body-Italic", boldItalic="Body-Bold")

NAVY, ORANGE, INK, SOFT, GRAY = HexColor("#1F3A5F"), HexColor("#E07A3F"), HexColor("#1E2430"), HexColor("#5B6475"), HexColor("#8A94A6")
PALE, BG, LIGHT, ICE = HexColor("#FBE9DE"), HexColor("#F4F5F7"), HexColor("#D9DEE3"), HexColor("#AFC3DA")
CH = str(ROOT / "outputs" / "charts" / "onepager") + "/"
OUT = str(ROOT / "outputs" / "WWW_Executive_Summary.pdf")

W, H = letter
M = 42
CW = W - 2 * M

c = canvas.Canvas(OUT, pagesize=letter)
c.setTitle("The Missing Workforce - Executive Summary")
c.setAuthor("Jeremy Hunt")

def para(text, x, y_top, w, size=10, color=INK, font="Body", lead=1.32):
    st = ParagraphStyle("p", fontName=font, fontSize=size, leading=size * lead, textColor=color)
    p = Paragraph(text, st)
    _, h = p.wrap(w, 1000)
    p.drawOn(c, x, y_top - h)
    return y_top - h

def label(text, x, y, color=ORANGE, size=8.5):
    c.setFont("Body-Bold", size); c.setFillColor(color)
    c.drawString(x, y, " ".join(text.upper()))  # letter-spaced caps

# ---------------------------------------------------------------- header
hh = 100
c.setFillColor(NAVY); c.rect(0, H - hh, W, hh, stroke=0, fill=1)
c.setFillColor(ORANGE); c.rect(M, H - 38, 9, 9, stroke=0, fill=1)
c.setFont("Body-Bold", 8.5); c.setFillColor(ICE)
c.drawString(M + 16, H - 37, "WASATCH WONDER WORKS  |  PEOPLE ANALYTICS  |  EXECUTIVE SUMMARY")
c.setFont("Body-Bold", 30); c.setFillColor(white); c.drawString(M, H - 70, "The Missing Workforce")
c.setFont("Body", 13); c.setFillColor(HexColor("#D6E0EC"))
c.drawString(M, H - 89, "More than just another fancy employee perk, this is a valuable retention strategy")

# ---------------------------------------------------------------- three numbers
y = H - hh - 26
label("Three numbers to pay attention to", M, y)
y -= 14
nums = [
    ("16%", ORANGE, "That's how much of a household's income goes toward infant care in the typical county. The government says 7% is the threshold where care is supposed to be affordable - and families are paying more than double that. That's a pretty hefty chunk of anyone's paycheck."),
    ("7 pts", NAVY, "A 7-point cliff separates the workforce participation of moms with kids under 6 from moms with school-age kids."),
    ("95,930", NAVY, "That's how many households along the Wasatch Front have a child under six and just one paycheck coming in."),
]
numw = 118
for i, (big, col, txt) in enumerate(nums):
    top = y
    bottom = para(txt, M + numw + 14, top - 6, CW - numw - 14, size=10.5, color=SOFT)
    rowh = max(top - bottom + 2, 36)
    c.setFont("Body-Bold", 30); c.setFillColor(col)
    c.drawString(M, top - 30, big)
    y = top - rowh - 6
    if i < len(nums) - 1:
        c.setStrokeColor(LIGHT); c.setLineWidth(0.7); c.line(M, y + 5, M + CW, y + 5)
    y -= 6

# ---------------------------------------------------------------- two charts + takeaways
y -= 6
c.setStrokeColor(LIGHT); c.setLineWidth(0.7); c.line(M, y, M + CW, y)
y -= 16
gap = 22
cw2 = (CW - gap) / 2
charts = [
    ("o1_single_earner_utah_vs_us.png",
     "44% of Utah households with a young child have two parents but only one paycheck, versus 26% nationally (1.7 times the national rate). It doesn't necessarily mean all those parents are itching to get back to work, but it does suggest there's a pretty sizable pool of seasoned talent sitting on the sidelines."),
    ("o2_price_by_age_saltlake.png",
     "The median for infant care runs at $9,522 a year and nearly hits $12,000 at the high end of the spectrum. As kids get older these costs typically taper off, so the first couple of years are where a benefit can help the most."),
]
lows = []
for i, (f, txt) in enumerate(charts):
    x = M + i * (cw2 + gap)
    img = ImageReader(CH + f); iw, ih = img.getSize()
    dh = cw2 * ih / iw
    c.drawImage(img, x, y - dh, cw2, dh, mask="auto")
    lows.append(para(txt, x, y - dh - 6, cw2, size=9.5, color=INK))
y = min(lows) - 16

# ---------------------------------------------------------------- the ask
ask1 = ("Start a pilot with an extended-hours daycare for employees working the early-morning and evening shifts, "
        "along with backup care for those inevitable surprises that are sure to come along from time to time.")
ask2 = ("<b>At $98K a year after the federal tax credit</b>, and factoring in what it costs to recruit, interview, and "
        "onboard replacements, it pays for itself if we keep just <b>4 skilled employees</b> from walking out the door. "
        "It's a win-win that provides a life-changing benefit for our employees and fortifies our workforce at the same time.")
pad = 14
st = ParagraphStyle("a", fontName="Body", fontSize=10.5, leading=13.8, textColor=INK)
p1, p2 = Paragraph(ask1, st), Paragraph(ask2, st)
_, h1 = p1.wrap(CW - 2 * pad, 1000); _, h2 = p2.wrap(CW - 2 * pad, 1000)
box_h = pad + 14 + h1 + 8 + h2 + pad
c.setFillColor(PALE); c.setStrokeColor(ORANGE); c.setLineWidth(1.2)
c.roundRect(M, y - box_h, CW, box_h, 6, stroke=1, fill=1)
label("The ask", M + pad, y - pad - 7)
yy = y - pad - 16
p1.drawOn(c, M + pad, yy - h1); yy -= h1 + 8
p2.drawOn(c, M + pad, yy - h2)
ask_bottom = y - box_h

# ---------------------------------------------------------------- footer
foot = ("<b>Sources:</b> U.S. DOL Women's Bureau, National Database of Childcare Prices (2018 data); SHRM (2025); IRS, Section 45F (2026). "
        "<b>Caveats:</b> many county prices are statewide figures or estimates, and the data shows how big the cost and the participation gap "
        "are, not that one causes the other. Wasatch Wonder Works figures are hypothetical.")
fh_top = 30 + 26
c.setStrokeColor(LIGHT); c.setLineWidth(0.7); c.line(M, fh_top + 6, M + CW, fh_top + 6)
para(foot, M, fh_top, CW, size=7.8, color=GRAY, lead=1.3)

print("written", OUT)
c.showPage(); c.save()
