---
id: 101
slug: reinforcing-my-first-agent-skill
title: "Reinforcing My First Agent Skill"
summary: "I generalized refactor-plan beyond Java, Kotlin, Spring, and MySQL and used plans and logs from real work to revise its instructions."
tags:
  - agent-skills
  - refactoring
  - skill-evaluation
  - behavioral-parity
created: 2026-12-20
updated: 2026-12-20
---

# Reinforcing My First Agent Skill

My first coding-agent skill, `refactor-plan`, grew out of work in a Java and Kotlin codebase. When I planned a change, I knew to check how Spring wired the pieces together and what the MySQL queries read or wrote. To use the same skill in a different stack, I had to describe what I was checking in terms that would still make sense there. As I used the skill, its plans and logs gave me a way to see where the instructions needed work.

## Making the checks travel

Take a report that includes records even when some related data is missing. In the Spring and MySQL version of this example, I would look at the join and the code that maps its result. In a command-line program that reads files, I would trace the filter and the code that formats each row. If the old report kept an unmatched record and filled in a default value, a refactor that drops the record changes the report in either program. The repository tells the agent where to look. The plan tells it which outcome to check.

I kept the same requirements for the plan across stacks. It needed a baseline for comparison, the behavior to preserve, any deliberate changes, and steps small enough that I could check each one before moving on. I wanted each step to say how I would know it was done. The agent could choose checks for the affected paths and follow the repository’s convention for where to keep the plan. The first committed version of `refactor-plan`, dated April 1, 2026, already calls itself general-purpose. I remember the stack-specific starting point from the local work that led to it.

## What the evidence let me conclude

The April 3 and 4 revisions made one rule especially clear. When the question was whether behavior matched or the change was safe to merge, the agent had to pin a baseline, down to the exact commit when available, and trace the affected paths from the old code to the new code. Where applicable, that meant comparing reads and writes, output mappings, side effects, and what happened on failure. Any relevant path left unchecked kept the parity judgment provisional, even with a passing build. If I was only exploring options without a merge decision, parity stayed provisional by default. If a later check found a difference, the agent had to report it and correct any earlier claim that the behavior matched.

By April 19, the instructions gave the records distinct jobs. The plan held the expectations and checks. When tracked work changed code, a step or batch log was the default place to record what happened and what was verified. An existing record could serve that purpose if it covered the same event in an equivalent, durable form. The log also kept confirmed blockers, runtime checks, and handoffs. A merge check recorded the judgment about parity or merge safety. After a run, I could use those records to ask two questions. Did the code still do what I expected? Did the skill lead the agent to record what it had checked and give a verdict the evidence supported?

## Revising the skill after a run

A line in the Agent Skills guide helped me see that second question as part of a short loop I kept running by hand.

> Even a single pass of execute-then-revise noticeably improves quality, and complex domains often benefit from several.

The guide asks you to try real tasks, look at successful results as well as failures, and read the steps the agent took alongside its final output. I could start with what one task had already left behind.

Suppose a merge check calls the report refactor safe, and the evidence it presents covers only records with matches. If the instruction leaves that decision unclear, I can spell out in the skill when a verdict should stay provisional. On the next comparable run, I can see how the agent handles the unmatched record. If it checked that case, the merge check should say whether the record and its default value were preserved. If the case is still unchecked, the merge check should name the gap and keep the verdict provisional.

![Use the skill on a real task, review the plan or log, revise the instruction, and rerun on a comparable task. If the skill repeats the error, review the new output. Otherwise, record that the issue was absent in this run.](/assets/notes/reinforcing-agent-skill/refinement-loop.svg)

*A comparable rerun checks the original error on one task.*

The first committed `refine-skill` instructions, from April 1, describe the same kind of comparison. A previous output or a realistic transcript can serve as the baseline. I can check which files the agent produced and whether each held the information it was supposed to. The skill’s own files can serve as evidence when the problem is visible in their structure. Find the part of the skill that owns the missing requirement, revise it, and use a comparable rerun to see whether the problem still appears. If a rerun is unavailable, record what still needs to be checked.

In the first article, I was following what a code change did to its callers. I began doing something similar with the skill, a task at a time. A correction I had made in the middle of one job could now help shape the plan for the next one.

## References

- [Agent Skills guide on refining with real execution](https://agentskills.io/skill-creation/best-practices#refine-with-real-execution)
