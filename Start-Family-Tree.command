#!/bin/zsh
set -eu
project="${0:A:h}"
access_error() {
  echo "Cannot read $project. Check Terminal's Documents Folder access in System Settings → Privacy & Security → Files & Folders." >&2
  echo "After allowing access, quit Terminal and double-click this launcher again." >&2
  open 'x-apple.systempreferences:com.apple.preference.security?Privacy_FilesAndFolders' || true
  exit 1
}
cd "$project" || access_error
ls -A . >/dev/null || access_error
export PATH="$HOME/.asdf/shims:/opt/homebrew/bin:$PATH"
if ! changes=$(git status --porcelain --untracked-files=no); then
  echo "Git could not read the checkout. See the error above. No branch was switched." >&2
  exit 1
fi
if [[ -z "$changes" ]]; then
  git fetch origin main
  git switch main
  git merge --ff-only FETCH_HEAD
  yarn install --frozen-lockfile
fi
if [[ -n "$changes" ]]; then
  echo "Starting the current checkout with local changes. Skipping Git updates."
  [[ -x node_modules/.bin/next ]] || yarn install --frozen-lockfile
fi
port=3000
while lsof -nP -iTCP:$port -sTCP:LISTEN >/dev/null; do
  (( ++port ))
done
url="http://127.0.0.1:$port"
echo "Starting Family Tree at $url"
(
  for attempt in {1..60}; do
    if curl -fsS --max-time 5 "$url" >/dev/null 2>&1; then
      open "$url"
      exit 0
    fi
    sleep 1
  done
) &
exec yarn dev --hostname 127.0.0.1 --port "$port"
