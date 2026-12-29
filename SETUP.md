# Martin Wassim — custom GitHub profile

Upload the contents of this folder to a **public** repository named exactly `martinwassimx`.

## Setup
1. Create `martinwassimx` as a public GitHub repository.
2. Upload all files and folders here to its root; do not upload the enclosing folder.
3. Use `main` as the default branch.
4. Open Settings → Actions → General → Workflow permissions and enable read/write permissions.
5. Run Actions → Update profile cards → Run workflow once.
6. The scheduled workflow refreshes the cards every six hours.

## Customize
Edit `profile/config.json` to change your name, headline, location, about text, stack, projects, social links, and colors.
Set each project's `url` to its exact repository or live-demo URL. Empty URLs are not guessed.
Update the project links in README.md when you have confirmed the exact repositories.

## Local generation
Requires Node.js 20+:
```bash
node profile/render.mjs
```
No npm dependencies are required.

## Accuracy notes
- Stats and language percentages are calculated from public repositories.
- Recent activity and streak are based on the GitHub public-events API, not private contribution data or a complete contribution calendar.
- The heatmap shows recent public-event timing in UTC.
- Contribution snake is published to the `output` branch by a separate workflow job.
- GitHub API limits may delay or prevent card updates; rerun the workflow later if needed.
