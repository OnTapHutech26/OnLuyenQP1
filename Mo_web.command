#!/bin/zsh
cd "${0:A:h}"
task_node=$(command -v node)
if [[ -z "$task_node" && -x "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" ]]; then
  task_node="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
fi
if [[ -z "$task_node" ]]; then
  print "Bản xem trên máy cần Node.js. Bản GitHub Pages không cần cài trên máy."
  read "?Nhấn Enter để đóng."
  exit 1
fi
"$task_node" scripts/serve.cjs
