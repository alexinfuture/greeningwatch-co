#!/usr/bin/env python3
"""Builds greeningwatchco.com as plain static pages at the repo root.
Run from anywhere:  python3 tools/build-site/build.py
Content lives in partials/*.html, originals.json and new_watches.py. Styles are site.css and the script is site.template.js, both in this folder."""
import json, os, re, html, shutil
from new_watches import NEW, ORIGINAL_SHOTS, GIFT

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
OUT = REPO
BASE = ""
GENERATED = ["watches", "passing-it-down", "built-by-hand", "questions", "wait-list"]   # folders this script owns and rebuilds
A = "/assets"
e = lambda s: html.escape(str(s), quote=True)

D = json.load(open(os.path.join(HERE, "originals.json"), encoding="utf-8"))
COLS, MOVES, MOVE_ORDER, ORIG = D["COLLECTIONS"], D["MOVES"], D["MOVE_ORDER"], D["WATCHES"]
for w in ORIG: w["range"] = "originals"
ALL = {w["id"]: w for w in ORIG}
ALL.update({w["id"]: w for w in NEW})

U = dict(home=BASE + "/", hub=BASE + "/watches/", originals=BASE + "/watches/originals/", veterans=BASE + "/watches/veterans/",
         womens=BASE + "/watches/womens/", musicians=BASE + "/watches/musicians/", passing=BASE + "/passing-it-down/",
         built=BASE + "/built-by-hand/", questions=BASE + "/questions/", wait=BASE + "/wait-list/")
wurl = lambda i: BASE + "/watches/" + i + "/"
RANGES = dict(originals="The Originals", veterans="Veterans", womens="Women's", musicians="Musicians")
COUNTRIES = [("united-states", "United States", "In colour. Olive drab, haze grey and sky blue."),
             ("united-kingdom", "United Kingdom", "Dark and issued-looking. Black, navy and blue-grey."),
             ("canada", "Canada", "Pale, with red or yellow where it counts.")]
CNAME = {c[0]: c[1] for c in COUNTRIES}
usd = lambda w: "$" + format(w["usd"], ",") + " USD"
part = lambda n: open(os.path.join(HERE, "partials", n + ".html"), encoding="utf-8").read()

def links(h):
    h = h.replace('href="#watches" data-jump="specs"', 'href="%s#specs"' % U["originals"])
    h = h.replace('href="#built-by-hand" data-jump="movements"', 'href="%s#movements"' % U["built"])
    for old, new in (("#watches", U["hub"]), ("#wait-list", U["wait"]), ("#built-by-hand", U["built"]),
                     ("#passing-it-down", U["passing"]), ("#questions", U["questions"]), ("#home", U["home"])):
        h = h.replace('href="%s"' % old, 'href="%s"' % new)
    assert 'href="#' not in re.sub(r'href="#(reverence|pursuit|dynasty|specs|movements|united-states|united-kingdom|canada|main)"', "", h), "unconverted link"
    return h

def must(h, old, new, count=1):
    assert h.count(old) >= 1, "missing: " + old[:70]
    return h.replace(old, new) if count == 0 else h.replace(old, new, count)

IMAGES = json.load(open(os.path.join(HERE, "images.json")))  # true sizes, and which photos have an 800 px copy

def img(src, w, h, alt, lazy=True, sizes="(max-width: 560px) 92vw, 46vw"):
    extra, m = "", IMAGES.get(src)
    if m:
        w, h = m["w"], m["h"]
        if m["small"]:
            extra = ' srcset="%s/%s 800w, %s/%s %dw" sizes="%s"' % (A, src[:-4] + "-800.jpg", A, src, w, sizes)
    return '<img %ssrc="%s/%s"%s width="%d" height="%d" alt="%s">' % ('loading="lazy" ' if lazy else "", A, src, extra, w, h, e(alt))

def render(w, lazy=True):
    dims = (760, 855) if w["range"] == "originals" else (818, 1024)
    return img(w["id"] + ".jpg", dims[0], dims[1], "Greening " + w["name"], lazy)

