"""
Build ZB Media Group's HVAC cold call playbook as a Word document.

Structure:
  - Title page + approach
  - The math (100 dials = 1 client, but the money is in follow-up)
  - When to call
  - Pre-call research (5 minutes beats 500 untargeted dials)
  - The opening — "have I caught you at a bad time?"
  - The hook — with specific review-count observation
  - While they're looking at it
  - Qualifying questions
  - The pitch — $500 setup + $50/$99 plans + client portal
  - Objection handling — 16 Shelby-style scripts
  - Closing moves
  - Voicemail + follow-up
  - Follow-up cadence (5-12 touches)
  - Energy and tonality (delivery is 85%)
  - Red flags
  - Tracking
  - Mental game

Output: cold-call-guide.docx in the project root.
"""

import os
from docx import Document
from docx.shared import Pt, RGBColor, Inches, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

# ---------------------------------------------------------------------------
# Style helpers
# ---------------------------------------------------------------------------

ACCENT = RGBColor(0xE0, 0x73, 0x38)      # brand orange
INK = RGBColor(0x1A, 0x1C, 0x1E)         # near-black body
MUTED = RGBColor(0x6B, 0x72, 0x80)       # muted gray


def set_font(run, name="Aptos", size=11, color=INK, bold=False, italic=False):
    run.font.name = name
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.bold = bold
    run.italic = italic
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    rFonts.set(qn("w:ascii"), name)
    rFonts.set(qn("w:hAnsi"), name)


def add_heading(doc, text, level=1, spacing_before=18, spacing_after=8):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(spacing_before)
    p.paragraph_format.space_after = Pt(spacing_after)
    run = p.add_run(text)
    if level == 0:
        set_font(run, size=28, color=INK, bold=True)
    elif level == 1:
        set_font(run, size=18, color=ACCENT, bold=True)
    elif level == 2:
        set_font(run, size=14, color=INK, bold=True)
    else:
        set_font(run, size=12, color=INK, bold=True)
    return p


def add_body(doc, text, italic=False, color=INK, size=11, space_after=6):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.35
    run = p.add_run(text)
    set_font(run, size=size, color=color, italic=italic)
    return p


def add_script_box(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.3)
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.line_spacing = 1.4
    run = p.add_run(text)
    set_font(run, size=11, color=INK, italic=True)
    pPr = p._element.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    left = OxmlElement("w:left")
    left.set(qn("w:val"), "single")
    left.set(qn("w:sz"), "18")
    left.set(qn("w:space"), "8")
    left.set(qn("w:color"), "E07338")
    pBdr.append(left)
    pPr.append(pBdr)
    return p


def add_bullet(doc, text, bold_prefix=None):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.3
    if bold_prefix:
        r1 = p.add_run(bold_prefix + " ")
        set_font(r1, size=11, bold=True)
        r2 = p.add_run(text)
        set_font(r2, size=11)
    else:
        run = p.add_run(text)
        set_font(run, size=11)
    return p


def add_numbered(doc, text):
    p = doc.add_paragraph(style="List Number")
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.3
    run = p.add_run(text)
    set_font(run, size=11)
    return p


def add_objection(doc, objection, response):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(4)
    r1 = p.add_run("“" + objection + "”")
    set_font(r1, size=12, color=INK, bold=True)
    add_script_box(doc, response)


def add_divider(doc):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(8)
    pPr = p._element.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "6")
    bottom.set(qn("w:space"), "1")
    bottom.set(qn("w:color"), "DDDDDD")
    pBdr.append(bottom)
    pPr.append(pBdr)


def add_table(doc, headers, rows, header_bg="1A1C1E"):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.autofit = True
    for i, h in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = ""
        para = cell.paragraphs[0]
        para.paragraph_format.space_after = Pt(0)
        run = para.add_run(h)
        set_font(run, size=11, color=RGBColor(0xFF, 0xFF, 0xFF), bold=True)
        tcPr = cell._tc.get_or_add_tcPr()
        shd = OxmlElement("w:shd")
        shd.set(qn("w:val"), "clear")
        shd.set(qn("w:color"), "auto")
        shd.set(qn("w:fill"), header_bg)
        tcPr.append(shd)
    for r_idx, row in enumerate(rows, start=1):
        for c_idx, val in enumerate(row):
            cell = table.rows[r_idx].cells[c_idx]
            cell.text = ""
            para = cell.paragraphs[0]
            para.paragraph_format.space_after = Pt(0)
            run = para.add_run(val)
            set_font(run, size=10.5)
            if r_idx % 2 == 0:
                tcPr = cell._tc.get_or_add_tcPr()
                shd = OxmlElement("w:shd")
                shd.set(qn("w:val"), "clear")
                shd.set(qn("w:color"), "auto")
                shd.set(qn("w:fill"), "F7F5EF")
                tcPr.append(shd)
    tbl = table._tbl
    tblPr = tbl.find(qn("w:tblPr"))
    borders = OxmlElement("w:tblBorders")
    for edge in ["top", "left", "bottom", "right", "insideH", "insideV"]:
        b = OxmlElement(f"w:{edge}")
        b.set(qn("w:val"), "single")
        b.set(qn("w:sz"), "4")
        b.set(qn("w:color"), "E5E7EB")
        borders.append(b)
    tblPr.append(borders)
    return table


