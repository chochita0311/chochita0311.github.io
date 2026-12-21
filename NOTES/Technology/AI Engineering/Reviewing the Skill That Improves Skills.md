---
id: 102
slug: reviewing-the-skill-that-improves-skills
title: "Reviewing the Skill That Improves Skills"
summary: "I reviewed `refine-skill` and `refactor-plan` in a separate ChatGPT conversation and brought the feedback back to the CLI by hand."
tags:
  - agent-skills
  - refine-skill
  - skill-evaluation
  - context-engineering
  - subagents
created: 2026-12-21
updated: 2026-12-21
---

# Reviewing the Skill That Improves Skills

I wrote `refine-skill` to give myself a repeatable way to improve `refactor-plan`. I’d been reading plans and logs from real tasks, finding where `refactor-plan`’s instructions fell short, and revising them for the next run. Now the skill I’d built to help with those revisions needed a review of its own.

## What carried over from the editing thread

When I worked on either skill in the CLI, the main thread accumulated earlier drafts, assumptions, and reasons for the edits. That could leave *stale context* in the thread as the files changed. An earlier draft might describe an instruction I had since rewritten.

I also worried that reasoning we still agreed on could make the agent more forgiving as a reviewer. It might fill a gap in the written instructions with a rule we’d already discussed.

Suppose a report keeps orders with no matching customer and displays a default customer name for each. If the agent checks only orders with a match, its judgment about whether the refactor preserves the report’s behavior has to stay provisional, even if the build passes. If we’d agreed in the editing thread on when to keep the verdict provisional and left that instruction implicit in the skill, I wanted the reviewer to flag the omission.

A study of agent retries uses *context contamination* for a related case in which a failed attempt stays in the conversation and influences the next attempt.

## Reviewing the files in ChatGPT

I edited the skill files locally with a command-line agent. To see what a reviewer would catch in a fresh conversation, I uploaded the current files to ChatGPT. Then I brought the feedback back to the CLI and revised the files again.

![Manual review loop. Edit the skill in the local CLI, upload the current files for review in ChatGPT, and bring the feedback back to the CLI to revise the skill.](/assets/notes/skill-review-loop/review-loop.svg)

*I made this round trip two or three times while refining a skill.*

The feedback helped me improve both skills. The handoff felt wasteful because every pass meant uploading a new copy of the files and bringing the review back to the terminal by hand.

## Where a subagent would fit

In the first quarter of 2026, I was doing these reviews by hand. I hadn’t figured out how to use subagents for this.

If I were setting up the same review now, I’d give a subagent the current skill files, the intended behavior, and the review criteria in a fresh context. I’d ask it to point to the relevant passages and identify missing instructions without seeing the editing conversation. The findings could come directly back to the CLI. I could then weigh them in the main thread, revise the files, and start another review.

## References

- [When Agent Context Goes Stale](https://arxiv.org/abs/2610.05281)
- [Why Retrying Fails: Context Contamination in LLM Agent Pipelines](https://arxiv.org/abs/2605.08563)
