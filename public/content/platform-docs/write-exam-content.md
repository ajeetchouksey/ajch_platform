Lessons, practice questions and case studies for the exams live in [ajch_skillup](https://github.com/ajeetchouksey/ajch_skillup). To suggest one question without Git, [use the Contribute page](/contribute).

## Before you write

Open an issue in that repository with the exam and the topic. Work from the provider's current official study guide, and never from questions you remember from a real exam. Sharing those breaks the exam's rules, and we won't publish them.

## Where things are

Each exam has one folder, `content/skillup/` and then its id:

| File | What it holds |
|---|---|
| `index.json` | The topics of the exam, its files, its version and a list of changes |
| `questions/` | Practice questions, one file for each topic |
| `notes/` | Lessons and study notes in Markdown |
| `scenarios/` | Longer case studies with several questions |
| `task-statements.json` | Which question covers which point of the official study guide |

## Write a question

Add it to the file of its topic, with the next free number in the id:

```json
{
  "domain": 2,
  "id": "ab731-d2-041",
  "scenario": "The situation the question is about.",
  "question": "What should the team do first?",
  "options": ["…", "…", "…", "…"],
  "correct": 1,
  "explanation": "Why the right answer is right, and why each of the others isn't.",
  "difficulty": "medium",
  "tags": ["responsible-ai"]
}
```

`correct` counts from 0, so 1 is the second option. Two habits make a question worth answering:

- Keep the options about the same length. When the right answer is always the longest, people learn to pick the longest.
- Build each wrong option on a mistake people really make.

## Record the change

In the exam's `index.json`, raise `contentVersion`, set `contentUpdatedAt` to today and add a line to `changelog`. Then update the summary of all exams:

```bash
npm run catalog
```

## Check it and send it

Run both checks, then open a pull request:

```bash
npm run validate
node scripts/check-option-lengths.mjs content/skillup/ab731/questions/*.json
```

## How it goes live

Ajeet reads and merges it, then moves the site to the new version in a second pull request. The exam shows your change when that one is merged.
