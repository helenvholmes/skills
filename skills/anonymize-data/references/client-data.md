# What counts as client data, and how stand-ins work

Shared by `anonymize-data`, `anonymize-text` and `anonymize-images`.

## What counts

| Kind | Examples | Usual severity |
|---|---|---|
| **Credentials** | An API key, token, password or session URL visible in a screenshot or recording | Serious, and it needs revoking, not just hiding (see `secrets-scan`) |
| **Real people's personal data** | Names, emails, phone numbers, addresses, usernames and handles, faces and avatars, signatures, in a product screenshot, a chat, a comment thread or a user-research quote | Serious |
| **Customer and business data** | Account names, order or transaction rows, amounts, IDs, health or financial records, private messages, revenue, metrics and growth figures the client never published | Serious |
| **Unreleased or confidential work** | Roadmaps, features that never launched, codenames, internal strategy decks | Serious if under NDA; otherwise the author's call |
| **Internal systems** | Internal hostnames and URLs (`*.corp`, `*.internal`, staging domains, `*.atlassian.net`, Slack workspace names), internal tool names, repo paths, employee directories, browser tabs and bookmarks bars in a screenshot | Moderate |
| **The client's identity** | Logo, name, product name, distinctive UI, when it may be under NDA | Moderate, `yourCall` |
| **Metadata and names** | EXIF (GPS, camera owner, author), PDF author and title, layer and artboard names in an SVG, filenames like `acme-billing-v3.png`, alt text and captions | Minor, unless it reveals something above (then that severity) |

Real data has a texture fake data doesn't: names that aren't "Jane Doe", amounts that aren't round, dates that line up with the project, emails on real domains. When you can't tell whether a value is real or a placeholder the designer typed, list it and ask; don't guess either way.

## Stand-ins

Whatever replaces real data, in text or in an image:

- Replace with **fictional data of the same shape**: a name of similar length and the same kind (a person for a person, a company for a company), an email at `example.com`, `example.org` or `example.net` (reserved for exactly this), phone numbers in a reserved fictional range (`555-0100` to `555-0199` in North America, Ofcom's drama ranges in the UK), figures rounded or scaled so trends keep their shape but not their values.
- **Stay consistent.** Keep one table of real → fictional for the whole site, so the same customer has the same fake name in the text, the caption and the screenshot. It goes in the learnings file's Stand-ins, never in the project: it's a key to the real data.
- Never swap in a **real** company, product or person, and avoid fictional names that happen to belong to someone (check a company name quickly before using it).
- A client's name the author can't use becomes a description of the client ("a European neobank", "a Fortune 500 retailer"), which usually tells a reader more anyway.