def add_page_break(doc):
    doc.add_page_break()


# ---------------------------------------------------------------------------
# Build the document
# ---------------------------------------------------------------------------

doc = Document()

for section in doc.sections:
    section.top_margin = Cm(2)
    section.bottom_margin = Cm(2)
    section.left_margin = Cm(2.2)
    section.right_margin = Cm(2.2)

style = doc.styles["Normal"]
style.font.name = "Aptos"
style.font.size = Pt(11)

# ---------------------------------------------------------------------------
# TITLE PAGE
# ---------------------------------------------------------------------------

p = doc.add_paragraph()
p.paragraph_format.space_before = Pt(80)
p.paragraph_format.space_after = Pt(0)
run = p.add_run("The ZB Media Group")
set_font(run, size=20, color=MUTED)

p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(6)
run = p.add_run("Cold Call Playbook")
set_font(run, size=40, color=INK, bold=True)

p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(32)
run = p.add_run("Selling pre-built websites to HVAC contractors")
set_font(run, size=16, color=ACCENT, italic=True)

add_divider(doc)

add_body(
    doc,
    "You're not selling a website. You're delivering a gift. "
    "You've already built a live working site for the business — their real info, "
    "their reviews, their service area, on a modern mobile-first design. "
    "You're calling to hand it to them.",
    size=12,
    space_after=10,
)

add_body(
    doc,
    "That's the whole game. Lead with the gift. Let the site sell itself. "
    "Your job on the phone is to get them to look at it.",
    size=12,
    space_after=10,
)

add_body(
    doc,
    "Most cold callers fail because they're asking for something — time, attention, money. "
    "You're not. You're offering something: a finished product with their name on it. "
    "That flips the entire dynamic.",
    size=12,
    space_after=10,
)

