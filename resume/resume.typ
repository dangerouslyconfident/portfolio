// Resume of Aakash Krishnasamy, served at /resume.pdf.
// The deploy workflow compiles this file into public/resume.pdf on every push, so
// editing it here is all it takes to update the site. To preview locally (needs
// Typst: winget install --id Typst.Typst):
//   npm run resume                                   one-off build into public/
//   typst watch resume/resume.typ public/resume.pdf  rebuild on every save

// ---------- details ----------
// Phone number, shown in the header. Leave it as none to hide it.
#let phone = "+91 7667662866"

#let name = "Aakash Krishnasamy"
#let place = "Bengaluru, India"
#let email = "krishnasamyaakash@gmail.com"
#let site = "aakashk.is-a.dev"
#let github = "dangerouslyconfident"
#let linkedin = "aakash-krishnasamy"

// ---------- page ----------
#set document(title: name + " – Resume", author: name)
#set page(paper: "a4", margin: (x: 0.6in, y: 0.5in))
#set text(font: ("New Computer Modern", "Times New Roman"), size: 11pt, lang: "en", region: "gb")
#set par(justify: false, leading: 0.62em, spacing: 0.75em)
#set list(indent: 0.5em, body-indent: 0.6em, spacing: 0.7em, marker: text(size: 8pt, baseline: -0.6pt)[•])
#show list: set block(above: 7pt)

// ---------- helpers ----------
#let sep = [#h(5pt)|#h(5pt)]
#let dot = [#h(4pt)·#h(4pt)]
#let url(href, label) = underline(offset: 2pt, link(href, label))
#let repo(slug) = "https://github.com/" + github + "/" + slug

#let section(title) = block(
  width: 100%, above: 17pt, below: 9pt,
  inset: (bottom: 3pt), stroke: (bottom: 0.5pt),
  text(size: 12.5pt, smallcaps(title)),
)

// Two-line entry: bold title + date on the right / italic subtitle + place on the right
#let entry(title, date, subtitle, location, body) = block(spacing: 0pt, below: 12pt, breakable: false)[
  #grid(columns: (1fr, auto), row-gutter: 6pt, align: (left, right),
    strong(title), date,
    emph(subtitle), emph(location),
  )
  #if body != none { text(size: 10.5pt, body) }
]

// Project entry: name | stack on the left; links and year on the right
#let project(name, tech, date, links: (:), body) = block(spacing: 0pt, below: 12pt, breakable: false)[
  #grid(columns: (1fr, auto, auto), column-gutter: 14pt,
    [*#name*#sep#emph(tech)],
    links.pairs().map(((label, href)) => url(href, label)).join(dot),
    date,
  )
  #text(size: 10.5pt, body)
]

// ---------- header ----------
#let contact-lines = (
  (place, if phone != none { url("tel:" + phone.replace(" ", ""), phone) }, url("mailto:" + email, email)),
  (
    url("https://" + site, site),
    url("https://github.com/" + github, "github.com/" + github),
    url("https://linkedin.com/in/" + linkedin, "linkedin.com/in/" + linkedin),
  ),
)

#align(center)[
  #text(size: 26pt, smallcaps(strong(name)))
  #v(-2pt)
  #text(size: 10.5pt, contact-lines.map(l => l.filter(it => it != none).join(sep)).join(linebreak()))
]

// ---------- education ----------
#section[Education]
#entry(
  [Birla Institute of Technology and Science (BITS), Pilani], [2025 -- 2029],
  [Bachelor of Science in Computer Science], [],
  none,
)
#entry(
  [Scaler School of Technology], [2025 -- 2029],
  [Undergraduate Programme in Computer Science & Artificial Intelligence], [Bengaluru, India],
  none,
)

// ---------- experience ----------
#section[Experience]
#entry(
  [Chief Technology Officer], [2026 -- Present],
  [Chal Yaaar Run Club], [],
)[
  - Building the club's website, with paid run sign-ups and an admin panel for runs, photos and volunteers.
]
#entry(
  [Freelance Web Developer], [2026],
  [AI training company (client work)], [Pondicherry],
)[
  - Rebuilding the company's website in Next.js and Tailwind CSS, with a page for every course.
  - Built an FAQ chatbot that runs entirely in the browser, with no AI model or server behind it.
]

// ---------- projects ----------
#section[Projects]
#project([touchi], [C++20, Win32, Direct2D, CMake], [2026],
  links: (GitHub: repo("touchi"), Download: repo("touchi") + "/releases/latest"))[
  - Turns the edges of any precision touchpad into sliders for volume, brightness, video seeking and tab switching, on Windows and Linux.
  - Reads raw HID touchpad reports into a multithreaded gesture engine. A GitHub Actions pipeline unit-tests every release and checks its installer before publishing.
]
#project([DoomRay PPO], [Python, PyTorch, ViZDoom], [2026],
  links: (GitHub: repo("doomray-ppo"),))[
  - Built in a team of four: a PPO agent that finds keycards, opens doors and reaches the exit in ViZDoom using only 64 ray sensors. Entered in Yugaantar DevForge Track 1.
  - The 386 KiB policy makes each decision in 2.22 ms on a CPU.
]
#project([FlowState], [React, Express, MongoDB, Chrome MV3], [2026],
  links: (GitHub: repo("flowState"),))[
  - MERN productivity app with daily time quotas, focus sessions, analytics and a browser extension that blocks distracting sites mid-session.
  - REST API secured with JWT, bcrypt, Helmet and rate limiting.
]
#project([FluxDictate], [Python, FastAPI, Whisper, React], [2025],
  links: (GitHub: repo("devforge"),))[
  - Offline, real-time dictation: audio streams over WebSockets to a local Whisper model, so nothing leaves the device.
  - Voice-activity gating and filters remove the phrases Whisper invents during silence.
]
#project([subtrack], [React, Tailwind CSS, Firebase], [2026],
  links: (Live: "https://subtrack-mauve.vercel.app", GitHub: repo("subtrack")))[
  - Subscription tracker with per-user cloud data, a renewal radar, multi-currency totals and spending charts.
]
#project([Shell from scratch], [Java], [2026],
  links: (GitHub: repo("ccbuildyourownshell"),))[
  - POSIX-style shell with quoting, PATH lookup, redirection, pipelines and background jobs, passing CodeCrafters' automated tests.
]
// Swap this in for another project if you want it back:
// #project([interYT], [JavaScript, Chrome MV3, Gemini API], [2025],
//   links: (GitHub: repo("interYT"),))[
//   - Chrome extension that answers questions about, summarises and analyses the comments of any YouTube video, with clickable timestamps.
// ]

// ---------- skills ----------
#section[Technical Skills]
#block(above: 0pt, text(size: 10.5pt)[
  #set par(leading: 0.75em)
  *Languages*: Java, C++, Python, JavaScript, TypeScript, C\#, Dart, HTML & CSS \
  *Web*: React, Next.js, Node.js, Express, Spring Boot, FastAPI, Astro, Tailwind CSS, MongoDB, Firebase \
  *AI & ML*: PyTorch, reinforcement learning (PPO), Whisper, Gemini API \
  *Tools*: Git, GitHub Actions, VS Code, IntelliJ IDEA, CMake, Linux, Typst, Chrome extensions, Flutter, Unity, Unreal Engine, Blender
])
