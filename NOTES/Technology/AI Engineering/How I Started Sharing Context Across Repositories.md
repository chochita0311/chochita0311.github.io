---
id: 103
slug: sharing-context-across-repositories
title: "How I Started Sharing Context Across Repositories"
summary: "I used to keep my working notes inside one repository. I wrote `workflow-context-sync` so I could look up the work that connected several projects from whichever one I had open."
tags:
  - agent-skills
  - context-engineering
  - workflow-context-sync
  - workflow
created: 2026-12-27
updated: 2026-12-27
---

# How I Started Sharing Context Across Repositories

When I first started working with a coding agent, I kept my notes in the repository I had open. If I stopped halfway through a refactor, I could come back the next day, read my notes and pick up where I’d left off.

I was used to thinking of documentation as something that belonged to one repository. As I worked on related modules across several projects, I started to wonder where to write down the work that connected them.

## What belonged to both projects?

I could open either repository and find out what had changed there. What I wanted to know was how the changes fit together. Why had I decided to touch both modules? How far had I gotten in each project? What was I still unsure about?

I could write those answers down in both places. Then every time I learned something new in one project, I’d have to remember to update the other project’s notes too.

I wanted to write those answers down once and be able to refer to them from either project.

![Project A and Project B each have local notes. Both share one record of related changes, decisions and open questions.](/assets/notes/workflow-context/shared-context.svg)

*From either project, the agent can read the same account of the work they share.*

Say I’d decided to change two related modules, one in each repository. I’d made the first edit and checked that it worked. The notes for that project could tell me what I’d done there. The shared record could also tell me why the other module needed to change.

## What I wanted a new session to know

When I reviewed `refine-skill`, I wanted a fresh conversation so the reviewer could judge the files without hearing me explain what I’d meant.

Now imagine I open a fresh session in the second repository. I want the agent to know why I changed the first module, what I checked and what’s left to do. I can point it to the shared record and pick up the work from there.

It seems obvious to me now that I could switch projects and start a new session while still working on the same problem. I think that was when I began to see how context could carry over across both sessions and projects.

I first put the idea into `project-context-sync`. For a workspace with several repositories, I could keep a file called `inter-context.md` in their shared parent directory and point the agent to it from any of them.

## Keeping the shared context up to date

When I replaced `project-context-sync` with `workflow-context-sync`, I wanted the agent to keep track of where each piece of information came from. A ticket might describe a change we’d agreed on for both modules. The code in each repository would tell me how much of that change we’d actually made.

If I’d only changed the first module, I might leave this note in the shared record.

> First module updated and checked. The second module still needs the same change.

Once I’d checked the second edit, I’d update that same record with the result.

Today, the skill looks for the document or set of documents that already holds the context for the work. If I need a new record, I choose where to keep it and approve its creation.

## References

- [workflow-context-sync](https://github.com/chochita0311/ai-assets/blob/master/skills/workflow-context-sync/SKILL.md)