add_body(
    doc,
    "One more thing before we start — most sales don't close on the first call. "
    "They close between the 5th and 12th touch. The first call plants the flag. "
    "The follow-ups close the deal. Keep calling. Keep texting. Keep showing up.",
    size=12,
    space_after=10,
    italic=True,
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 1. THE MATH
# ---------------------------------------------------------------------------

add_heading(doc, "1.  The Math", level=1)

add_body(doc, "Budget for volume. Realistic funnel from cold call to paying client:")

add_table(
    doc,
    headers=["Stage", "Typical Rate", "Of 100 dials"],
    rows=[
        ["Dials that get answered", "~40%", "40 answered"],
        ["Answered calls that become real conversations", "~60%", "25 conversations"],
        ["Conversations where they actually open the link", "~40%", "10 link opens"],
        ["Link opens that become interested follow-ups", "~30%", "3 interested"],
        ["Interested prospects that become paying clients", "~33%", "1 client"],
    ],
)

add_body(
    doc,
    "So roughly 100 dials = 1 client. If you want 5 clients this month, plan on 500 dials. "
    "Track it religiously — the numbers drift over time and show you what to fix.",
    space_after=10,
)

add_body(
    doc,
    "Don't let a run of 20 Nos break you. That's normal. Most days are all Nos. "
    "But the numbers work — if you work the follow-ups.",
)

add_body(
    doc,
    "Most sales happen between the 5th and 12th touch. Not the first call. "
    "The first call is where you plant the flag, not where you close. "
    "Reps who quit after 2 calls leave 80% of the money on the table.",
    italic=True,
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 2. WHEN TO CALL
# ---------------------------------------------------------------------------

add_heading(doc, "2.  When to Call", level=1)

add_heading(doc, "Best windows (Tues–Thurs)", level=2)
add_bullet(doc, "— before they roll out to jobs. Best for reaching the owner directly.", bold_prefix="8:00–9:30 AM")
add_bullet(doc, "— lunch break, phones get checked.", bold_prefix="12:00–1:30 PM")
add_bullet(doc, "— wrapping up the day, reachable but tired.", bold_prefix="4:00–5:30 PM")

add_heading(doc, "Avoid", level=2)
add_bullet(doc, "Monday mornings (catching up on the weekend backlog).")
add_bullet(doc, "Friday afternoons (mentally checked out).")
add_bullet(doc, "11:30 AM–12 PM (mid-morning rush / lunch prep).")
add_bullet(doc, "After 6 PM (personal time — respect it).")
add_bullet(doc, "Long weekends and holidays.")

add_heading(doc, "Weather matters for HVAC", level=2)
add_body(
    doc,
    "Heatwave or cold snap? They're slammed — defer the call. "
    "Mild week? Gold. They're under-booked and will actually listen.",
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 3. PRE-CALL RESEARCH
# ---------------------------------------------------------------------------

add_heading(doc, "3.  Pre-Call Research (5 Minutes)", level=1)

add_body(
    doc,
    "Five minutes of research before you dial beats 500 untargeted calls. "
    "The difference between sounding like a mass caller and sounding like someone "
    "who actually looked them up lives in the first 30 seconds. Do the work.",
    italic=True,
)

add_heading(doc, "Pull up their Google Business Profile and note", level=2)

add_numbered(doc, "Business name, city, phone number.")
add_numbered(doc, "Exact Google review count and star rating (you'll quote this in the hook — specificity = credibility).")
add_numbered(doc, "Whether they have a website linked on their GBP. If not, that's your hook.")
add_numbered(doc, "Their listed service area.")
add_numbered(doc, "Skim the 3 most recent reviews — one specific service or customer name can be gold.")
add_numbered(doc, "Owner's name if listed (call and ask for them by name).")

add_heading(doc, "Also open on your desk", level=2)
add_bullet(doc, "The landing page URL for this specific business.")
add_bullet(doc, "Your Calendly link, ready to share.")
add_bullet(doc, "A phone that can send texts — the 'let me text you the link' move is the single most effective thing in this playbook.")

add_body(
    doc,
    "If you can reference one specific detail about their business in the first 30 seconds, "
    "you don't sound like a mass caller. That's the whole difference.",
    size=12,
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 4. THE OPENING
# ---------------------------------------------------------------------------

add_heading(doc, "4.  The Opening (First 15 Seconds)", level=1)

add_heading(doc, "Script", level=2)
add_script_box(
    doc,
    "Hey, my name is [Name] with ZB Media Group. Have I caught you at a bad time?"
)

add_body(
    doc,
    "Then shut up. Let them answer. This one line does all the heavy lifting — it's the most important sentence in the entire call.",
)

add_heading(doc, "What happens next", level=2)

add_body(doc, "If they say 'no, what's up?' (most common, ~70% of the time):", space_after=2)
add_script_box(
    doc,
    "Appreciate that. Quick reason for the call — are you the owner over there?  ...  "
    "Great. So I actually built a free sample website for [Business Name] this morning and just wanted to show it to you."
)

add_body(doc, "If they say 'actually yes, it's a bad time':", space_after=2)
add_script_box(
    doc,
    "No worries at all — when's a better time to catch you? Quick context: I built a free sample website for [Business Name] "
    "and just wanted to show it to you. Would [tomorrow morning / later this afternoon] work?"
)

add_body(doc, "If you get a gatekeeper (spouse, dispatcher, receptionist):", space_after=2)
add_script_box(
    doc,
    "Hey, my name is [Name] with ZB Media Group. Have I caught you at a bad time?  ...  "
    "Appreciate it. Could I grab [Owner's name if known / whoever runs the place] for a sec? "
    "I'm not selling anything — I actually built them a free website and want to show it to them."
)

add_heading(doc, "Why “have I caught you at a bad time?” works", level=2)
add_bullet(
    doc,
    "it expects a 'yes.' When they say 'no,' they've pattern-interrupted themselves, not you. You're not pushing — they feel in control.",
    bold_prefix="It's an accusation audit —",
)
add_bullet(
    doc,
    "cold callers start with 'how are you today?' or 'got a minute?' which is obviously a setup. This one sounds like a person, not a script.",
    bold_prefix="It doesn't sound like a cold call —",
)
add_bullet(
    doc,
    "you offered them the easy out first. Saying no now feels ruder than hearing you out.",
    bold_prefix="It flips the politeness dynamic —",
)
add_bullet(
    doc,
    "if they say it's a bad time, you get a specific callback window instead of a hang-up. Either way you advance.",
    bold_prefix="No dead ends —",
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 5. THE HOOK
# ---------------------------------------------------------------------------

add_heading(doc, "5.  The Hook (Next 30 Seconds)", level=1)

add_body(
    doc,
    "You've got roughly 30 seconds to prove this isn't a mass call. Name the specific problem, show you've already solved it, earn the link click.",
)

add_heading(doc, "Script", level=2)

add_script_box(
    doc,
    "Okay, quick context — I build websites for HVAC guys in the GTA. Saw [Business Name]'s got [X] reviews "
    "and a solid rating on Google, but no website linked on your profile, which means when somebody Googles you "
    "from outside Maps, nothing comes up. So I went ahead and threw one together for you this morning — "
    "your info, your reviews, your service area, built for phones since that's where most of your customers are looking. "
    "It's live right now. Easier if I just text you the link so you can pull it up while we talk — cool to send it to the number I called?"
)

add_heading(doc, "The 30-second structure", level=2)

add_table(
    doc,
    headers=["Seconds", "What you say", "What it does"],
    rows=[
        ["0–5", "Okay, quick context — I build websites for HVAC guys in the GTA.", "Who you are. No ceremony."],
        ["5–15", "Saw [Biz]'s got [X] reviews… but no website linked on your profile, which means when somebody Googles you from outside Maps, nothing comes up.", "Names their problem — usually one they didn't know they had. Credibility + intrigue."],
        ["15–25", "So I went ahead and threw one together for you this morning — your info, reviews, service area, built for phones. It's live right now.", "You built the solution before the call. No vaporware."],
        ["25–30", "Easier if I just text you the link so you can pull it up while we talk — cool to send it to the number I called?", "Micro-commitment. Easiest yes they'll say on this call."],
    ],
)

add_heading(doc, "Delivery notes", level=2)
add_bullet(doc, "micro-pause before the number. 'Saw you've got [beat] 186 reviews.' Makes them register you actually looked.", bold_prefix="“Saw [Biz]'s got [X] reviews” —")
add_bullet(doc, "slow down. This is the problem reveal — most owners don't realize they have this gap. Let it land.", bold_prefix="“Nothing comes up” —")
add_bullet(doc, "casual again. Breezy. Like it wasn't a big deal. The contrast between serious (the problem) and casual (the solution) is what makes you sound capable.", bold_prefix="“Threw one together” —")
add_bullet(doc, "reaching-for-phone energy. Assume the yes.", bold_prefix="“Cool to send it to the number I called?” —")

add_body(
    doc,
    "Delivery is 85% of this. Words are 15%. You can read the script perfectly and still lose the call if the tone is wrong. "
    "Record yourself. Listen back. The first 10 times you will be shocked at how stiff you sound.",
    italic=True,
    color=MUTED,
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 6. WHILE THEY'RE LOOKING AT IT
# ---------------------------------------------------------------------------

add_heading(doc, "6.  While They're Looking At It", level=1)

add_body(
    doc,
    "The moment they open the link is the most important moment of the entire call. "
    "Don't sell. Narrate briefly. Then shut up. The site is the pitch.",
)

add_heading(doc, "Script", level=2)
add_script_box(
    doc,
    "Takes a couple seconds to load. You'll see a hero up top with three tabs — heating, cooling, air quality. "
    "Scroll down and you'll see your services, your actual Google reviews pulled in, a service area map with your address pinned, "
    "and a booking section at the bottom. Look through it — I'll just be quiet for a second."
)

add_body(
    doc,
    "Then actually shut up. 30 to 60 seconds of silence. This is the hardest part of the call — "
    "nearly every rep wants to fill it. Don't. Let the site do its work.",
    italic=True,
)

add_body(doc, "After ~60 seconds, break the silence with:", space_after=2)
add_script_box(doc, "So — what's your honest reaction?")

add_heading(doc, "Common reactions and what to do", level=2)
add_bullet(doc, "→ Good sign. Skip to qualifying questions (Section 7).", bold_prefix="“Wow, that's nice.”")
add_bullet(doc, "→ 'Google Maps. Public info.' Back to the site.", bold_prefix="“Where did you get my info?”")
add_bullet(doc, "→ Do NOT quote. Qualify first. See Section 8.", bold_prefix="“How much does this cost?”")
add_bullet(doc, "→ 'Yes — it's yours. We just need to decide what you want to do with it.'", bold_prefix="“This is for me?”")
add_bullet(doc, "→ Jump to the 'already have a website' objection in Section 9.", bold_prefix="“I already have a website.”")

add_page_break(doc)

# ---------------------------------------------------------------------------
# 7. QUALIFYING QUESTIONS
# ---------------------------------------------------------------------------

add_heading(doc, "7.  Qualifying Questions", level=1)

add_body(
    doc,
    "Don't pitch until you know what they need. Ask these, roughly in order, and actually listen to the answers:",
)

add_numbered(doc, "How are you getting most of your jobs right now — Google Maps, referrals, repeat customers?")
add_numbered(doc, "How's that been working — steady flow or up-and-down?")
add_numbered(doc, "Do you own the business or are you a manager?")
add_numbered(doc, "Has having a website been on your mind at all, or is this a first-time conversation?")
add_numbered(doc, "If you had a site, what would it actually need to do for you — more calls, online bookings, somewhere to send referrals?")

add_body(doc, "These three things happen at once:")
add_bullet(doc, "You show you actually care about their business.")
add_bullet(doc, "You gather info you'll use in the pitch.")
add_bullet(doc, "Rapport builds — owners love talking about their own business.")

add_body(
    doc,
    "Write their answers down. You'll use them in the pitch AND in every follow-up call you make on this prospect over the next 60 days.",
    italic=True,
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 8. THE PITCH
# ---------------------------------------------------------------------------

add_heading(doc, "8.  The Pitch", level=1)

add_body(
    doc,
    "Once they've looked at the site and you've qualified, offer two paths.",
)

add_heading(doc, "Script", level=2)

add_script_box(
    doc,
    "OK so here's how it works. The site you're looking at is yours. You've got two paths:\n\n"
    "Option 1 — You just keep looking at it and get back to me. No rush. It stays live for a while so you can show your partner, "
    "sleep on it, whatever you need.\n\n"
    "Option 2 — I set you up proper. There's a one-time $500 to transfer the site onto a real domain with your business email, "
    "and then you pick one of two monthly plans:\n\n"
    "• $50/month covers your domain, hosting, SSL, and analytics. The site is yours and it runs clean — I keep it online and secure, that's it.\n\n"
    "• $99/month covers all of that plus ongoing maintenance and SEO. I push updates when you need them — new services, seasonal promos, "
    "review highlights — and I work on getting you ranked for searches like 'AC repair [city]' or 'furnace repair near me.' "
    "Most of our HVAC clients pick this one.\n\n"
    "Either plan, I set you up with a login to our client portal so you can see your site, your traffic, and your leads all in one place.\n\n"
    "If you'd rather manage the domain and hosting yourself — maybe you already have someone handling that — that works too. "
    "In that case it's just the one-time $500 and you run with it.\n\n"
    "Which one feels right for how you run your business?"
)

add_heading(doc, "Pitch rules", level=2)
add_bullet(doc, "— gives them a choice to participate in, not a binary yes/no.", bold_prefix="Present options, not an ultimatum")
add_bullet(doc, "— that's recurring revenue for you and the lowest-friction option for them.", bold_prefix="Make $99/month the default")
add_bullet(doc, "Qualify before quoting. Quoting first makes you a commodity.", bold_prefix="Never give prices first —")
add_bullet(doc, "invites a yes, not a no.", bold_prefix="“Which one feels right for how you run your business?” —")
add_bullet(doc, "The $500 one-time-only option is your graceful walk-down if they balk at monthly. Don't lead with it.", bold_prefix="Self-manage is a backup, not a pitch —")

add_heading(doc, "Pricing reference", level=2)

add_table(
    doc,
    headers=["Offer", "Setup", "Monthly", "Notes"],
    rows=[
        ["Basic plan", "$500 one-time", "$50/mo", "Hosting, SSL, analytics. Site runs clean, no updates from me."],
        ["Full-service plan", "$500 one-time", "$99/mo", "Hosting + updates + SEO + client portal. Most popular."],
        ["Self-manage", "$500 one-time", "—", "They own it, they host it themselves. Graceful fallback if budget is tight."],
        ["Google Ads (upsell)", "—", "$300/mo + ad spend", "Offer after they trust you on the site."],
    ],
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 9. OBJECTION HANDLING
# ---------------------------------------------------------------------------

add_heading(doc, "9.  Objection Handling", level=1)

add_body(
    doc,
    "Most 'objections' aren't real objections — they're complaints, reflexes, or shit tests. "
    "Don't argue. Don't defend. Don't block. Acknowledge → reframe → redirect. "
    "The goal is to move the conversation, not to win it.",
    italic=True,
)

add_objection(
    doc,
    "I'm not interested.",
    "Fair. Quick thing though — not interested in having a website at all, or not interested in what I've shown you? "
    "Because if you haven't actually looked yet, saying no is kind of premature. Takes 30 seconds."
)

add_objection(
    doc,
    "I already have a website.",
    "Good, you should have one. Link me to it real quick so I can see it... okay, honestly it works. "
    "But I'm assuming it's not 100% perfect — what would you change about it if you could? "
    "(Whatever you name, the version I built for you probably already fixes it.)"
)

add_objection(
    doc,
    "How much does it cost?",
    "Depends on what you need. If you just want a site with your info on it — like the one I sent you — that's one number. "
    "If you want the full setup with online bookings, a chatbox for leads, quote forms, that's a different number. "
    "Why don't we figure out exactly what you're looking for and I'll give you an accurate price."
)

add_objection(
    doc,
    "Just email me.",
    "Yeah for sure — what do you want me to put in it? Link to the sample, pricing breakdown, anything else? ... Okay. "
    "Actually — you know what, you're busy. Last thing you need is another email to read later. I've got everything pulled up right now. "
    "Give me 90 seconds on the phone and we'll go through it. Way faster than me writing it up and you reading it."
)

add_objection(
    doc,
    "I'll think about it.",
    "Sure. Here's what usually happens though — you hang up, head to the next job, get home, deal with family, and by next week this is buried. "
    "\"Thinking about it\" almost never actually turns into thinking about it. You're on the phone right now, I've got everything pulled up — "
    "what's the actual thing making you pause? Let's just handle it here."
)

add_objection(
    doc,
    "I don't have time for this right now.",
    "Sure. Quick question though — are you actually in the middle of something right now, or is it more that cold calls aren't your thing? "
    "Either's fine. If you're on a job, let's lock in a time — tomorrow morning before you roll out, or end of day around 4? "
    "If it's more the call itself, 90 seconds is all I need. The site's already built, I just want you to see it."
)

add_objection(
    doc,
    "We're already too busy. I don't need more work.",
    "Sure. Real question though — are you busy this week, or busy year-round? Because every HVAC owner I talk to has a slow season "
    "where the phone stops for a month or two. When that hits, a site is the difference between eating into savings and still pulling calls "
    "while you're asleep. So are you telling me you don't need work this week, or you don't need work ever? Big difference."
)

add_objection(
    doc,
    "I'm old school. I don't do the internet stuff.",
    "Fair. Real question though — when you need a plumber or a decent breakfast spot, you Googling it or calling around? "
    "Because even old school guys are on their phones these days. Nobody cares that YOU don't do internet stuff — they care that it's where THEY look for you. "
    "Good news is, I'm not asking you to do any of it. That's my job. You keep running jobs the way you always have, "
    "I just make sure when someone types \"furnace not working\" at 11pm, your name is the one that comes up."
)

add_objection(
    doc,
    "My nephew / son / kid is building us one.",
    "Love it, family's family. Quick question though — how long has that been in the works? ... Yeah, that's what I hear most of the time. "
    "The kid has their own life going on, so it keeps getting pushed, meanwhile your competitors are the ones showing up on Google "
    "and pulling the calls you should be getting. Not knocking the nephew at all — just being real, is it actually getting done this month? "
    "Because if not, the one I built is ready right now. Let me text it over, you decide when the time's right."
)

add_objection(
    doc,
    "Where did you get my number?",
    "Public info — straight off your Google Business listing. That's actually why I called in the first place. "
    "I saw the listing, noticed there's no website linked, went ahead and built you one with your info on it."
)

add_objection(
    doc,
    "This sounds like a scam.",
    "Sure. Most calls like this probably are scams — I get it. But scammers ask for money first; I'm asking you to click a link. "
    "Scammers hide; I just told you where I got your number and what company I work for. Open the link, takes ten seconds. "
    "If anything still feels off, hang up."
)

add_objection(
    doc,
    "We've been burned by web designers before.",
    "Yeah, happens a lot. Here's the difference though — every other web guy wanted money before they showed you work. "
    "I haven't asked for a dollar. The site's already built, already live. Looking at it costs you 30 seconds. That's the whole risk."
)

add_objection(
    doc,
    "I need to talk to my [partner / wife / accountant] first.",
    "Sure. Quick question though — when you bring it up with them, are you going with a problem or a solution? "
    "A problem sounds like \"some guy called, built us a website, not sure what to do.\" "
    "A solution sounds like \"I saw something I really like, I want to go with it, just need you on board.\" "
    "Two different conversations."
)

add_objection(
    doc,
    "Can you guarantee me leads?",
    "Nobody honest would guarantee you X amount of leads. The second someone guarantees you leads, they're either lying or running a scam. "
    "What I DO guarantee is simple — the site goes live, it's fast, mobile-first, ranks for your business name, and converts when a real customer lands on it. "
    "Leads come from that plus your reviews plus you being good at HVAC. Quick question though — when you install a new furnace, "
    "do you guarantee the homeowner won't screw with the thermostat and blow it out a month later? Right. I guarantee my part, you guarantee yours."
)

add_objection(
    doc,
    "Can you do it for $20/month?",
    "Sure, $20 a month exists. Wix template, Fiverr, your nephew's side project. Real question though — when a customer asks you to install a new furnace "
    "for $500 instead of three grand, what do you tell them? Because that's what a $20 website is. Template, no support, nobody picking up when it breaks. "
    "Plenty of people will sell you that. Something that actually brings you customers and doesn't need babysitting? Different number. "
    "Which one are we really talking about?"
)

add_objection(
    doc,
    "Take me off your list.",
    "No problem, I'll take you off my list. Have a good day."
)
add_body(
    doc,
    "Do not argue. Do not try to turn it. Mark the number Do Not Call in your tracker and move on.",
    color=MUTED,
    size=10,
    italic=True,
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 10. CLOSING
# ---------------------------------------------------------------------------

add_heading(doc, "10.  Closing the Call", level=1)

add_body(doc, "Three closes, in order of how warm the prospect is.")

add_heading(doc, "Soft Close (default for most calls)", level=2)
add_script_box(
    doc,
    "Here's what I'll do — I'll text you the link now so you've got it, and I'll give you a call back Thursday around 2pm to see what you think. "
    "If you love it, we talk next steps. If not, no worries."
)
add_body(
    doc,
    "Works because: specific follow-up (harder for them to ghost), no pressure today, "
    "gives them homework without making it feel like one.",
    size=10, color=MUTED,
)

add_heading(doc, "Direct Close (when they're hot)", level=2)
add_script_box(
    doc,
    "Sounds like this could work for you. Want to hop on a quick 10-minute Zoom tomorrow so I can walk you through it and you can ask questions? "
    "I've got Thursday at 2 or Friday at 10 — which one works?"
)

add_heading(doc, "Callback Close (when they're lukewarm)", level=2)
add_script_box(doc, "OK, no pressure. When's a better time to catch you for 5 minutes? I'll call back then.")

add_page_break(doc)

# ---------------------------------------------------------------------------
# 11. VOICEMAIL + TEXT
# ---------------------------------------------------------------------------

add_heading(doc, "11.  If They Don't Answer", level=1)

add_heading(doc, "Voicemail Script", level=2)
add_script_box(
    doc,
    "Hey, this is [Name] from ZB Media Group. I built [Business Name] a free sample website this morning. "
    "I'll text you the link in a sec — take a look when you've got a minute. My number's [phone] if you have questions. Thanks."
)
add_body(doc, "Under 15 seconds. Longer voicemails get skipped.", size=10, color=MUTED)

add_heading(doc, "Follow-Up Text (send immediately after the VM)", level=2)
add_script_box(
    doc,
    "Hi [Name] — [Your Name] from ZB Media Group, just left you a voicemail. "
    "Here's the free sample site I built for [Business Name]: [link]. Your real info's already on it. "
    "No obligation, just wanted to show you."
)

add_body(
    doc,
    "Pro tip from Alex Hormozi — if they have a known competitor, a killer variant voicemail is: "
    "\"Hey, this is [Name] from ZB Media Group. I'm calling in regards to [Competitor]. Give me a call back when it's convenient.\" "
    "Works because the prospect is more curious than defensive. Use this sparingly — once they've heard it, the trick stops working.",
    italic=True, color=MUTED,
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 12. FOLLOW-UP CADENCE
# ---------------------------------------------------------------------------

add_heading(doc, "12.  Follow-Up Cadence", level=1)

add_body(
    doc,
    "Most sales happen between the 5th and 12th touch. If you quit after call 2, you leave 80% of the money on the table. "
    "Stay disciplined. Don't be annoying — be persistent with variation. Different time of day, different angle, different hook.",
    italic=True,
)

add_table(
    doc,
    headers=["Day", "Action", "Why"],
    rows=[
        ["Day 0", "First call + voicemail + text with link", "Three touches in one day."],
        ["Day 2", "Call again at a different time of day", "Catch them when they're not mid-job."],
        ["Day 4", "Call again + second text", "Reset their memory."],
        ["Day 7", "Final text (see below)", "Close the loop professionally."],
        ["Day 14", "One last call", "Circumstances change in two weeks."],
        ["Day 30", "Reopen with a new angle (seasonal prompt, new review, etc.)", "Seasons shift. Needs shift."],
        ["Day 60", "Try again — it's a fresh cycle by this point.", "A full 60 days later is often a new sales reality."],
    ],
)

add_body(doc, "Day 7 final text:", space_after=2)
add_script_box(
    doc,
    "Hi [Name], last time I'll reach out — did you get a chance to look at that site I built for [Business Name]? Any thoughts either way?"
)

add_body(
    doc,
    "After Day 7 without a response, mark 'not now' in your tracker. Don't pester. "
    "Good salespeople know when to back off — it preserves the relationship for later.",
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 13. ENERGY AND TONALITY
# ---------------------------------------------------------------------------

add_heading(doc, "13.  Energy and Tonality", level=1)

add_body(
    doc,
    "Delivery is 85% of the sale. Words are 15%. You can read the perfect script and lose the call by sounding wrong.",
    italic=True,
)

add_heading(doc, "The fundamentals", level=2)
add_bullet(doc, "Slower than you think. Cold-call panic makes people rush. Pretend you're talking to a neighbor.", bold_prefix="Pace:")
add_bullet(doc, "Smile through the phone. People hear it. Record yourself and listen back — your tone will always surprise you.", bold_prefix="Tone:")
add_bullet(doc, "Use them. After your opener. After a question. After they push back. Silence is pressure — use it.", bold_prefix="Pauses:")
add_bullet(doc, "You've already built the site. You're not begging. You're offering. Act like it.", bold_prefix="Confidence:")
add_bullet(doc, "Laid-back prospect = laid-back you. Fast-talker = fast you. Don't stay in 'sales voice.'", bold_prefix="Energy match:")

add_heading(doc, "Don't freestyle (for the first 500 calls)", level=2)
add_body(
    doc,
    "New reps always want to 'find their voice.' You don't have one yet. Stick to the script until you've made 500 dials. "
    "Then you've earned the right to deviate. Before that, your freestyle is just you saying the script badly."
)

add_heading(doc, "Study your hot streak", level=2)
add_body(
    doc,
    "Record your calls (Ontario is one-party consent — you can record your own without notifying the prospect). "
    "The calls where you closed or booked a callback are game tape. Listen to them before every dial block. "
    "Match the tone. Great salespeople never 'get cold' because they know how to recreate the hot-streak energy on demand."
)

add_heading(doc, "Objections are shit tests", level=2)
add_body(
    doc,
    "Most 'objections' aren't rejections. They're reflexes. A human-on-the-phone brain pushes back before committing. "
    "If you flinch or get defensive, you fail the test. Acknowledge, loop around, don't block. "
    "Every one you handle well doubles the confidence going into the next call."
)

add_heading(doc, "Believe in what you sell", level=2)
add_body(
    doc,
    "This is the hardest one, and the most important. If you don't believe the website will help the prospect's business, "
    "they'll hear it. If you do believe it, they'll hear that too. "
    "Spend time BEFORE your dial block thinking about the actual customer who's going to Google \"furnace repair\" at 11pm, "
    "can't find the prospect because there's no site, calls a competitor. That customer is the reason you're making the call. "
    "Hold that picture in your head."
)

add_heading(doc, "What NOT to say", level=2)
add_bullet(doc, "“Just give me 60 seconds of your time.” (pleading)")
add_bullet(doc, "“This is a courtesy call.” (lying — it's a sales call)")
add_bullet(doc, "“How are you today?” (wastes their patience)")
add_bullet(doc, "“I know you're busy, but…” (sets up the call as an imposition)")
add_bullet(doc, "“Do you have a website?” (you already know — you researched)")
add_bullet(doc, "“We can take your business to the next level.” (marketing garbage)")
add_bullet(doc, "“We specialize in X, Y, and Z.” (nobody cares about your capabilities)")
add_bullet(doc, "The word 'leverage.' Ever.")

add_page_break(doc)

# ---------------------------------------------------------------------------
# 14. RED FLAGS
# ---------------------------------------------------------------------------

add_heading(doc, "14.  Red Flags — When to Disqualify", level=1)

add_body(
    doc,
    "Some prospects are not worth your time. Move on fast if you hear:",
)

add_bullet(doc, "“I'll only buy if you guarantee leads.” — no legit provider guarantees leads. Move on.")
add_bullet(doc, "“Can you do it for $20 a month?” — commodity buyer. Race to the bottom. Pass.")
add_bullet(doc, "Long sign-off chains (lawyer, accountant, cousin, partner…) — 6-month cycles, not your ICP.")
add_bullet(doc, "They're aggressive or insulting on the phone — not worth the stress.")
add_bullet(doc, "No Google reviews, no real phone, no clear address — probably not a real business.")

add_body(
    doc,
    "Disqualifying fast is a skill. The quicker you can say 'not a fit, next call,' the more good prospects you find.",
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 15. TRACKING
# ---------------------------------------------------------------------------

add_heading(doc, "15.  Tracking (Keep It Simple)", level=1)

add_body(doc, "For every call, log:")

add_table(
    doc,
    headers=["Field", "Example"],
    rows=[
        ["Date", "2026-05-01"],
        ["Business", "ABC Heating & Cooling"],
        ["City", "Mississauga"],
        ["Phone", "905-XXX-XXXX"],
        ["Who answered", "Owner / Spouse / Dispatcher / VM"],
        ["Outcome", "Interested / Not interested / Callback / Link sent / Do not call"],
        ["Touch number", "3 (i.e. this is the 3rd time you've reached out)"],
        ["Next action", "Call back Thursday 2 PM"],
        ["Notes", "Prefers text. 80% of work from Google Maps. Nephew building a site but stalled."],
    ],
)

add_body(
    doc,
    "Use a Google Sheet. The key field people always forget is the touch number. "
    "You need to know which prospects are at touch 1 vs touch 7 — that changes the tone of the next call.",
)

add_page_break(doc)

# ---------------------------------------------------------------------------
# 16. MENTAL GAME
# ---------------------------------------------------------------------------

add_heading(doc, "16.  Mental Game", level=1)

add_body(doc, "Cold calling is a mental sport. Keep the fundamentals:")

add_numbered(doc, "Rejection isn't personal. They're rejecting a cold call, not YOU. It's a reflex. You'd do the same.")
add_numbered(doc, "Every No gets you closer to a Yes. At 1-in-100 odds, every rejection drains the pool toward your next win.")
add_numbered(doc, "Warm up gently. Do follow-ups first before cracking fresh leads. Voice and pacing need to ramp up.")
add_numbered(doc, "Stand up while calling. Literally. You sound better.")
add_numbered(doc, "Record yourself (Ontario = one-party consent). Listen back. Spot your filler words, your weak closes.")
add_numbered(doc, "Block time. Two-hour dial blocks beat scattered 10-minute attempts. Rhythm matters.")
add_numbered(doc, "Volume negates luck. When you can't control quality, control quantity. Good reps make 200 calls a day. Great reps make 400.")
add_numbered(doc, "Celebrate small wins. Any 2-minute conversation is a win. Any link sent is a win. Any callback booked is a win.")

add_divider(doc)

add_heading(doc, "The Bottom Line", level=2)

add_body(
    doc,
    "You have a massive advantage over the average cold caller: you've already done the work. "
    "The site is built. It has their name on it. All you're doing is handing it to them.",
    italic=True,
    size=12,
)

add_body(
    doc,
    "If you can get them to open the link while you're on the phone, you've won 80% of the battle. "
    "The site is the pitch.",
    italic=True,
    size=12,
)

add_body(
    doc,
    "Make the call. Make the offer. Send the link. Shut up. Book the callback. Keep moving. "
    "Follow up 5-12 times. The numbers work.",
    italic=True,
    size=12,
)

add_body(doc, "")
add_body(doc, "— ZB Media Group", color=MUTED, italic=True, size=11)

# ---------------------------------------------------------------------------
# Save
# ---------------------------------------------------------------------------

out_path = os.path.abspath("cold-call-guide.docx")
doc.save(out_path)
print(out_path)
