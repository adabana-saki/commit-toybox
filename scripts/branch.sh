#!/usr/bin/env bash
# Keeps the pictures and the state of the games on a branch of their own.
set -euo pipefail
out="${TOYBOX_OUT:-$RUNNER_TEMP/toybox}"
url="$GITHUB_SERVER_URL/$GITHUB_REPOSITORY.git"
auth="$(printf 'x-access-token:%s' "$TOKEN" | base64 -w0)"
echo "::add-mask::$auth"
hub() { git -c http.extraheader="AUTHORIZATION: basic $auth" "$@"; }
if [ "$1" = fetch ]; then
  rm -rf "$out"; mkdir -p "$out"
  if [ -n "$(hub ls-remote --heads "$url" "$BRANCH")" ]; then
    hub clone -q --depth 1 --branch "$BRANCH" "$url" "$out"
    # Refuse to overwrite a branch that is not ours.
    if [ ! -f "$out/state.json" ]; then echo "::error::The branch \"$BRANCH\" exists and was not made by commit-toybox. Choose another name with the branch input."; exit 1; fi
    rm -rf "$out/.git"
  fi
  exit 0
fi
case "$BRANCH" in main|master|gh-pages|"${DEFAULT_BRANCH:-main}") echo "::error::commit-toybox replaces the whole branch, so it will not use \"$BRANCH\"."; exit 1 ;; esac
[ -f "$out/state.json" ] || { echo "Nothing to save."; exit 0; }
cd "$out"
git init -q -b "$BRANCH"
git add .
git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit -q -m 'Update the toybox'
hub push -q --force "$url" "$BRANCH"
echo "The toybox is on the \"$BRANCH\" branch."