def tile(w, big=False, role=False, gift=False):
    soon = w["range"] != "originals"
    pr = ('<span class="pr soon"><span>Coming Soon</span></span>' if soon else
          '<span class="pr"><span data-price="%s">%s</span><i>Wait List Open</i></span>' % (w["id"], usd(w)))
    attrs = ' data-branch="%s"' % w["role"].lower().replace(" ", "-") if w.get("group") else ""
    label = "" if soon else ' data-price-label="%s" aria-label="%s, %s"' % (w["id"], e(w["name"]), usd(w))
    return ('<a class="tile%s" href="%s"%s%s data-r><span class="plate" style="display:block">%s</span>%s'
            '<span class="nm">%s</span><span class="kk">%s</span>%s%s</a>') % (
        " big" if big else "", wurl(w["id"]), attrs, label, render(w),
        '<span class="role">%s</span>' % e(w["role"]) if role else "", e(w["name"]), e(w["kk"]),
        '<span class="ds">%s</span>' % e(GIFT[w["id"]] if gift else w["desc"]) if (big or gift) else "", pr)

def spec_rows(w):
    m, q, r = MOVES[w["mov"]], w["mov"] == "vk63", []
    r.append(("Movement", m["name"] + ", " + m["kind"]))
    r.append(("Oscillator" if q else "Beat rate", m["beat"]))
    r.append(("Battery life" if q else "Running time", "About 3 years (SR936SW)" if q else m["run"]))
    r.append(("Maker's accuracy range", m["acc"]))
    if m["jewels"]: r.append(("Jewels", m["jewels"]))
    r.append(("Functions", m["fn"]))
    r.append(("Case", w["cs"] + (", " + w["thick"] + " thick" if w["thick"] else "")))
    if w["lugs"]: r.append(("Lug width", w["lugs"]))
    if w["l2l"]: r.append(("Lug to lug", w["l2l"]))
    if w["bezel"]: r.append(("Bezel", w["bezel"]))
    r.append(("Crystal", w["crystal"]))
    if w["lume"]: r.append(("Lume", w["lume"]))
    r.append(tuple(w["band"]))
    r.append(("Back", w["back"]))
    r.append(("Water resistance", "Pressure tested. Rating to follow."))
    return r

def dl(rows): return '<dl class="spec">' + "".join("<div><dt>%s</dt><dd>%s</dd></div>" % (e(a), e(b)) for a, b in rows) + "</dl>"

def gallery(items):
    """items: (tag, file, w, h, alt, title, text, href, linktext)"""
    out = ['<div class="days">']
    for tag, f, w, h, alt, title, text, href, lt in items:
        out.append('<article class="day" data-r><span class="age">%s</span><div class="plate">%s</div><h3>%s</h3>%s'
                   '<p class="worn"><a class="tl" href="%s">%s</a></p></article>' % (e(tag), img(f, w, h, alt, sizes="(max-width: 700px) 92vw, 25vw"), e(title), "<p>%s</p>" % e(text) if text else "", href, e(lt)))
    return "".join(out) + "</div>"

def shot_item(wid, kind, tag):
    w = ALL[wid]; s = [x for x in w["shots"] if x[0] == kind][0]
    return (tag, "life-%s-%s.jpg" % (wid, kind), 1600, 2000, s[1], w["name"], "", wurl(wid), "See " + w["name"])  # caption used as alt, not printed

# ---------------------------------------------------------------- shell
OAK = '<symbol id="oak" viewBox="255 114 740 790"><path d="M358 754 C294 686 255 596 255 491 C255 283 420 114 625 114 C830 114 995 283 995 491 C995 596 956 686 892 754 L854 720 C911 660 943 579 943 491 C943 310 802 164 625 164 C448 164 307 310 307 491 C307 579 339 660 396 720 Z"/><path d="M625 203 C681 203 719 242 736 292 C803 271 871 337 853 405 C941 438 933 580 842 603 C796 616 740 577 683 612 C666 505 765 459 800 369 C741 425 659 454 659 555 C659 685 732 738 866 792 L798 859 L665 743 L684 898 Q625 909 566 898 L585 743 L452 859 L384 792 C518 738 591 685 591 555 C591 454 509 425 450 369 C485 459 584 505 567 612 C510 577 454 616 408 603 C317 580 309 438 397 405 C379 337 447 271 514 292 C531 242 569 203 625 203 Z"/></symbol>'

