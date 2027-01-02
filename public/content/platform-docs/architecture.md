AaryaAI is a set of plain files turned into web pages. There is no database behind the articles, labs, use cases or exams: each one is a text file in a public GitHub repository, and every change to it has a history anyone can read.

## The parts

| Part | What it does | Where it is |
|---|---|---|
| The site | The pages at aaryaai.dev, written in React and TypeScript and built with Vite | [ajch_platform](https://github.com/ajeetchouksey/ajch_platform) |
| Articles | One Markdown file for each article | [ajch_aaryaai_blogs](https://github.com/ajeetchouksey/ajch_aaryaai_blogs) |
| Use cases | One JSON file for each agent design | [ajch_ai_usecases](https://github.com/ajeetchouksey/ajch_ai_usecases) |
| Labs | One JSON file for each lab | [ajch_hol_labs](https://github.com/ajeetchouksey/ajch_hol_labs) |
| Exams | Lessons, questions and case studies for each exam | [ajch_skillup](https://github.com/ajeetchouksey/ajch_skillup) |
| Design | Colours, type and shared page parts | [ajch_brand](https://github.com/ajeetchouksey/ajch_brand) |
| A small service | The subscriber list and "helpful" votes, on Cloudflare Workers | `workers/` in ajch_platform |

Role Prep is a separate app with its own repository and address, [roleprep.aaryaai.dev](https://roleprep.aaryaai.dev/).

## How a change reaches the site

```mermaid
flowchart LR
  A["Change in a<br/>content repository"] --> B["Automatic checks"]
  B --> C["Ajeet approves"]
  C --> D["The site is set to<br/>that exact version"]
  D --> E["Build and publish"]
```

The site never reads "the latest" content. The file `content-manifest.json` names one exact commit of each content repository, and both the build and your browser read that commit. Two things follow from this:

- Merging an article doesn't publish it. Moving the site to the new commit does, and that is a second approval.
- Undoing a mistake means pointing back at the previous commit.

## What happens when the site is built

1. TypeScript is checked and the pages are bundled. Each page loads only the code it needs.
2. The pinned content is checked out, and the text of every article, use case and lab is written into its own HTML page. Search engines and AI assistants can read it without running JavaScript.
3. The search files, sitemap and RSS feed are written from the same content.
4. The exam pages are built from the pinned exam repository.
5. Everything is sent to Cloudflare Pages, which serves the site.

Search runs in your browser, over a file that is downloaded when you open the search page. What you type isn't sent to AaryaAI.

## What checks the site

| When | Check |
|---|---|
| On every pull request | Types, code style, brand rules, tests, a full build and a limit on file size |
| On every pull request | A security scan of the code and of new packages |
| After each release, and every day | A visit to the live pages, to see that they answer, have readable text and show the published content |
| Every week | A report on gaps and duplicates in the content |

When the daily visit finds a problem, it opens an issue on GitHub or updates the one that is open.

## What is kept about you

Your exam progress stays in your browser. The site counts page views with Google Analytics and Cloudflare Web Analytics. If you subscribe, your email address or GitHub username is stored by the service above. A “Did this help?” answer adds one to a count, without your name.

There are no accounts. Until January 2027 you could sign in to save results from earlier quizzes. Results in your browser are still on [Your progress](/profile). If you signed in with GitHub, a copy is in a private gist in your own GitHub account.

## Who does the work

Ajeet Chouksey decides what to build and what goes live. AI agents plan, draft, build and check. [See how the team works](/team).
