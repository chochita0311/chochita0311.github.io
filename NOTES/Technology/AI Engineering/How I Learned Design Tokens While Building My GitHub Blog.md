---
id: 105
slug: how-i-learned-design-tokens-while-building-my-notes-site
title: "How I Learned Design Tokens While Building My GitHub Blog"
summary: "Google Stitch helped me explore ideas for my blog. When the main page and the notes list started to feel like two different sites, I asked ChatGPT how to keep the design consistent."
tags:
  - design-tokens
  - design-systems
  - agent-skills
  - init-design
  - google-stitch
created: 2026-12-28
updated: 2026-12-28
---

# How I Learned Design Tokens While Building My GitHub Blog

I remember wanting to move a button and wondering how I was going to keep the rest of the page in place.

I started this blog on **GitHub Pages** to keep the notes I’d taken in my English classes and to write technical notes of my own. I wanted to be able to find a lesson or a piece of code I’d worked through and come back to it later.

I’d seen plenty of blogs built with **Jekyll**, and I could have picked a theme. Part of the fun for me was figuring out how I wanted my own blog to look and building it myself.

Most of my experience was in backend development. I knew very little about frontend development and even less about design. I could look at a page and tell you which parts I liked. If you’d asked me what those parts were called, I’d have had to point at the screen.

## Could I keep the rest of the page?

With **Google Stitch**, I could describe an idea for the main page and see a design take shape almost immediately. When I was still exploring ideas, I liked being surprised by what changed from one version to the next.

Then I’d find a layout I liked. All I wanted to do was move a button a little. I thought I could lock the rest of the page in place and work on that one spot. I was treating Stitch like a design editor where I could adjust one detail at a time.

Sometimes I’d get the button where I wanted it and find that the sidebar had moved too. The colors had changed again. I’d try to get the old colors back and find myself looking at yet another layout.

I was getting lost even trying to explain what I wanted.

![An early notes dashboard with a Create Note button, grid and list icons, four category filters, a page size selector and four English lesson titles.](/assets/notes/design-tokens/early-note-list.svg)

*I’ve redrawn the list from my early dashboard with the first four notes it showed.*

See those two little icons next to *Create Note*? I knew what I wanted them to do. I’d have had to point at them to explain it. Could I make this one show a grid of cards and that one bring the list back?

I was learning the words as I went. On the full dashboard, the panel to the left of the list was the **sidebar**. Those little rounded filters that said *Vocabulary* and *Grammar* were **chips**. The box with 15 in it opened a **dropdown** where I could choose how many notes to show.

I barely knew what a **component** was. It took me a while to see that I could treat the whole row of filters as one piece of the page and reuse it wherever I needed it.

## Why did the list feel like a different site?

Once I had a main page I liked, I started working on the list of notes. I remember going back and forth between the two pages. I liked things about both, but the colors that felt right together on one screen kept giving way to a different combination on the next.

I wanted to open the list and feel like I was still on my blog. I think that was around the time I came across the phrase **brand experience**. I started to notice how much of that feeling came from small things I could recognize across pages. Did the headings have the same weight? Did the same shade of blue draw my eye to the main action?

I told **ChatGPT** what was happening. I could tell when two pages felt like they belonged together. How could I get that feeling again on the next page? How did people decide what to keep consistent? Was there a way to set those rules once and use them on every page?

That’s how I learned about **design tokens**.

## Choosing a palette I could keep using

I’d been thinking about how to make the pages look good. The first thing I needed to learn was much more basic. How many colors did I need, and what was each one for?

I settled on a warm cream for the background, dark navy for the text and one strong blue for the things I wanted to draw attention to. On that early list, the *Create Note* button and the selected *All Notes* filter shared the same blue. I could use a darker shade of the same blue when I hovered over the button. I was beginning to understand why people chose a small palette and worked with shades of those colors.

I gave each color a name in my CSS. The blue I’d picked, `#144bb8`, became `--color-primary`. Those named values were my design tokens. When I wanted that blue on the next screen, I could use the same name. If I changed its value, every style that referred to it would pick up the change.

I could also name a color for what it did. I called the background of a primary action `--interactive-primary-bg` and had it use `--color-primary`. That was a **semantic token**. If I pointed it to a darker blue, the styles that used that name would change. The sidebar border would keep its tint because it still used `--color-primary` directly.

I did the same thing with font sizes, spacing and the roundness of corners. When I started the next page, I could begin with the same cream background and navy text and decide which actions deserved the blue. I could point a coding agent to the styles I wanted to reuse and check whether it had introduced a new color or a new size.

## What should the next screen inherit?

I wanted *Save* on an editor screen to stand out the way *Create Note* did on the list. I wanted *Previous* and *Next* to be quieter. I could fit a lot of notes into a list and still scan it at a glance. When I opened a note to read it, I wanted a narrower column and more room between the lines.

There were things I wanted to leave behind, too. At one point I’d imagined building a much bigger app around my English classes. The dashboard still had a notification bell and a card inviting me to upgrade to a Pro membership. By then I was building a personal library for one reader. I had no use for either of them.

I wrote down the decisions I wanted to carry forward in a **design constitution**. I kept a separate plan for what to build next and the questions I still had to answer.

On March 31, 2026, I committed the constitution and the plan to this repository. The next day I added a skill called `init-design` to `ai-assets`. I wanted a coding agent to look at a first screen, understand what the project was for and help me work out which parts of that design belonged on the next screen.

## How much of a new design did I want?

Later, I came back to the idea of a grid view. I liked the way the notes were arranged in a page I’d generated. On my blog, I already had a sidebar, a top bar and controls at the bottom of the page that I wanted to keep.

I’ve used the colors from my early dashboard here to illustrate the choice I was making. Imagine that the new concept also moved the sidebar and changed the whole palette.

![An illustrative comparison. A list has a cream background, blue accents and a left sidebar. An imagined grid changes the palette, moves the sidebar to the right and replaces the search field and page controls. The intended grid keeps the original surroundings and changes only the notes from rows to cards.](/assets/notes/design-tokens/screen-drift.svg)

*I wanted to borrow the grid in the middle and keep the rest of the page I’d started with.*

I could finally say what I wanted the agent to do with a new concept. Keep the list as the default. Let me switch to a grid in the same space. Leave the navigation and the page controls where they are.

## When I don’t know what I don’t know

The most useful habit I’ve picked up from working with AI is telling it where I’m stuck, even when I can’t explain why. Sometimes I can show what I tried, what I expected and what happened instead. Other times I’m so new to a subject that I can’t even tell what I’m missing. I say that too.

Back then, I could tell ChatGPT two things. I wanted to move a button without rearranging the page, and I wanted the list to feel like it belonged to the same blog. I had no idea how to do either. That was enough to start the conversation.

## References

- [Google Stitch](https://stitch.withgoogle.com/)
- [init-design in ai-assets](https://github.com/chochita0311/ai-assets/blob/master/skills/init-design/SKILL.md)