def mega():
    cols = [("originals", [(c["name"], U["originals"] + "#" + c["id"]) for c in COLS]),
            ("veterans", [(n, U["veterans"] + "#" + i) for i, n, _ in COUNTRIES]),
            ("womens", [(w["name"], wurl(w["id"])) for w in NEW if w["range"] == "womens"]),
            ("musicians", [(w["name"], wurl(w["id"])) for w in NEW if w["range"] == "musicians"])]
    out = ""
    for k, subs in cols:
        out += '<div><a class="mega-h" href="%s">%s</a>%s</div>' % (U[k], e(RANGES[k]), "".join('<a href="%s">%s</a>' % (h, e(n)) for n, h in subs))
    return out + '<a class="mega-all" href="%s">See All %d Watches</a>' % (U["hub"], len(ALL))

def page(path, title, desc, body, here=""):
    cur = lambda k: ' aria-current="page"' if here == k else ""
    doc = '''<!DOCTYPE html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s</title>
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="%(desc)s">
<script>document.documentElement.className = "js";</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Hanken+Grotesk:wght@400;600&family=Jost:wght@400;500&display=swap" rel="stylesheet">
<link rel="icon" type="image/svg+xml" href="%(A)s/greening-oak.svg">
<link rel="stylesheet" href="%(B)s/site.css">
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">%(oak)s</svg>
<a class="skip" href="#main">Skip to the page content</a>

<header class="top">
  <div class="wrap">
    <a class="brand" href="%(home)s" aria-label="Greening Watch Co. home"><svg class="oak" viewBox="0 0 740 790" aria-hidden="true"><use href="#oak" width="740" height="790"/></svg><span class="bt"><b>GREENING</b><span>Watch Company</span></span></a>
    <div class="cur" data-cur>
      <button type="button" class="cur-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="cur-menu" aria-label="Currency, US dollars. Change currency"><span class="cur-dial" aria-hidden="true"></span><span class="cur-code">USD</span><span class="cur-chev" aria-hidden="true"></span></button>
      <ul class="cur-menu" id="cur-menu" role="listbox" aria-label="Show prices in" hidden>
        <li role="option" tabindex="-1" data-cur-opt="USD" aria-selected="true"><b>USD</b><span>US dollars</span></li>
        <li role="option" tabindex="-1" data-cur-opt="CAD" aria-selected="false"><b>CAD</b><span>Canadian dollars</span></li>
      </ul>
    </div>
    <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav class="nav" id="nav" aria-label="Main">
      <button type="button" class="nav-btn%(wh)s" aria-expanded="false" aria-controls="mega">Watches<span class="cur-chev" aria-hidden="true"></span></button>
      <div class="mega" id="mega" hidden><div class="mega-in">%(mega)s</div></div>
      <a href="%(passing)s"%(c_p)s>Passing It Down</a>
      <a href="%(built)s"%(c_b)s>Built by Hand</a>
      <a href="%(questions)s"%(c_q)s>Questions</a>
      <a class="btn" href="%(wait)s">Join the Wait List</a>
    </nav>
  </div>
</header>

<main id="main">
%(body)s
</main>

<footer class="foot">
  <div class="wrap">
    <svg class="oak" viewBox="0 0 740 790" aria-hidden="true"><use href="#oak" width="740" height="790"/></svg>
    <b>GREENING</b>
    <a href="%(originals)s">The Originals</a>
    <a href="%(veterans)s">Veterans</a>
    <a href="%(womens)s">Women's</a>
    <a href="%(musicians)s">Musicians</a>
    <a href="%(passing)s">Passing It Down</a>
    <a href="%(built)s">Built by Hand</a>
    <a href="%(questions)s">Questions</a>
    <a href="%(wait)s">Join the Wait List</a>
    <p>Greening Watch Company. Prices are shown in <span data-cur-name>US dollars</span> before tax.</p>
  </div>
</footer>

<script src="%(B)s/site.js"></script>
</body>
</html>
''' % dict(U, title=e(title), desc=e(desc), A=A, B=BASE, oak=OAK, mega=mega(), body=body.strip("\n"),
           wh=" here" if here == "watches" else "", c_p=cur("passing"), c_b=cur("built"), c_q=cur("questions"))
    d = os.path.join(OUT, path.strip("/"))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(doc)

