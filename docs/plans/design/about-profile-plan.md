# About page and career profile plan

## Implementation and verification

### Delivered profile

The owner commissioned the English page after reviewing the initial proposal. The static `/about/` route gives career readers a direct destination. At the owner's request, Home's introduction link was removed and the original spacing above Notes and Design was restored. The desktop header and compact Library drawer provide the About entry across Home, Archive, Notes and Design. About declares its own canonical and Open Graph URL, and the sitemap includes it as a first-party entrance. [Profile source](../../../scripts/templates/about.html) · [Runtime architecture](../../policies/project/architecture.md#runtime-entry-shells) · [Local preview](../../../README.md#run-locally)

- **Opening and AI practice.** Name and current role come first. The introduction describes organizing decisions, checking details and owning changes through production. On wide screens, Engineering with AI sits beside it. The section introduces the author's personal harness and reusable skills for planning, building and reviewing. Gaps in project instructions or handoffs drive refinements. Carrying decisions and checks through product and interaction design, frontend and backend makes the work easier to review and resume. The revisions moved AI practice into the opening and removed the start-date label, the personal tooling anecdote and the featured-note section. The dated FLO refactor stays with the role, and the public repository gives readers a direct example of the practice. [ai-assets](https://github.com/chochita0311/ai-assets)
- **Career progression.** The newest-first entries start with marketplace analytics at eBay Japan. The current example covers event collection and aggregation, expanding coverage, verifying downstream delivery and fixing a recurring job's schedule drift at minute boundaries. FLO is the turning point from foundational backend work to metadata management, catalog pipelines and asynchronous bulk workflows. A separate early-2026 example shows AI-assisted dependency tracing, a staged refactor, tests and rollout monitoring. The highest 2025 performance rating closes the FLO entry. Tmax WAPL shows how the author learned to build and run backend services for a collaboration product. [Experience entries](../../../scripts/templates/about.html#experience)
- **Education.** Group the Yonsei degrees and give the master's research and RISS thesis link one place. The undergraduate entry shows Economics, the Applied Statistics major added in the second year's fall, and ROTC training alongside both majors in the junior and senior years. The transcript supports the honors and the GPA of 4.03 / 4.30. The owner removed the department rank and standalone service entry. Daeil's entry identifies the Department of Spanish. [Master’s thesis](https://www.riss.kr/link?id=T14856569)
- **Visual direction.** The study compared a split desktop opening and a continuous reading column in both editions. The split opening gives the name and AI practice space and brings the experience entries closer to the first view. The Resend and Linear references from awesome-design-md informed the title scale and date rhythm. The site uses its own display type, accent, reading measure and shared shell. The later screenshot review led to larger marks, a shared date column and bounded paragraphs. FLO's blue sharing wordmark was an intermediate treatment. The delivered icon is the official white F on blue. Narrow screens stack titles, dates and prose in reading order. [Resend About](https://resend.com/about) · [Linear Changelog](https://linear.app/changelog) · [Design rules](../../policies/design/design-constitution.md#layout-and-component-roles) · [Mark sources](../../../assets/about/README.md)

### December 10 career copy revision

The owner asked for concise first-person English that shows the range of work at WAPL and FLO and how the author's engineering practice developed. The editing brief drew on the previous profile, selected WAPL reports and FLO's catalog and batch work. The editorial review found the current role, AI practice, experience and education easy to locate in the existing order. It focused the revision on connecting work and outcomes in two career paragraphs.

- **Tmax WAPL.** The previous paragraph centered on backend APIs for uploads, previews and large downloads. Fixing an out-of-memory failure during repeated uploads taught the author to trace a request through resource cleanup. The revised copy shows work building file APIs and shared components, contributing to room and membership features, and learning how backend services run through application server work and Docker deployment testing. The selected reports cover part of the tenure and document deployment testing and support.
- **FLO.** The previous paragraph described a high-volume statistics job slowed by repeated database lookups. A redesign of how it read and grouped catalog data shortened the run, and the job later moved to Go. The revision covers catalog services and scheduled batches. It connects data flow, volume and run frequency to timing key stages and changing how jobs read data or divide work to address the causes of bottlenecks. The faster recurring batch gives a concrete result of that approach. The author aims to prevent the same bottlenecks from recurring and to design systems that hold up for at least five years as workloads grow.

### Verification and limits

- The alignment review exercised 1440 px in both editions, 861 and 860 px in Satellite, 390 px in Cobalt and 320 px in Satellite. All five organization marks loaded and the two source links pointed to their intended destinations. The six dates shared a start edge on wide screens, with a 20px gap from the body column. Dates moved below their titles on compact screens. Local study frames preserve the first comparison and these earlier iterations.
- The December 9 closeout checked About in Chrome at 1440 and 390 px in both editions, 861, 701 and 320 px in Satellite, and 860 and 700 px in Cobalt. All five marks loaded and every tested viewport fit without horizontal scrolling. All eleven prose paragraphs justified at 1440 px, and all aligned to the start at 390 and 320 px. The final Home correction was checked at 1440 and 390 px. The Home main offered Notes and Design, and About was reachable in the desktop header or the opened compact drawer.
- The same closeout exercised desktop and compact keyboard entry, Escape and drawer focus return, Home and About history, appearance persistence through Design, Notes search from About and return to the originating result. With a history request delayed across collections, selecting Next superseded it and the return link restored the original list and row focus. With JavaScript disabled on desktop, About showed the profile and its direct links, and the Home → Notes → category → article path worked. The public repository opened and the RISS destination returned the thesis title. [AI assets repository](https://github.com/chochita0311/ai-assets) · [RISS thesis](https://www.riss.kr/link?id=T14856569)
- The December 9 Notes template change reached 108 generated HTML shells through identical navigation edits. An isolated rebuild reproduced those shells, the browse index and the sitemap byte for byte. Search index data matched after excluding its generation timestamp. The sitemap grew from 111 to 112 URLs with a single undated `/about/` entry. Repository lint, route and icon checks passed. The route check covered all 98 articles, nine category and collection pages, and their sitemap entries. [Notes template](../../../scripts/templates/notes.html) · [Route checks](../../../scripts/check-note-urls.mjs) · [Icon checks](../../../scripts/check-icon-control.mjs) · [Sitemap rules](../../policies/archive/note/note-maintenance-workflow.md#generated-outputs)
- The December 10 career copy checks passed repository lint, direct Prettier verification of About, and the icon control check. Comparing parsed HTML with `483b4298` found exactly two changed English paragraphs in Experience. The loopback response matched the source, and an isolated headless Chrome run loaded both revised paragraphs. Two independent documentation reviews checked the revised copy and the placement and meaning of the closeout records. [Starting About source](https://github.com/chochita0311/chochita0311.github.io/blob/483b429840882770073371ece626015cfc868d44/about/index.html) · [Revised Experience](../../../scripts/templates/about.html#experience)
- The December 10 GitHub Pages deployment of `e005dca0` succeeded. The public About URL returned HTTP 200 and its HTML matched `about/index.html` in that commit byte for byte. The managed build reported that `actions/upload-artifact@v4` targets deprecated Node.js 20 and ran it on Node.js 24. [Pages run](https://github.com/chochita0311/chochita0311.github.io/actions/runs/48496676658) · [Public About](https://chochita0311.github.io/about/)

- The [December 11 responsive refinement](design-plan.md#december-11-responsive-refinement) records the current layout follow-up and its browser evidence.

### Deferred review

The proposed reader test with technical peers or hiring readers has yet to run. Ask participants to identify the current role and one concrete contribution after viewing About, then to find About and Notes from compact Home. A downloadable résumé, a project demo and detailed company cases remain optional. A detailed case needs shareable evidence, confirmed delivery status and clear attribution. Publishing a quantified batch-time result requires a comparable workload, a defensible measurement and an approved public figure. Any Latin honors label needs official English wording. The current English role line describes the work. Adding the marketplace data systems scope to that line is an optional way to show the domain earlier. Any formal title change is subject to the author's preference. Audience response, physical mobile and other browser behavior, and Search Console sitemap reprocessing and About indexing remain open. [About deployment and indexing record](../project/sitemap-verification.md#december-9-2026-about-deployment)

## Original proposal

The remaining sections record the first proposal, its research basis and the original work sequence. The delivered profile and deferred review above reflect the owner's later decisions.

Add `About` after Notes and Design in the desktop navigation, and give the profile a shareable `/about/` URL. Put an author link in the home introduction so a visitor on a narrow screen can also reach it directly. The About page should open with who Jung Soo Cho is and what he does at eBay Japan, then show how he learned to build and operate backend systems and how he uses AI in that work today.

This proposal covers the information hierarchy, public English copy, and the visual relationship to the library. It assumes technical peers and hiring readers will use the profile, alongside readers whose first visit is for a note or a design specimen. [Active design work](design-plan.md#current-work) · [Creative brief](../../../DESIGN.md) · [Design constitution](../../policies/design/design-constitution.md)

### Why a separate About page

On December 9, 2026, the public home was inspected in Chrome at 1440 × 900 in Cobalt light and 390 × 844 in Satellite dark, with reduced motion enabled. The home led with the library title and direct Notes and Design links alongside the nebula. The desktop header exposed the two libraries and search. At 390 px the header used the compact Library control, and the home body gave direct access to both libraries. The research also checked the home markup and shared navigation at checkout `d32524a6`. These observations cover the baseline. [Public home](https://chochita0311.github.io/) · [Baseline Home source](https://github.com/chochita0311/chochita0311.github.io/blob/d32524a6b85f3e1ddf30f580fd3131939591fdbb/index.html)

| Option | What a visitor encounters | Where it fits |
| --- | --- | --- |
| Bio on Home | A single page can introduce the author in a few words. A full work history competes with the entrances and recent writing. | A byline or short introduction is the entire profile. |
| Career-first Home | Current role and a featured project get the highest visibility. The first visit revolves around the author’s work. | Recruiting or portfolio review is the primary purpose of the root URL. |
| Library Home with a linked About page | The library has direct entrances and the career reader gets a dedicated URL with the current role up front. The home author link costs one activation. | The library and the profile serve different visitor tasks. Recommended here. |

#### What the research changed

- **Show the role before the career history.** Nielsen Norman Group’s eyetracking synthesis supports descriptive headings and putting information up front for readers who scan. Hyoeun Choi’s portfolio demonstrates a first screen devoted to name and specialization, with the Wiki available as a separate destination. Julia Evans’s About page shows that a technical writing site can give its author a distinct voice and point directly to examples of the writing. These are grounds for testing the hierarchy, with the site’s actual audience response still open. [NN/g](https://www.nngroup.com/articles/how-people-read-online/) · [Hyoeun Choi’s portfolio](https://adonaiohesed.github.io/portfolio/) · [Julia Evans’s About page](https://jvns.ca/about/)
- **Place a concrete contribution under each recent role.** The PIRATE KING dark résumé makes role, employer, and date easy to locate in dense, reverse-chronological entries, with separate education and project sections. Harvard’s résumé guide favors specific, active, fact-based statements with results. On this page, an action and its observable effect can fit in a couple of sentences. Experiments by Scopelliti and colleagues give reason to moderate self-promotional language, though they did not test a portfolio site. An exact metric earns space when its measurement and attribution can be explained and the figure can be shared. [PIRATE KING résumé reference](https://www.piratekingdom.com/landing/resume) · [Harvard résumé guide](https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/) · [Scopelliti, Loewenstein, and Vosgerau](https://doi.org/10.1177/0956797615573516)
- **Give FLO a turning point.** Ibarra and Lineback’s career-transition examples illustrate how a change in the way someone works gives meaning to the dates. The source material here supports a specific change in practice. At FLO, maintaining music-catalog systems brought production behavior, data access, and verification into the story. The FLO refactor also gives the current use of AI a concrete antecedent. The timeline can stay newest first while those changes emerge through the examples. [Ibarra and Lineback](https://herminiaibarra.com/whats-your-story/)

### Proposed navigation and visual direction

- Use the site signature for Home, `Notes · Design · About` for the desktop header, and `About` as the third destination in the compact Library drawer. On Home, place `About Jung Soo Cho` beside the library introduction, above the two entrance rows. A visitor can choose either library or the author directly from that first view.
- Give About one name heading, one plain-language role line, and a short first-person introduction. Put Experience next, with the current role first, followed by How I work with AI, Education and service, and From the library. Keep each employer visible as a named heading. Use one direct link for the thesis and one for a representative note.
- Set the reading column near the library’s 42rem measure, with Satoshi titles, the body face and readable text rhythm of the existing editions, and fine rules between entries. Align dates in a narrow column on wide screens and place them next to the relevant heading in reading order on small screens. Each appearance uses its own canvas and accent for links and focus. A compact, text-led opener puts the first work entry within reach of the opening view. [Type, layout, and appearance rules](../../policies/design/design-constitution.md#foundations)
- Write like an engineer explaining a decision to a colleague. Name the constraint or behavior that mattered, then say what changed. Use `I` for personal actions and lessons. Identify team contributions as shared work. Explain AI through decisions, tests, and a tool that the author actually uses. Treat a print résumé as a separate format worth revisiting when there is a specific recruiting or download need.

```text
Home                                      About
Chocheetah.  Notes  Design  About          Chocheetah.  Notes  Design  About

Chocheetah’s library.   [Nebula]            Jung Soo Cho
A personal collection ...                 Backend engineer at eBay Japan
About Jung Soo Cho →                       Short first-person introduction

Notes  →                                   Experience
Design →                                   eBay Japan           Jun 2026–Present
                                           Dreamus Company      Sep 2023–Jun 2026
Recently updated                           Tmax WAPL            Apr 2020–Sep 2023
                                           How I work with AI
                                           Education and service
                                           From the library
```

### Draft About copy

#### Jung Soo Cho

**Backend engineer working on data systems at eBay Japan.**

My background is in economics and applied statistics. Today I work on the systems that turn marketplace activity into analytics. I use AI to trace unfamiliar code and plan changes, then test those changes in stages.

#### Experience

**eBay Japan** · Jun 2026 – Present

I added support for new marketplace events in the collection pipeline and checked that they appeared downstream. I also maintain the batch jobs that aggregate data for reporting.

**Dreamus Company · FLO** · Sep 2023 – Jun 2026

FLO is where I learned to judge backend changes by how they behave in production. I worked on the systems behind the music catalog and shortened a recurring statistics job by changing how it read and grouped catalog data.

**Tmax WAPL** · Apr 2020 – Sep 2023

I got my start building file APIs for a collaboration product. Debugging a failure during repeated uploads taught me to check how each request uses and releases resources.

#### How I work with AI

At FLO, I used AI to map dependencies and plan a staged refactor of part of the music pipeline. I used tests to check the changes and monitored the production rollout.

The proposed section also considered a workflow example for recovering the decisions behind a change before resuming work. A public tool name, screenshot or demo requires shareable material.

#### Education and service

**Yonsei University** · Mar 2015 – Aug 2018

Master’s degree in Applied Statistics. My thesis studied how a classifier can recognize rare cases when most of its training examples belong to a more common class. I combined sampling and ensemble methods to investigate that question. [Master’s thesis · Partitioned random hybrid sampling boost](https://www.riss.kr/link?id=T14856569)

The first draft considered a separate service entry based on the author's account.

**Yonsei University** · Mar 2009 – Feb 2013

I entered as an Economics major and added Applied Statistics as a second major in the fall of my second year. I graduated with honors.

**Daeil Foreign Language High School** · Mar 2003 – Feb 2006

Spanish language program.

#### From the library

I keep this library for the explanations and examples I want to find again. [Batch Writes with JdbcTemplate](https://chochita0311.github.io/archive/note/technology/spring/spring-jdbc-template-batch-writes/)

### Original editorial checks

| Detail | Draft treatment and evidence |
| --- | --- |
| Name and role | `Jung Soo Cho` follows existing English usage. The first line describes the work. Confirm the preferred spelling and whether to use the formal job title. |
| Current work | Use the verified month and describe analytics work at the level of a contribution. Use the internal project records to check responsibility, delivery status, and downstream observations before publishing a more detailed case. |
| FLO and AI | Keep the batch change and the staged refactor as distinct examples. The draft uses the documented direction of the batch result. The proposed personal workflow example would have illustrated how the author resumed work. [Dreamus’s FLO page](https://www.dreamuscompany.com/service/flo) |
| Tmax | Use one early-career entry. The résumé and sampled original reports support file APIs, upload troubleshooting, and large downloads. The reports cover part of the tenure. |
| Education and military service | The transcript verifies both undergraduate majors and the graduation honor. `Graduated with honors` is supported. Any Latin distinction needs the official English wording. ROTC and service timing come from the author’s account. RISS records the thesis title and August 2018, and its abstract supports the description of the research question. The Yonsei lab directory independently lists the title and year. [Yonsei Data Mining Lab](https://dm.yonsei.ac.kr/%EA%B5%AC%EC%84%B1%EC%9B%90) · [RISS](https://www.riss.kr/link?id=T14856569) · [Daeil school directory](https://www.hischool.go.kr/school/view.do?idx=1406) · [Daeil departments](https://www.daeil.or.kr/?act=doc&mcode=102910) |

### Proposed work and review sequence

1. **Set the public copy.** Review the English draft against the checks above. Confirm what the name and role line should say and which employer examples can appear in public. Keep one well-supported action per employer and use the AI section for the decisions and evidence that make the approach specific. The copy is ready for layout when each statement can be traced to a source or to the author’s account and the owner is comfortable publishing it.
2. **Review the layout and navigation.** Prototype the About page with the actual copy and route labels. Compare Home and About at 1440 × 900 and 390 × 844 in both appearances. Include the 860/861 px header boundary, a 320 px reflow check, and a keyboard pass through the header and drawer. In a brief reader check, ask someone to identify the current role and name one concrete work example after viewing About, then to find About and Notes from a narrow Home. Record where they look and what they recall. Choose the layout when both visitor tasks are easy to complete.
3. **Connect the approved page to the static site.** Use the ordinary shared header and drawer patterns for Home, Archive, generated Notes, and Design. Give the About link a current-page state on its route. Include a canonical URL, page title and description, and add the route to the sitemap as a first-party page. Verify direct loads, the Home author link, the two source links from About, Notes search and Design entry, and the appearance switch across routes. With JavaScript disabled, check the profile text and direct links to Home, Notes, and the thesis. [Runtime ownership](../../policies/project/architecture.md#runtime-entry-shells) · [Generated Notes shell](../../../scripts/templates/notes.html) · [Sitemap generator](../../../scripts/generate-sitemap.mjs)

At the planning checkpoint, the research had checked the existing site and references, compared placements against the two visitor tasks, and reconciled the draft with the supplied records. The proposed reader test describes a separate observation with readers.
