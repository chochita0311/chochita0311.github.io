---
id: 99
slug: building-a-coding-agent-harness
title: "How Refactoring Led to My First Agent Skill"
summary: "A developer's account of a ten-day refactor made me try upgrading a legacy Kotlin and Java codebase in place. The questions I kept asking between edits shaped refactor-plan."
tags:
  - agent-skills
  - refactoring
  - behavioral-parity
  - workflow
created: 2026-12-18
updated: 2026-12-19
---

# How Refactoring Led to My First Agent Skill

I remember hearing a story in a developer community in January 2026. The only developer at a startup had used Opus 4.5 to refactor a backend with more than 200,000 lines of Elixir, one domain at a time. The refactoring took about ten days, and the full migration took about two and a half weeks. That account made me take seriously how much a coding agent might help with an old codebase.

Our team had a tangle of Kotlin and Java. It was hard to tell what a change would break, which made people reluctant to touch it. The advice I heard was that starting over would be faster.

I trusted the agent tools enough to try reworking the code in place. I could give the agent the repository’s history and check each change against how the code already behaved. I thought that would give me more control over a large upgrade.

In early 2026, I started working through the upgrade locally, one part at a time. I checked the results and decided when to move on. The idea of a harness came later.

## Planning one piece of the upgrade

“Upgrade this part of the code” gave me a direction. I looked at how the existing code behaved and chose a change small enough that I could trace its effects and verify the result. I wrote that down locally so I could keep my place as I worked through the upgrade.

I set the criteria myself. For a change that was supposed to preserve behavior, I needed the same inputs and starting state to produce the same observable outcome. That is what I mean by **behavioral parity**. Depending on the code, the behavior I cared about might be a return value, the fallback when data was missing, or the effect of a write. When the upgrade intentionally changed an outcome, I wrote down the new expectation and compared the surrounding behavior with the old version.

The size of a useful step depended on what I could inspect afterward. Some changes fit within a small part of the code. When a step reached several callers, I had to account for the behavior each one used. That gave a practical purpose to the plan. It told me which part of the upgrade I would take on next and what I would need to see before moving past it.

## Checking between edits

A few lines in the diff could affect code far from the file I edited. I used the search results to trace where a value was set, where it was read, and what each caller did with it. That gave me specific behavior to review at the end of the step.

I made those checks as I went. If I had a path left to understand, I paused there before editing again. When I saw a difference in behavior, I had a small set of changes to investigate.

I kept coming back to the same questions when I planned another slice. What is my reference point? Which parts of the behavior do I need to preserve? What can I change together and still check afterward? The answers belonged to each project. The questions and the order in which I asked them were something I could reuse.

### The loop I ran by hand

![Manual loop for a behavior-preserving refactor. Set a baseline, make one edit, trace its effects, and check the behavior. A match leads to the next change. Investigate a difference or inspect an unclear path. Dashed arrows show the inferred rechecks.](/assets/notes/first-agent-skill/manual-refactoring-loop.svg)

## Writing refactor-plan

I put those recurring questions into `refactor-plan`, the first skill I wrote, so a coding agent could help me draft the next plan. The plan had to name a baseline for comparison, the behavior to preserve, and phases small enough to review. Each phase needed a validation step and a condition for completion. Any deliberate behavior change had to be spelled out so I could check the result against the new expectation.

The first commit that records `refactor-plan` in `ai-assets` is dated April 1, 2026. By then I had already been working out the routine locally, one refactoring plan and one checked change at a time.

### What I could decide from the plan

![The plan records a baseline, expected behavior, a phase’s scope, its checks, and its exit condition. I review the evidence and finish the phase when the condition is met. If the condition is unmet or unclear, I stay on that phase.](/assets/notes/first-agent-skill/refactor-plan-controls.svg)

With `refactor-plan`, I could give the agent a new request and the repository context, then review its proposed scope and checks before the first edit. In the next codebase, I could start with the same question I’d been asking between edits. What would I need to see before I could move on?

## References

- [The January 2026 account of refactoring an Elixir backend with Opus 4.5](https://enragedcamel.dev/2026/01/11/how-opus-4-5-saved-us-100k-worth-of-dev-work/)
- [The first committed version of refactor-plan](https://github.com/chochita0311/ai-assets/blob/232adc3a032f84da5bb1fb3bb261a0c0fde26d3f/refactor-plan/SKILL.md)