close = lambda h2, btn, href: ('<section class="sec on-slate close"><div class="wrap" data-r><div><h2>%s</h2></div>'
                               '<div class="cta-row" style="margin:0"><a class="btn" href="%s">%s</a></div></div></section>') % (h2, href, btn)

# ---------------------------------------------------------------- home
def build_home():
    h = part("home")
    a = h.index('<section class="sec" style="border-top:1px solid var(--line)">'); b = h.index('<section class="sec on-slate facts">')
    assert "13 Watches, Each Drawn" in h[a:b]
    h = h[:a] + h[b:]
    h = must(h, ">See All 13 Watches</a>", ">See the Watches</a>", 0)
    h = must(h, "<dd>models run on an automatic movement", "<dd>Originals run on an automatic movement")
    h = must(h, "on every automatic, from a full wind.", "on every automatic in The Originals, from a full wind.")
    doors = [("originals", "scene-hug.jpg", 980, 1225, "A father kneels in a front hallway and hugs his son, with a Greening First Light on the hand resting on the boy's back", "Wait List Open", "13 watches to wear now and hand down later."),
             ("veterans", "life-thirteen-klicks-close.jpg", 1600, 2000, ALL["thirteen-klicks"]["shots"][0][2], "Coming Soon", "9 watches for those who served, by country and branch."),
             ("womens", "life-keepsake-wide.jpg", 1600, 2000, ALL["keepsake"]["shots"][1][2], "Coming Soon", "2 watches at 31 mm, each with one fine copper line."),
             ("musicians", "life-twelfth-fret-close.jpg", 1600, 2000, ALL["twelfth-fret"]["shots"][0][2], "Coming Soon", "4 watches for the pianist, guitarist, bassist and singer.")]
    sec = ['<section class="sec" style="border-top:1px solid var(--line)"><div class="wrap"><div class="days-head" data-r>'
           '<div style="grid-column:1 / span 7"><p class="label">The watches</p><h2>Four Ranges, <span class="mk">Each Drawn for the Person Wearing It</span></h2></div>'
           '<p>Every Greening dial carries one idea that the right person reads straight away.</p></div><div class="doors">']
    for k, f, w, hh, alt, tag, line in doors:
        sec.append('<a class="door" href="%s" data-r><div class="plate">%s</div><span class="tag">%s</span><h3>%s</h3><p>%s</p><span class="tl">See %s</span></a>'
                   % (U[k], img(f, w, hh, alt, sizes="(max-width: 560px) 92vw, (max-width: 900px) 46vw, 24vw"), tag, e(RANGES[k]), e(line), e(RANGES[k])))
    sec.append("</div></div></section>\n\n  ")
    i = h.index("</section>") + len("</section>")
    h = h[:i] + "\n\n  " + "".join(sec) + h[i:].lstrip()
    page("/", "Greening Watch Co. | Watches Built by Hand, One at a Time",
         "Greening watches are built by hand, one at a time, to wear every day and keep for good. See The Originals, Veterans, Women's and Musicians ranges.", links(h))

# ---------------------------------------------------------------- hub
def build_hub():
    ranges = [("originals", "13 watches in three collections, drawn to be worn every day and handed down.", "Wait List Open",
               [(c["name"], U["originals"] + "#" + c["id"]) for c in COLS], ["first-light", "firmament", "homeward-gmt", "origin"]),
              ("veterans", "9 watches for those who served, three for each country. Each carries a detail only that branch will read.", "Coming Soon",
               [(n, U["veterans"] + "#" + i) for i, n, _ in COUNTRIES], ["azimuth", "heart-of-oak", "high-flight", "wild-blue"]),
              ("womens", "2 watches at 31 mm, each with one fine copper line on the dial.", "Coming Soon", [], ["stillwater", "keepsake"]),
              ("musicians", "4 watches for the pianist, the guitarist, the bassist and the singer.", "Coming Soon", [], ["sostenuto", "twelfth-fret", "root-note", "passaggio"])]
    b = ['<section class="phead"><div class="wrap" data-r><p class="label">The watches</p>'
         '<h1>Four Ranges, %d Watches, <span class="mk">One Pair of Hands</span></h1>'
         '<p class="lede">The Originals are built to order and the wait list is open. Veterans, Women\'s and Musicians are coming soon.</p></div></section>' % len(ALL)]
    for k, line, tag, subs, th in ranges:
        b.append('<section class="range" id="%s"><div class="wrap grid"><div class="copy" data-r><span class="tag">%s</span><h2>%s</h2><p class="lede">%s</p>%s'
                 '<div class="cta-row"><a class="btn" href="%s">See %s</a></div></div><div class="thumbs" data-r>%s</div></div></section>' % (
                     k, tag, e(RANGES[k]), e(line),
                     '<p class="jumps">%s</p>' % "".join('<a href="%s">%s</a>' % (hh, e(n)) for n, hh in subs) if subs else "",
                     U[k], e(RANGES[k]),
                     "".join('<a href="%s"><span class="plate" style="display:block">%s</span>%s</a>' % (wurl(i), render(ALL[i]), e(ALL[i]["name"])) for i in th)))
    page("/watches/", "The Watches | Greening Watch Co.", "Four ranges of Greening watches. The Originals, Veterans, Women's and Musicians.", "\n".join(b), "watches")

