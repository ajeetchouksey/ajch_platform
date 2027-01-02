A use case is a worked design for an AI agent in a real company: the problem, the steps, who decides, and where it fails. They live in [ajch_ai_usecases](https://github.com/ajeetchouksey/ajch_ai_usecases).

## Before you write

Open an issue in that repository that describes the problem and who has it. A use case needs a real problem with a cost you can name, such as hours, money or errors. Look through [the published ones](/usecases) first, as yours may be a variation of one of them.

## Write the design

Each design is one file, `content/usecases/cases/your-case.json`. The quickest start is a copy of a published one. These are its parts:

| Field | What to write |
|---|---|
| `id`, `title` | The id uses small letters and hyphens, and becomes the address |
| `vertical`, `patterns` | Ids that already exist in `content/usecases/index.json` |
| `problem` | Two to four sentences on what hurts today, with a number |
| `solution` | What the agent does, in two to four sentences |
| `whoItsFor` | The roles that would use it |
| `workflowSteps` | The steps in order, from the trigger to the result |
| `keyInsights` | The one design lesson that isn't obvious |
| `mermaidDiagram` | The design as a Mermaid flowchart |
| `architectureNotes` | The decisions behind the design |
| `techStack`, `integrations` | The products used, and the systems it reads from or writes to |
| `failureModes` | At least two ways it fails, each with what to do about it |
| `scalingConsiderations` | What changes when many more people use it |
| `relatedUseCases` | Published designs that help the same reader |

Say in the steps where a person decides. In your pull request, name those steps, because the site marks them in gold.

## Add it to the lists

1. In `content/usecases/index.json`, raise `totalCount` and the counts of the industry and patterns you used.
2. In `content/usecases/_source-intel.json`, add `id`, `title`, `vertical` and `patterns` to `catalogUseCases`. The list page reads this file, so a design that isn't in it can't be found there.

## Check it and send it

Run the check from the top of the repository, then open a pull request:

```bash
node scripts/validate-content.mjs \
  content/usecases/index.json \
  content/usecases/_source-intel.json \
  content/usecases/cases/*.json
```

## How it goes live

Ajeet reads and merges it, then moves the site to the new version in a second pull request. The design appears at `/usecases/your-case` when that one is merged.
