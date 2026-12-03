# Resume checklist

What `resume-review` scores a resume against. A resume has three readers, and each one decides whether the next one sees it:

1. **The applicant tracking system (ATS).** It pulls the text out of the file and files it into fields. If the text comes out scrambled, or the contact details are in a header it skips, the resume can fail before a person reads it.
2. **The recruiter's skim.** The Ladders eye-tracking study (2012, repeated 2018) found recruiters spend about seven seconds on a first pass, mostly on the name, current title and company, previous titles and companies, dates and education. The top third of the page has to make the case on its own.
3. **The hiring manager.** They read the bullets to see scope, judgment and impact, and, for a designer, they click through to the portfolio. The resume's job here is to get that click and to agree with what they find.

The ideas folded in:

- **Accomplishments, not duties.** Laszlo Bock's formula from his time running hiring at Google: "Accomplished [X] as measured by [Y], by doing [Z]." A bullet that names what changed, how they know, and what they did beats a list of responsibilities.
- **The posting is the brief.** The words a posting uses are the words the ATS searches for and the recruiter scans for. Where the person has done the thing, the resume should say it in the posting's words; where they haven't, it shouldn't pretend.
- **The resume is a trailer for the portfolio.** For a designer, the resume opens the door and the portfolio makes the case. Titles, dates and project names that disagree between the two read as carelessness or worse.

These are summaries in this repo's own words; read the sources for the full argument.

## The nine parts

Each has a key (used in the report's scorecard) and a name. Mark each **Shown**, **Thin** or **Missing**, with a one-line reason. Score the resume as a whole: a part that's strong in one role and missing in another is **Thin**, and the suggestions say where.

1. **`parse` · Reads cleanly by machine.** The text a parser extracts comes out complete and in reading order: name, contact details, each role with its title, company and dates together. Lenses: two columns that interleave line by line; a sidebar that lands after the experience, or in the middle of it; contact details or the name only in the page header or footer; text that's part of an image or an outlined font; skill bars or icons with no words; ligatures or odd fonts that extract as garbage ("ﬁ" for "fi", missing characters).
2. **`top` · The top third makes the case.** Name, a title that matches the job they want, location or remote, an email, and a portfolio link someone can click and type. Lenses: no target title, so the reader has to work it out from the history; the portfolio link missing, buried at the bottom, or not a live link in the PDF; a long URL where a short one would do; a photo, date of birth or full home address (in many countries these invite bias and aren't expected).
3. **`summary` · A summary that earns its lines, or none.** One or two lines on who they are, what they do best and what they're looking for, specific enough that it couldn't be anyone's. Lenses: a list of adjectives ("passionate, detail-oriented, creative"); an objective about what they want rather than what they bring; a summary that repeats the first role.
4. **`scope` · Each role's scope is clear.** For each role: the company in a few words if it isn't well known (stage, size, what it makes), the team, and what they owned. Lenses: a title with no sense of whether they led a team or were the only designer; a company no reader will know, with nothing to place it; a promotion collapsed into one line, hiding the growth.
5. **`impact` · Bullets show what changed.** Most bullets name an outcome and how they know, in the XYZ shape, starting with a strong past-tense verb that says what they did. Lenses: duties ("Responsible for…", "Worked on…"); outcomes with no measure where one exists; a team's result written as theirs alone, or theirs hidden as "we"; more than five or six bullets on one role, so the best one is lost.
6. **`order` · The most relevant work gets the most room.** Recent and relevant roles carry the most bullets, old or unrelated ones shrink to a line, and the strongest bullet in each role comes first. Lenses: a ten-year-old job with as many bullets as the current one; an unrelated early career taking a third of the page; the best accomplishment in a role sitting at the bottom of its list.
7. **`fit` · It fits the job they want.** The skills, tools and kinds of work the posting asks for appear where the person has really done them, in the posting's words. With no posting, judge against the role they named. Lenses: the posting asks for "design systems" and the resume says "component library" for the same work; a requirement they meet that's never mentioned; a skills list padded with things they wouldn't want to be asked about.
8. **`match` · It agrees with the portfolio.** Titles, companies, dates and project names match the portfolio site and, when it's available, LinkedIn; the projects the resume leans on have case studies, and a bullet can point to one. Lenses: a title that differs between the resume and the site; dates that don't line up; the resume's biggest claim has no case study, or the portfolio's best case study isn't mentioned.
9. **`form` · Length and consistency.** One page for under about ten years of experience, two at most; one date format throughout; past tense for past roles and present for the current one; consistent punctuation at the ends of bullets; the file named so a recruiter can find it later (`firstname-lastname-resume.pdf`). Lenses: a second page with three lines on it; "Jan 2021", "01/2022" and "2023" in one document; text set so small it fits but can't be read printed.

## Which parts weigh most

For the scorecard's "Recruiters look for this" marker: **`parse`**, **`top`** and **`impact`**. `parse` and `top` decide whether anyone reads further; `impact` decides what they think when they do. A suggestion that fixes one of these is usually heavy. For a designer, a missing or broken portfolio link (`top`) is always heavy. Suggestions on `summary` and `form` are usually light.

## Basis tags

Cite these as the suggestion's `basis`, in the form `Resume: impact` or `Resume: parse`. Name the idea behind it in the body when it helps: `Bock: XYZ`, `Ladders: the seven-second skim`.
