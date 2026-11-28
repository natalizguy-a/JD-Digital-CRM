# GitHub contents API

GET /repos/{owner}/{repo}/contents/{path} → {sha, content (base64)}. PUT same path with {message, content (base64), sha (when updating), branch}. Fine-grained token needs Contents: write.

Source: https://docs.github.com/en/rest/repos/contents (read 2026-11-27).
