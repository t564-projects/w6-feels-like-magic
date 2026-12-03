# Prompt log

Each entry: the prompt as I sent it, a short description of what was built, and the commit that holds it. Newest at the bottom. "No commit" means the turn was a question or setup with nothing to commit on its own.

Each entry also lists the model and token usage for that prompt, read from the Claude Code session transcript. "New input" is what the model read fresh (including text written to the cache); "cached input" is earlier conversation re-read from the cache on every model call, so it is large and grows as the conversation does. Output tokens are what the model wrote, including tool calls.

## 1. Create the GitHub repo

> lets create a git repo for this folder on my git account under t564-projects. It should follow a similar way from the other repos there in terms of structure (specifically about logging the prompts I am using for the design/implementation)

Model: Sonnet 5.5 (`claude-sonnet-5-5`). Tokens: about 4,500 output, 71,900 new input, 623,700 cached input, over 17 model calls (read before the final commit, so slightly under the full turn).

The folder was empty. Looked at the sibling repos (`w2` to `w5`) and copied their conventions: `t564-projects` on GitHub, `main`, and a `PROMPT-LOG.md` with the prompt, a description, the model and token usage, and the commit. Ran `git init`, created the private repo `t564-projects/w6-feels-like-magic` with `origin` set (private because no visibility was given), and committed this log and a short README.