# ---------------------------------------------------------------- originals
def build_originals():
    h = part("watches")
    cols = []
    for c in COLS:
        lst = [w for w in ORIG if w["col"] == c["id"]]
        cols.append('<section class="col" id="%s"><div class="col-head" data-r><h2>%s</h2><p>%s %d watches.</p></div><div class="tiles">%s'
                    '<div class="note %s" data-r><b>%s</b>%s</div></div></section>' % (
                        c["id"], e(c["name"]), e(c["line"]), len(lst), "".join(tile(w, i == 0) for i, w in enumerate(lst)), c["span"], e(c["note"][0]), e(c["note"][1])))
    h = must(h, '<div class="wrap" id="cols"></div>', '<div class="wrap" id="cols">' + "".join(cols) + "</div>")
    h = must(h, '<p class="label">The watches</p>', '<p class="label">The Originals</p>')
    i = h.index("</p>", h.index('class="lede"')) + 4
    h = h[:i] + '\n      <p class="jumps">%s<a href="#specs">Specifications</a></p>' % "".join('<a href="#%s">%s</a>' % (c["id"], e(c["name"])) for c in COLS) + h[i:]
    h = re.sub(r'<button class="pick-row" type="button" data-open="([a-z-]+)">', lambda m: '<a class="pick-row" href="%s">' % wurl(m.group(1)), h)
    h = h.replace("</button>", "</a>")
    rows = []
    for w in ORIG:
        m = MOVES[w["mov"]]; pend = "Being confirmed"
        cells = [m["name"], m["beat"], m["run"], w["cs"] + (", " + w["thick"] + " thick" if w["thick"] else ""), w["lugs"] or pend, w["crystal"], w["lume"] or pend, w["back"]]
        rows.append('<tr><th scope="row"><a class="tlink" href="%s">%s</a></th>%s</tr>' % (wurl(w["id"]), e(w["name"]), "".join("<td>%s</td>" % e(c) for c in cells)))
    h = must(h, '<tbody id="spec-body"></tbody>', '<tbody id="spec-body">' + "".join(rows) + "</tbody>")
    h = must(h, "Specifications for All 13 Watches", "Specifications for All 13 Originals")
    page("/watches/originals/", "The Originals | Greening Watch Co.",
         "The 13 original Greening watches in three collections, Reverence, Pursuit and Dynasty, with prices and full specifications.", links(h), "watches")

