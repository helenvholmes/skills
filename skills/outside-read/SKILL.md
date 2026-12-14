---
name: outside-read
description: "Use to check if an idea makes sense to someone with no context: write a one-paragraph pitch and get a fresh reader's take on it."
---

# Outside read

Check whether an idea still holds up for someone who hasn't heard any of the reasoning behind it. The conversation so far has already convinced you both, so this step deliberately leaves it out.

## Steps

1. **Pitch.** Help the person write one paragraph of at most 120 words covering what the idea is, who it's for (even if that's just them), and why now. Keep their words. Tighten them, but don't add anything.
2. **Fresh reader.** Start a fresh subagent (the Agent tool, general-purpose) and give it ONLY the paragraph, with nothing from the conversation. Prompt:
   > Read this as a smart stranger. (1) Say back in two sentences what this is and who it's for. (2) What's the first question you'd ask? (3) What's the most likely reason it doesn't work, including anything that contradicts itself? (4) What's genuinely interesting about it?

   If no subagent tool is available, give the person that prompt and the paragraph, and ask them to paste both into a new chat.
3. **Compare.** Set the reader's two-sentence read-back against what the person meant. Name the gaps: things they think are obvious that didn't make it into the paragraph, and places the reader got it wrong. Then go through the reader's flags one at a time, asking the person about each before moving to the next.
4. **Revise and rerun.** Revise the paragraph with the person, then run a second fresh reader (a new subagent, not the first one) on the new version. This is part of the skill, not optional: a second read often catches a contradiction the revision introduced. Stop after the second read unless the person asks for more.
5. **Final version.** Show the finished paragraph in full.
6. **Write it up.** Produce one saved write-up for this problem (see below).

## Rules

- Never summarize the conversation into the subagent's prompt. Send only the paragraph and the fixed prompt above.
- Report the reader's answers faithfully, including the harsh ones.
- The person decides what the paragraph says. If they reject a reader's suggestion, find a wording that keeps their meaning and resolves the flag, rather than pressing the suggestion.
- By voice, give the reader's answers one at a time.

## The write-up

The chain `why-this` → `what-would-have-to-be-true` → `outside-read` produces exactly one artifact per problem, made once at the end (or whenever the person stops). Use the session's document type if it has one (a doc artifact, Notion page or similar); otherwise a markdown file. Never one artifact per skill, and never several problems in one artifact: if the person runs a second problem, it gets its own.

Title it with the problem in the person's words. Lead with the decision in one or two sentences, then:

1. **Rules I'm keeping:** the rules, requests and fallbacks, as a short table.
2. **Why this:** the root want, in their words, and any specific want they said still matters.
3. **What would have to be true:** the conditions with their ratings, the attacks that landed, the pre-mortem, and the cheapest test with its continue and stop results.
4. **Final paragraph:** the version that came out of the last outside read, quoted in full.

Keep it in their words, skip anything they rejected, and don't include the reader's raw answers. If the chain stopped early, mark the write-up as in progress and say where it stopped.

## Where this sits

This is the last skill in the chain. If the earlier two haven't run for this problem, run them first.
