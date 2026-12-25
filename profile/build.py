"""Build banner.svg (site-style panel, animated LCD marquee) and bounty.svg (clickable strip).
Fonts are subset from Google Fonts and embedded, so GitHub renders them as is."""
import base64, re, urllib.parse, urllib.request

UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"

W, H = 880, 300
MARQUEE = "OPEN TO WORK  ·  REMOTE OR RELOCATION  ·  BATUMI, GEORGIA  ·  REACT  ·  TYPESCRIPT  ·  "
PITCH = 11.8  # Doto 900 at 19px advances 11.4px, +0.02em like the site
MQ_W = round(len(MARQUEE) * PITCH, 2)  # one copy; glyphs sit on a fixed grid so the loop is seamless
H1 = "Frontend developer"
H2 = "with a high bar."
ROWS = [("STACK", "React · TypeScript · JavaScript"),
        ("STATUS", "Open to work")]
HANDLE = "jettsba"
B_LABEL, B_TEXT, B_RANK = "BUG BOUNTY", "Top 250 on Standoff 365 in 2026", "222"


def screen(x, y, w, h, rx, step, op, stroke=""):
    """Dark LCD: one solid rect plus dots drawn as zero-length round-capped strokes.
    No <pattern>: WebKit draws seams between pattern tiles at fractional scale."""
    d = []
    for cy in [y + step / 2 + i * step for i in range(int(h // step))]:
        for cx in [x + step / 2 + j * step for j in range(int(w // step))]:
            # skip dots outside the rounded corners
            kx = max(x + rx - cx, cx - (x + w - rx), 0)
            ky = max(y + rx - cy, cy - (y + h - rx), 0)
            if kx * kx + ky * ky <= (rx - 1) ** 2:
                d.append(f"M{cx:g} {cy:g}h0")
    sk = ' stroke="#000"' if stroke else ""
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="#151515"{sk}/>'
            f'<path d="{"".join(d)}" stroke="#fff" stroke-opacity="{op}" stroke-width="2" stroke-linecap="round"/>')


def font(family, weight, text):
    q = urllib.parse.urlencode({"family": f"{family}:wght@{weight}", "text": text})
    req = urllib.request.Request(f"https://fonts.googleapis.com/css2?{q}", headers={"User-Agent": UA})
    css = urllib.request.urlopen(req).read().decode()
    url = re.search(r"url\((https://[^)]+)\)", css).group(1)
    data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA})).read()
    return base64.b64encode(data).decode()


doto = font("Doto", 900, MARQUEE + HANDLE + "_" + B_RANK)
grot = font("Host Grotesk", 700, H1 + H2)
mono = font("Spline Sans Mono", 500, "".join(a + b for a, b in ROWS) + "HANDLE" + B_LABEL + B_TEXT + "RANK↗")

screws = "".join(f'<circle cx="{x}" cy="{y}" r="2.6" fill="#b4b5b8"/>'
                 for x, y in [(22, 22), (W - 22, 22), (22, H - 22), (W - 22, H - 22)])

rows = ""
for i, (k, v) in enumerate(ROWS):
    y = 240 + i * 26
    led = '<circle class="led" cx="128" cy="%d" r="3.5" fill="#ff4f00"/>' % (y - 4) if k == "STATUS" else ""
    vx = 140 if k == "STATUS" else 124
    rows += (f'<line x1="36" y1="{y - 17}" x2="520" y2="{y - 17}" stroke="#c3c4c7"/>'
             f'<text x="36" y="{y}" class="m k">{k}</text>{led}<text x="{vx}" y="{y}" class="m v">{v}</text>')

# per-glyph x instead of textLength: WebKit (Safari, GitHub app) scrambles textLength
mq_x = " ".join(f"{i * PITCH:g}" for i in range(len(MARQUEE)))
mq = f'<text y="0" x="{mq_x}" class="lcd" xml:space="preserve">{MARQUEE}</text>'

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<style>
@font-face {{ font-family: D; src: url(data:font/woff2;base64,{doto}) format("woff2"); }}
@font-face {{ font-family: G; src: url(data:font/woff2;base64,{grot}) format("woff2"); }}
@font-face {{ font-family: M; src: url(data:font/woff2;base64,{mono}) format("woff2"); }}
.lcd {{ font: 900 19px D; fill: #f0f1f3; }}
.h {{ font: 700 46px G; letter-spacing: -0.045em; }}
.m {{ font: 500 12px M; letter-spacing: 0.04em; }}
.k {{ fill: #66676b; }} .v {{ fill: #141414; }}
.run {{ animation: run 26s linear infinite; }}
@keyframes run {{ to {{ transform: translateX(-{MQ_W}px); }} }}
.cur {{ animation: blink 1.06s steps(1) infinite; }}
@keyframes blink {{ 50% {{ opacity: 0; }} }}
.led {{ animation: pulse 2.4s ease-in-out infinite; }}
@keyframes pulse {{ 50% {{ opacity: 0.45; }} }}
@media (prefers-reduced-motion: reduce) {{ .run, .cur, .led {{ animation: none; }} }}
</style>
<defs>
  <clipPath id="lcdclip"><rect x="32" y="32" width="{W - 64}" height="44" rx="8"/></clipPath>
  <filter id="sh" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-opacity="0.25"/></filter>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>
</defs>
<rect x="8" y="6" width="{W - 16}" height="{H - 18}" rx="16" fill="#e5e6e8" stroke="#000" stroke-opacity="0.1" filter="url(#sh)"/>
{screws}
{screen(32, 32, W - 64, 44, 8, 4, 0.06, stroke=True)}
<g clip-path="url(#lcdclip)"><g transform="translate(48 61)"><g class="run">{mq}<g transform="translate({MQ_W} 0)">{mq}</g></g></g></g>
<text x="34" y="138" class="h" fill="#141414">{H1}</text>
<text x="34" y="182" class="h" fill="#9b9ca0">{H2}</text>
{rows}
{screen(560, 104, 288, 164, 12, 5, 0.05)}
<text x="580" y="130" class="m" fill="#8a8b8f">HANDLE</text>
<text x="578" y="248" font-family="D" font-weight="900" font-size="52" letter-spacing="-1.5" fill="#ff4f00">{HANDLE}<tspan class="cur">_</tspan></text>
</svg>'''
open("banner.svg", "w").write(svg)
print(len(svg) // 1024, "KB")


# bounty strip: its own image so it can link to the Standoff profile
SH = 76
fonts = svg[svg.index("@font-face"):svg.index(".lcd {")]
strip = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{SH}" viewBox="0 0 {W} {SH}">
<style>
{fonts}.m {{ font: 500 12px M; letter-spacing: 0.04em; }}
.led {{ animation: pulse 2.4s ease-in-out infinite; }}
@keyframes pulse {{ 50% {{ opacity: 0.45; }} }}
@media (prefers-reduced-motion: reduce) {{ .led {{ animation: none; }} }}
</style>
<defs>
  <filter id="sh" x="-5%" y="-20%" width="110%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-opacity="0.22"/></filter>
</defs>
<rect x="8" y="4" width="{W - 16}" height="{SH - 14}" rx="14" fill="#e5e6e8" stroke="#000" stroke-opacity="0.1" filter="url(#sh)"/>
<circle class="led" cx="36" cy="35" r="3.5" fill="#ff4f00"/>
<text x="52" y="39" class="m" fill="#66676b">{B_LABEL}</text>
<text x="160" y="39" class="m" fill="#141414">{B_TEXT}</text>
{screen(W - 214, 14, 152, 42, 8, 5, 0.05)}
<text x="{W - 200}" y="39" class="m" fill="#8a8b8f">RANK</text>
<text x="{W - 76}" y="47" text-anchor="end" font-family="D" font-weight="900" font-size="30" letter-spacing="-0.5" fill="#f0f1f3">{B_RANK}</text>
<text x="{W - 36}" y="41" text-anchor="middle" font-family="M" font-size="17" fill="#141414">↗</text>
</svg>'''
open("bounty.svg", "w").write(strip)