# ---------------------------------------------------------------- veterans / womens / musicians
def build_veterans():
    vets = [w for w in NEW if w["range"] == "veterans"]
    b = ['<section class="phead"><div class="wrap" data-r><p class="label">Veterans</p>'
         '<h1>For Those Who Served, <span class="mk">and Those Still Serving</span></h1>'
         '<p class="lede">Nine watches, three for each country. Each one carries a detail that only someone from that branch will read.</p>'
         '<p class="lede">Buying for someone who served? The note under each watch explains what they\'ll see in it, so you can choose with confidence.</p>'
         '<p class="soon">Coming Soon</p><p class="jumps">%s</p>'
         '<div class="filter" role="group" aria-label="Show one branch"><button type="button" data-branch-btn="all" aria-pressed="true">All Branches</button>'
         '<button type="button" data-branch-btn="army" aria-pressed="false">Army</button><button type="button" data-branch-btn="navy" aria-pressed="false">Navy</button>'
         '<button type="button" data-branch-btn="air-force" aria-pressed="false">Air Force</button></div></div></section>'
         % "".join('<a href="#%s">%s</a>' % (i, n) for i, n, _ in COUNTRIES)]
    for i, n, look in COUNTRIES:
        b.append('<section class="col" id="%s"><div class="wrap"><div class="col-head" data-r><h2>%s</h2><p>%s</p></div><div class="tiles t3">%s</div></div></section>'
                 % (i, n, e(look), "".join(tile(w, role=True, gift=True) for w in vets if w["group"] == i)))
    b.append('<section class="sec" style="background:var(--paper-2)"><div class="wrap"><div class="days-head" data-r><div style="grid-column:1 / span 7">'
             '<p class="label">After the uniform</p><h2>Worn on the Days <span class="mk">That Come After</span></h2></div>'
             '<p>A dock, a hillside, a snowy trail. The watch goes where you go now.</p></div>%s</div></section>' % gallery([
                 shot_item("underway", "close", "United States · Navy"), shot_item("stag", "close", "United Kingdom · Army"),
                 shot_item("thirteen-klicks", "wide", "Canada · Army"), shot_item("high-flight", "wide", "Canada · Air Force")]))
    b.append('<section style="padding:2.4rem 0 3rem"><div class="wrap"><p class="fine" data-r>No official badge, crest, flag or motto appears on any Greening watch. '
             'The details are colours, numbers and shapes. Greening Watch Company isn\'t affiliated with or endorsed by any armed force or government.</p></div></section>')
    b.append(close("See the Rest of the Watches", "See All %d Watches" % len(ALL), U["hub"]))
    page("/watches/veterans/", "Veterans | Greening Watch Co.",
         "Nine Greening watches for those who served in the United States, the United Kingdom and Canada, by army, navy and air force. Coming soon.", "\n".join(b), "watches")

def build_womens():
    ws = [w for w in NEW if w["range"] == "womens"]
    b = ['<section class="phead"><div class="wrap" data-r><p class="label">Women\'s</p>'
         '<h1>Two Watches at 31 mm, <span class="mk">Each Drawn With One Copper Line</span></h1>'
         '<p class="lede">Smaller cases, softer colours and copper where the other ranges use gold or steel.</p><p class="soon">Coming Soon</p></div></section>',
         '<section class="col"><div class="wrap"><div class="tiles t2">%s</div></div></section>' % "".join(tile(w, big=False) for w in ws),
         '<section class="sec" style="background:var(--paper-2)"><div class="wrap"><div class="days-head" data-r><div style="grid-column:1 / span 7">'
         '<p class="label">Worn every day</p><h2>For Every Ribbon, Sash and Lace <span class="mk">You\'ve Ever Tied</span></h2></div>'
         '<p>Keepsake is the answer to a father tying his son\'s cleats. Stillwater is for the quiet hour before the house wakes up.</p></div>%s</div></section>' % gallery([
             shot_item("keepsake", "close", "Keepsake"), shot_item("keepsake", "wide", "Keepsake"),
             shot_item("stillwater", "close", "Stillwater"), shot_item("stillwater", "wide", "Stillwater")]),
         close("See the Rest of the Watches", "See All %d Watches" % len(ALL), U["hub"])]
    page("/watches/womens/", "Women's | Greening Watch Co.",
         "Two Greening watches at 31 mm with copper accents. Stillwater in robin's-egg blue and Keepsake in baby pink. Coming soon.", "\n".join(b), "watches")

