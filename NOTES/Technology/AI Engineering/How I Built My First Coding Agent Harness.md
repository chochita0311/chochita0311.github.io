---
id: 104
slug: how-i-built-my-first-coding-agent-harness
title: "How I Built My First Coding Agent Harness"
summary: "I gave each coding agent a job, but the work still felt disconnected. I started building my harness around what each agent needed from the one before it."
tags:
  - harness-engineering
  - coding-agents
  - context-engineering
  - workflow
created: 2026-12-27
updated: 2026-12-27
---

# How I Built My First Coding Agent Harness

I kept hearing people talk about moving from context engineering to harness engineering. Around the same time, I came across Taskmaster for managing development tasks and Superpowers for guiding coding agents through a development workflow.

I had a rough idea of what it meant to give an agent the context it needed. I couldn’t quite picture what a harness was. I wanted to build one anyway.

The first thing I did was write a job description for a product manager.

## I pictured a team

I knew how a development team worked. A product manager would decide what we were building. A designer would work out how it should behave. Engineers would build it, and QA would check the result.

So I opened a folder called `agents` and started writing a Markdown file for each of those roles. I had files for frontend, backend, database and cloud engineers. I even made room for the people who would eventually build the mobile apps.

I remember thinking that if I described each job in enough detail, the agents would know how to work together. I wrote down what each role was responsible for, what it needed from the others and what it owed them in return.

I was particularly clear about who got to make decisions. I put this line in the project instructions.

> Only The Product Manager defines plan and acceptance criteria

I thought I’d settled the question of who was in charge.

## The roles were there. Where was the handoff?

I asked the agent to build a feature. It wrote the code and recorded what it had done. I could open the role documents, look at the changes and read the work log. Somehow, all three felt like separate pieces of work.

I’d imagined the PM handing a decision to the engineer, the engineer building around it and QA coming back with a question that might change what happened next. I couldn’t tell where any of that had happened.

Even the log felt like something I’d asked the agent to write after it was done. If I’d left it out, would the next agent have done anything differently?

That question made me look at the documents I’d written. I’d told the engineer to follow the PM’s plan. But when I asked for a feature, the agent already had my request in front of it. It could start coding straight away. What would make it wait for the plan?

## Making one step depend on the last

My first instinct was to write a more detailed set of instructions for the PM. I laid out how to break up the work, assign tickets, get my approval and decide when the work was done.

Writing those instructions made me wonder why I’d given the PM so much authority in the first place. If the agent misunderstood what I wanted, every role after that could do its job perfectly and we’d still build the wrong thing.

I wanted the agent to draw up the plan and suggest how to break it down. I’d decide what we were building and when to start.

I called the first role the PRD Normalizer. It took my request and drafted a product requirements document, or PRD. I wanted to see what the agent understood, what it had left out and what it still needed to ask me.

The next role, the Feature Planner, needed an **approved** PRD. If I was still answering questions about the draft, it had to wait. Once I’d agreed on the scope, the planner could propose smaller pieces of work. I’d pick one and approve it for implementation.

![I give the PRD Normalizer my request and review the draft requirements. Once I approve the scope, the Feature Planner proposes features. I choose one to build.](/assets/notes/first-harness/approval-points.svg)

*I wanted to make two decisions separately. What should the product do? Which part should we build now?*

I could agree with the entire plan and still want to try one small change before committing to the rest. So I made the approved feature the starting point for the work that followed.

## How I actually ran it

Once I’d picked a feature, I used a set of prompts I called the runner. I ran one role at a time. Each prompt identified the run and pointed the agent to the approved feature and the documents it needed for that step.

I started with the orchestrator. It picked the checks the feature needed and told me which role to run next. The Spec Agent then turned the feature into a specification that spelled out what the builder should implement and what the evaluators should check. If it found an open question that would change the feature, it had to stop and ask me.

The builder and the evaluator both worked from that feature and spec. The builder reported what it had changed, what it had checked and where it had run into trouble. The evaluator looked at the implementation and recorded a pass or fail for each acceptance criterion.

This was the handoff I’d been looking for. I could follow a decision I’d made in the plan all the way through to a check in the evaluation report.

## How far back did we need to go?

I’d originally thought of QA as the last step. Now I was much more interested in what happened after a check failed.

I gave the orchestrator three ways to handle a failure. Which one it chose depended on where we’d lost track of what the feature was supposed to do.

![The orchestrator sends a coding defect back for a fix, a missing implementation detail back to spec review and an unresolved product decision back to planning.](/assets/notes/first-harness/failure-routing.svg)

If the spec was clear and the code behaved differently, the fix agent could take the evaluator’s findings, make the correction and send it back for another check. If we’d agreed on the behavior and the spec had left it out, we needed to correct the spec first. And if I’d never settled the question in the first place, the agent had to come back to me.

That last case came up in my first run. I’d asked for a second way to do something, but I’d also used the word “replace” when I described the part of the screen that could change. When I tried it, the new option worked and the old one was gone.

We went back to the plan and spelled out that the original option should stay the default. Then we revised the spec and the implementation. The earlier pass only covered the replacement, so we set it aside. The same run passed once we’d checked that we could switch between the two options and use either one.

## What I came to mean by a harness

I started keeping a record for each run. It showed which feature I’d approved, which spec we were using, what the evaluators had found and which role should pick up the work next.

Now I had a reason to open the record before doing anything else. If I came back the next day and saw a question I’d never settled, I knew what I had to decide before the agent could carry on.

That was when I started to feel like I’d built a harness. I could hand a piece of work to an agent and see how far it should go on its own, what it needed to leave behind and when it had to come back to me.

I’ve kept refining the checks, testing the workflow itself and automating parts of it. I still ask myself the question I had about that first work log. If I took this document away, what would the next agent have to guess?

## References

- [Taskmaster](https://github.com/eyaltoledano/claude-task-master)
- [Superpowers](https://github.com/obra/superpowers)
- [The harness I’ve continued to develop in ai-assets](https://github.com/chochita0311/ai-assets/tree/master/harness)
