#!/usr/bin/env bash
# Create a new GitHub repository for this app and push it. Needs Git and the GitHub CLI (gh auth login once).
# Usage: ./push.sh [repo-name] [private|public]
set -euo pipefail
cd "$(dirname "$0")"
NAME="${1:-enquira-uk}"; VIS="${2:-private}"
command -v gh >/dev/null || { echo "Install the GitHub CLI first: https://cli.github.com"; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "Sign in first: gh auth login"; exit 1; }
[ -d .git ] || git init -q -b main
git add -A
git commit -q -m "Enquira UK MVP demo" || echo "Nothing new to commit"
if git remote get-url origin >/dev/null 2>&1; then git push -u origin main; else gh repo create "$NAME" --"$VIS" --source=. --remote=origin --push; fi
echo "Repository: $(gh repo view --json url -q .url)"
echo "Next: import it in Vercel (vercel.com/new) or connect it to your existing Vercel project."
