---
id: 101
slug: reinforcing-my-first-agent-skill
title: "Reinforcing My First Agent Skill"
summary: "I used plans and logs from real refactors to see where `refactor-plan` left too much for the agent to infer and what I needed to spell out."
tags:
  - agent-skills
  - refactoring
  - skill-evaluation
  - behavioral-parity
created: 2026-12-20
updated: 2026-12-27
---

# Reinforcing My First Agent Skill

In the spring of 2026, I was using my first coding-agent skill, `refactor-plan`, in a Java and Kotlin codebase. I’d been reading the agent’s plans and logs to see whether the code still behaved as I expected. When the agent missed a case I knew to check, I started asking myself another question. Had I told it to look for that?

## Making the checks travel

I’d worked out the checks locally in a particular stack. I knew to check how Spring wired the pieces together and what the MySQL queries read or wrote. By the time I committed `refactor-plan`, I’d already written it to work across stacks. What would I ask the agent to check in a codebase that used neither Spring nor MySQL?

Take a report that keeps orders even when there’s no matching customer. It fills in a default customer name for each of those orders. In a Spring application backed by MySQL, I’d look at the join and the code that mapped the result. In a command-line program that read files, I’d trace the filter and the code that formatted each row. In either case, a refactor that dropped an unmatched order would change the report.

That was the kind of expectation I wanted the plan to spell out. The repository told the agent where to look. The plan told it which outcome to check.

Across stacks, I wanted each plan to identify a baseline for comparison, name the behavior to preserve and call out any deliberate changes. I also wanted the work split into steps small enough to check individually, each with a clear condition for moving on. The agent could choose checks for the affected paths and follow the repository’s convention for where to keep the plan.

## What the evidence let me conclude

I wanted to read a plan and a log together and see how the agent had reached its conclusion. The plan laid out what to check. When the agent changed code during a tracked refactor, I asked it to record what it did and what it verified in a log for that step or batch. If the repository already kept a lasting record of the same work with those details, the agent could use it. The log also captured confirmed blockers, runtime checks and handoffs.

When I needed to know whether the behavior matched or a change was safe to merge, I wanted a separate merge check that explained the judgment. I made the evidence requirements explicit in the skill. The agent had to identify the baseline, down to the exact commit when available, and trace the affected paths through the old and new code. Depending on the change, that meant comparing reads and writes, output mappings, side effects and what happened on failure.

Suppose the build passed and the agent checked only orders with a matching customer. What could it conclude about the report? As long as a relevant path remained unchecked, the judgment about whether the behavior matched had to stay provisional. That was also the default when I was just exploring options without a merge decision. If a later check revealed a difference, the agent had to report it and correct any earlier claim that the behavior matched.

## Revising the skill after a run

I could use those records to ask two questions. Did the code still do what I expected? Did the skill lead the agent to check the right things and draw a conclusion the evidence supported?

I’d already written `refine-skill` to make that second kind of review repeatable. I’d start with a plan or log from a real refactor, find the instruction that left room for the mistake and try the revised skill on a similar task.

A line in the Agent Skills guide helped me recognize the loop I’d been running by hand.

> Even a single pass of execute-then-revise noticeably improves quality, and complex domains often benefit from several.

The guide asks you to try real tasks, look at successful results as well as failures, and read the steps the agent took alongside its final output.

Imagine the merge check called the report refactor safe. I’d start with the plan. Did it mention orders with no matching customer? If the plan left them out, I’d check whether the skill told the agent to look for fallback behavior when planning the work. If that instruction was missing, that’s where I’d add it.

If the plan covered those orders, I’d look for the check in the log and the steps the agent took. Suppose the agent had skipped it. I’d go back to the rule for the merge verdict. Had I made it clear that even one unchecked case was enough to keep the verdict provisional? If the rule was already clear, I’d look at why the agent had missed it before changing the skill.

I’d keep the original verdict and the log together for comparison. On a similar task, would the agent again call the refactor safe while the unmatched orders were still unchecked? If it hadn’t checked them, I’d expect it to name the gap and keep the verdict provisional.

If the agent checked those orders, I’d look for two things in the merge check. Did the report keep them? Did it still fill in the default customer name? If the orders were there but the name was missing, I’d expect the agent to report the difference immediately and retract its earlier claim.

![Use the skill on a real task, review the plan or log, revise the instruction, and rerun on a comparable task. If the skill repeats the error, review the new output. Otherwise, record that the issue was absent in this run.](/assets/notes/reinforcing-agent-skill/refinement-loop.svg)

*A comparable rerun tells me whether the same mistake showed up on that task.*

With `refine-skill`, I could also start from a realistic transcript or use the skill’s own files as evidence when the problem was visible in their structure. I’d check which files the agent produced and whether each held the information it was supposed to. If I couldn’t run a comparable task, I’d record what still needed checking.

In *How Refactoring Led to My First Agent Skill*, I was following what a code change did to its callers. I began doing something similar with the skill, a task at a time. A correction I had made in the middle of one job could now help shape the plan for the next one.

## References

- [Agent Skills guide on refining with real execution](https://agentskills.io/skill-creation/best-practices#refine-with-real-execution)
