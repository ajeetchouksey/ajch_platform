A lab is a build someone can finish in one sitting, with a result they can check. They live in [ajch_hol_labs](https://github.com/ajeetchouksey/ajch_hol_labs).

## Before you write

Open an issue in that repository with the problem the lab solves and what people have at the end. Every lab starts from a real problem. Build it yourself once from an empty account, and write down the time and the cost as you go.

## Write the lab

Each lab is one file, `content/hol-labs/labs/your-lab.json`. Copy a published one and replace every field. These matter most:

| Field | What to write |
|---|---|
| `problemStatement` | The real problem, and who has it |
| `approachRationale` | Why this approach, and a real alternative you turned down |
| `prerequisites` | Exact things to have ready. "An Azure subscription with the Contributor role", not "basic Azure knowledge" |
| `steps` | For each step: `instructions`, `whyItMatters`, `expectedResult`, and `code` that runs as written |
| `validationChecklist` | Three to six yes or no checks that it works |
| `cleanup` | One line for every resource that costs money |
| `costEstimate` | What it costs to do the lab, and to leave it running |

Each step needs a `whyItMatters`. Without it, people follow clicks and learn nothing they can use elsewhere. Add a `mermaidDiagram` only when there is more than one path to show.

Link only to articles, use cases, exams and labs that exist. An empty list is fine.

## Add it to the list

In `content/hol-labs/index.json`:

1. Raise `totalCount` and the count of its domain.
2. Add a short entry to `labs`, with the same ids in its `related…` lists as the lab itself.
3. If it follows or precedes another lab, add the link back in that lab's file too.

## Check it and send it

Run the check from the top of the repository, then open a pull request:

```bash
node scripts/validate-content.mjs content/hol-labs/index.json content/hol-labs/labs/*.json
```

## How it goes live

Ajeet reads and merges it, then moves the site to the new version in a second pull request. The lab appears at `/hol-labs/your-lab` when that one is merged.
