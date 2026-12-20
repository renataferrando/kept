# Working rules for this repo

## Branches
- The base working branch is `dev`. Never work on `main`.
- Before starting any task, update `dev` (`git checkout dev && git pull`).
- Always create a new branch from `dev` with a descriptive name,
  for example `feat/villas-gallery` or `fix/mobile-menu`.
- Never push directly to `dev` or `main`.

## Pull requests
- Always open PRs against `dev`, never `main`.
- In the PR description, explain what changed and how to test it.
- Don't merge your own PRs: Renata reviews and approves them.
- Only Renata moves changes from `dev` to `main`.

## Before opening the PR
- Run `npm run build` and make sure it doesn't fail.
- Run the tests (`npx playwright test`) if you changed anything that affects the UI.