def build_musicians():
    ms = [w for w in NEW if w["range"] == "musicians"]
    b = ['<section class="phead"><div class="wrap" data-r><p class="label">Musicians</p>'
         '<h1>Four Watches for <span class="mk">the People Who Play</span></h1>'
         '<p class="lede">One each for the pianist, the guitarist, the bassist and the singer. Every dial has details a player will spot and nobody else will.</p>'
         '<p class="soon">Coming Soon</p></div></section>',
         '<section class="col"><div class="wrap"><div class="tiles">%s</div></div></section>' % "".join(tile(w, role=True) for w in ms),
         '<section class="sec" style="background:var(--paper-2)"><div class="wrap"><div class="days-head" data-r><div style="grid-column:1 / span 7">'
         '<p class="label">At the instrument</p><h2>Built to Stay <span class="mk">Out of the Way While You Play</span></h2></div>'
         '<p>Slim cases and leather straps where a bracelet would knock the keys or scratch the neck.</p></div>%s</div></section>' % gallery([
             shot_item("sostenuto", "close", "Pianist"), shot_item("twelfth-fret", "close", "Guitarist"),
             shot_item("root-note", "wide", "Bassist"), shot_item("passaggio", "wide", "Vocalist")]),
         close("See the Rest of the Watches", "See All %d Watches" % len(ALL), U["hub"])]
    page("/watches/musicians/", "Musicians | Greening Watch Co.",
         "Four Greening watches for the pianist, guitarist, bassist and vocalist, each with details only a player will spot. Coming soon.", "\n".join(b), "watches")

# ---------------------------------------------------------------- watch pages
def build_watch(w, sibs):
    rk = w["range"]; soon = rk != "originals"
    if soon:
        label = " · ".join([RANGES[rk]] + ([CNAME[w["group"]]] if w.get("group") else []) + [w["role"]])
        buy = '<p class="price soon">Coming Soon</p>' + dl([("Design", w["spec"])])
        shots = [("life-%s-%s.jpg" % (w["id"], k), 1600, 2000, cap, alt) for k, cap, alt in w["shots"]]
        nods_h = {"veterans": "What Only You Will Read on This Dial", "womens": "What's Drawn on the Dial", "musicians": "What a Player Will Spot"}[rk]
        nods = ('<section class="sec" style="background:var(--paper-2)"><div class="wrap"><div data-r><p class="label">On the dial</p><h2>%s</h2></div>'
                '<div class="nodgrid">%s</div></div></section>') % (nods_h, "".join('<div data-r><h3>%s</h3><p>%s</p></div>' % (e(t), e(x)) for t, x in w["nods"]))
    else:
        c = [x for x in COLS if x["id"] == w["col"]][0]
        label = c["name"] + " Collection"
        buy = ('<p class="price"><span data-price="%s">%s</span><small>before tax</small></p><p class="stat">Built to order. The wait list is open.</p>'
               '<div class="cta-row"><a class="btn" href="%s?watch=%s">Join the Wait List for %s</a></div>%s') % (w["id"], usd(w), U["wait"], w["id"], e(w["name"]), dl(spec_rows(w)))
        shots = ORIGINAL_SHOTS.get(w["id"], [])
        nods = ""
    b = ['<div class="wrap"><p class="crumbs"><a href="%s">Watches</a><span>/</span><a href="%s">%s</a><span>/</span>%s</p></div>' % (U["hub"], U[rk], e(RANGES[rk]), e(w["name"])),
         '<section class="wp"><div class="wrap grid"><figure class="pic" data-r><div class="plate">%s</div></figure><div class="copy" data-r>'
         '<p class="label">%s</p><h1>%s</h1><p class="kk">%s</p><p class="desc">%s</p>%s</div></div></section>' % (render(w, False), e(label), e(w["name"]), e(w["kk"]), e(w["desc"]), buy),
         nods]
    if shots:
        figs = "".join('<figure data-r><div class="plate%s">%s</div></figure>' % (" wide" if sw > sh else "", img(f, sw, sh, cap)) for f, sw, sh, cap, alt in shots)  # the short caption is the alt text, nothing is printed under the photo
        b.append('<section class="sec"><div class="wrap"><div class="shots%s">%s</div></div></section>' % (" one" if len(shots) == 1 else "", figs))
    i = sibs.index(w); prev, nxt = sibs[i - 1], sibs[(i + 1) % len(sibs)]
    b.append('<nav class="more" aria-label="More in %s"><div class="wrap"><a href="%s"><span>Previous</span><b>%s</b></a><a class="mid tl" href="%s">All of %s</a>'
             '<a class="next" href="%s"><span>Next</span><b>%s</b></a></div></nav>' % (e(RANGES[rk]), wurl(prev["id"]), e(prev["name"]), U[rk], e(RANGES[rk]), wurl(nxt["id"]), e(nxt["name"])))
    page("/watches/%s/" % w["id"], "%s | Greening Watch Co." % w["name"], w["desc"], "\n".join(x for x in b if x), "watches")

