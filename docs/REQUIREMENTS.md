# Hackathon Requirements — AWS "Amplify Your Ideas"

Verified live on 2026-12-29 (UTC) against the official sources below. Where this file and the official Rules disagree, the official Rules win. Content was rephrased for compliance with licensing restrictions.

- Hackathon page: https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas
- Announcement article (Dec 18, 2026): https://builder.aws.com/content/3Nf3J1dL47nHYBNjnDDww7EGWuQ/that-app-idea-you-keep-coming-back-to-could-win-dollar15000
- Full Rules: linked as "Rules" / "Terms apply" from the hackathon page. **HUMAN TODO:** open the Rules tab while signed in to Builder Center and confirm the items marked (R) below; the Rules tab did not render for an unauthenticated fetch.

## Eligibility

| Item | Value | Status |
|---|---|---|
| Age | 18 or older | Verified (page) |
| Profile | Active builder.aws.com profile, registered for the hackathon | Verified (page) |
| Employees | Amazon and AWS employees cannot enter | Verified (page) |
| Countries | "Some countries" are excluded; the list is in the Rules | **(R) HUMAN MUST CHECK** that Pakistan (or your country of residence) is eligible |
| Original work | App not published before | Verified (page) |

## Mandatory submission items

| # | Requirement | Where we satisfy it |
|---|---|---|
| 1 | Proof that the **Amplify skill was installed in the AWS Agent Toolkit** and used to build the app | `docs/AGENT_TOOLKIT_USAGE.md` (timestamped log + commit SHAs) |
| 2 | Web app **deployed on AWS Amplify, built on the Amplify free tier** | `amplify.jsonc`, Basic ($0) plan |
| 3 | **Live app** reachable at a public URL during judging (apps not live do not move on) | Amplify `production` URL (README badge) |
| 4 | **GitHub repo** link with app code and a README | https://github.com/muhmdusman/aws-amplify-hackathon |
| 5 | **Demo video under 3 minutes** showing the app in action (see Rules for details) | `docs/VIDEO_SCRIPT.md` (target ≤ 2:50) |
| 6 | **Article, 500+ words**: overview, why it matters / problem, an "aha" moment, a tip or community resource, what you learned / would do differently, **what the app costs to run** | `docs/ARTICLE.md` |
| 7 | **One category tag** on the Builder Center project | `#social-good` (exact spelling verified on page) |

(R) Video details from the user's brief that must be confirmed in the Rules: spoken mention of the competition, and a video description starting with `#AWSAmplifyCompetition`. Our script does both, so it is safe either way.

## Categories (verified)

`#workplace-efficiency`, `#daily-life-enhancement`, `#commercial-potential`, `#social-good`, `#personal-expression`.

Social good is defined as apps creating measurable improvement for underserved communities in education, health, or climate resilience. Nodal targets education for Grades 8–12 students in Pakistan's public-school system.

## Judging gates (verified)

| Gate | Who | Outcome | Week of |
|---|---|---|---|
| Gate 1 | AI + human scoring | Top 100 semi-finalists | January 18, 2027 |
| Gate 2 | Human judging (AWS experts) | 50 finalists | January 25, 2027 |
| Revisions | Finalists get judge feedback, one week to refine | — | February 1, 2027 |
| Gate 3 | Human judging | 10 winners (2 per category) | February 8, 2027 |
| Announce | — | — | February 22, 2027 |

## Scoring rubric (25% each, verified)

1. **Technical innovation and originality** — freshness of the idea and creative use of Amplify and other AWS services.
2. **Craft and execution** — build quality and reliability at the public URL: clean responsive UI, solid error handling, organized repo, a README that lets someone else run it.
3. **Usefulness and impact** — solves a real problem for real people in the category; name a specific user, show the problem, prove the improvement.
4. **Creativity and storytelling** — article and video explain idea, build, and learnings; open with the problem, show the app working, share an honest "aha".

Mapping to features: `docs/JUDGE_RUBRIC_MAP.md`.

## Prizes (verified)

Category Champion: $15,000 cash + $5,000 AWS credits (one per category). Runner-up: $5,000 cash + $5,000 credits. Winners also get a showcase slot, a re:Invent 2027 demo-video feature, a swag bundle, and a certificate.

## Deadline

**January 15, 2027, 11:59 PM PST** (= January 16, 2027, 12:59 PM PKT). Verified in the Dec 18 announcement article.

Internal plan: feature freeze **Jan 10, 2027** (end of day PKT), target submit **Jan 14, 2027**.

## License

The brief requires Apache-2.0 for our repo. (R) Confirm the Rules do not require a specific OSI license; Apache-2.0 is OSI-approved either way.
