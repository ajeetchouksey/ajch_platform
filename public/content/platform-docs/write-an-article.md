Articles live in their own repository, [ajch_aaryaai_blogs](https://github.com/ajeetchouksey/ajch_aaryaai_blogs). You don't need the code of the site to write one.

## Before you write

Open an issue in that repository with the question your article answers, who asks it, and your short answer. Wait for a reply before you draft, so that you don't write something that is already planned. If you'd rather not use Git at all, [send the article from the Contribute page](/contribute).

## Write the article

Create a branch, and a file `content/blog/posts/your-article.md`. Use plain Markdown. Tables, code blocks and Mermaid diagrams all work, and pictures go in `content/blog/images/`.

- Give the title a clear position, not a topic. "Your Retry Loop Is Not a Fallback Strategy" says more than "Error handling".
- Answer one question, and put the answer first.
- Name the sources of any price, limit or product fact, and the date you read them.

## Add it to the list

Add an entry to `posts` in `content/blog/index.json`, with the newest article first:

```json
{
  "slug": "your-article",
  "title": "Your Retry Loop Is Not a Fallback Strategy",
  "excerpt": "One or two sentences for search results and link previews.",
  "author": "Your Name",
  "authorGitHub": "your-username",
  "date": "2027-01-15",
  "updated": null,
  "tags": ["resilience", "fallback-strategy"],
  "category": "AI Architecture",
  "readingTime": 7,
  "featured": false,
  "draft": false,
  "topic": "run",
  "question": "What should my agent do when the model provider goes down?",
  "shortAnswer": "Two or three sentences that answer the question on their own.",
  "next": { "href": "/blog/the-boring-interface", "why": "Why this is the next thing to read." }
}
```

`topic` is one of the ids under `topics` at the top of the same file. The site shows `question` and `shortAnswer` above the article, and `next` below it.

## Check it and send it

Run the check from the top of the repository, then open a pull request that links your issue:

```bash
node scripts/validate-content.mjs content/blog/index.json content/blog/posts/*.md
```

The same check runs on the pull request.

## How it goes live

Ajeet reads and merges it, then moves the site to the new version in a second pull request. Your article appears at `/blog/your-article` when that one is merged, with your name on it.
