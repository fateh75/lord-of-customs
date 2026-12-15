#!/bin/zsh
cd -- "$(dirname "$0")" || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
if ! command -v node >/dev/null; then
  echo 'Please install Node.js 24 or later.'
  exit 1
fi
echo 'Keep this window open while using your store. Press Control-C to stop.'
node start.mjs