# ---------------------------------------------------------------- the other pages
def build_rest():
    h = part("passing-it-down")
    h = must(h, ">See All 13 Watches</a>", ">See the Watches</a>")
    page("/passing-it-down/", "Passing It Down | Greening Watch Co.", "A Greening is worn first and handed down later. Count the birthdays until it's theirs.", links(h), "passing")

    h = part("built-by-hand")
    cards = []
    for k in MOVE_ORDER:
        m = MOVES[k]; q = k == "vk63"; models = [w["name"] for w in ORIG if w["mov"] == k]
        rows = [("Oscillator" if q else "Beat rate", m["beat"]), ("Battery life" if q else "Running time", "About 3 years" if q else m["run"])]
        if m["jewels"]: rows.append(("Jewels", m["jewels"]))
        rows.append(("Maker's accuracy range", m["acc"]))
        cards.append('<article class="mcard" data-r><h3>%s</h3><p class="does">%s.</p><dl>%s</dl><p class="wind">%s</p><p class="in"><b>%s</b>%s</p></article>' % (
            e(m["name"]), e(m["does"]), "".join("<div><dt>%s</dt><dd>%s</dd></div>" % (e(a), e(b)) for a, b in rows), e(m["wind"]),
            "Inside" if len(models) == 1 else "Inside %d models" % len(models), e(", ".join(models))))
    h = must(h, '<div class="mcards" id="mcards"></div>', '<div class="mcards" id="mcards">' + "".join(cards) + "</div>")
    h = must(h, "Ten of the 13 watches are automatic.", "Ten of the 13 Originals are automatic.")
    h = must(h, "See the Specifications for All 13 Watches", "See the Specifications for The Originals")
    page("/built-by-hand/", "Built by Hand | Greening Watch Co.", "How each Greening watch is assembled, timed and tested by one person, and the movement inside each model.", links(h), "built")

    h = part("wait-list")
    opts = "".join('<option value="%s" data-opt="%s">%s (%s)</option>' % (w["id"], w["id"], e(w["name"]), usd(w)) for w in ORIG)
    h = must(h, "<option value=\"\">I'm still deciding</option>", "<option value=\"\">I'm still deciding</option>" + opts)
    page("/wait-list/", "Join the Wait List | Greening Watch Co.", "Put your name down for a Greening watch. Each one is built after someone asks for it.", links(h), "wait")

    h = part("questions")
    h = must(h, "<p>Prices run from ", "<p>The Originals run from ")
    h = must(h, "Ten models use an automatic movement", "Ten of the 13 Originals use an automatic movement")
    q = "<details><summary>How Much Does a Greening Cost?</summary>"
    h = must(h, q, "<details><summary>When Will the Veterans, Women's and Musicians Watches Be Ready?</summary><p>They're coming soon. The Originals are the watches you can put your name down for today.</p></details>\n        " + q)
    page("/questions/", "Questions | Greening Watch Co.", "Answers about how Greening watches are built, what they cost, the movements inside and the wait list.", links(h), "questions")

def build_js():
    t = open(os.path.join(HERE, "site.template.js"), encoding="utf-8").read()
    t = t.replace("/*PRICES*/{}", json.dumps({w["id"]: [w["usd"], w["cad"]] for w in ORIG}))
    t = t.replace("/*NAMES*/{}", json.dumps({w["id"]: w["name"] for w in ORIG}))
    t = t.replace("/*WAIT_URL*/", U["wait"])
    open(os.path.join(OUT, "site.js"), "w", encoding="utf-8").write(t)

def main():
    for d in GENERATED:
        if os.path.isdir(os.path.join(OUT, d)): shutil.rmtree(os.path.join(OUT, d))
    shutil.copy(os.path.join(HERE, "site.css"), os.path.join(OUT, "site.css"))
    build_home(); build_hub(); build_originals(); build_veterans(); build_womens(); build_musicians(); build_rest(); build_js()
    for rk in RANGES:
        if rk == "originals":
            sibs = ORIG
        else:
            sibs = [w for w in NEW if w["range"] == rk]
        for w in sibs: build_watch(w, sibs)
    n = sum(1 for r, _, f in os.walk(OUT) for x in f if x == "index.html")
    print("built", n, "pages")

if __name__ == "__main__":
    main()
