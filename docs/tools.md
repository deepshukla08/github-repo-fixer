# Tools

All tools are plain async functions — not LangChain `Tool` objects.
Agents call them directly as part of their node logic.

---

## gitTools.js

| Function                                    | Description                                                      |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `cloneRepo(repoUrl, branch, workspacePath)` | Shallow-clone a public GitHub repo (`--depth 1 --single-branch`) |
| `getGitDiff(repoPath)`                      | Return unified diff of all uncommitted changes                   |
| `getChangedFiles(repoPath)`                 | Return list of modified file paths                               |

**Constraints:** HTTPS URLs only. No push, no commit, no PR in v1.

---

## repoScannerTool.js

| Function             | Description                                                               |
| -------------------- | ------------------------------------------------------------------------- |
| `scanRepo(repoPath)` | Detect project type, package manager, parse package.json, build file tree |

Returns:

```json
{
  "isNodeProject": true,
  "packageManager": "npm",
  "indicators": { "package.json": true, "yarn.lock": false, ... },
  "packageJson": { "name": "", "scripts": {}, "dependencies": [], "devDependencies": [] },
  "fileTree": [{ "name": "", "type": "dir|file", "children": [] }]
}
```

MVP supports Node.js projects only. Python / Go / Java detected but not actioned.

---

## commandTools.js

| Function                                        | Description                                         |
| ----------------------------------------------- | --------------------------------------------------- |
| `installDependencies(repoPath, packageManager)` | Run `npm install` / `yarn install` / `pnpm install` |
| `runVerification(repoPath, command)`            | Run an allowlisted build or test command            |

### Allowed install commands

- `npm install`
- `yarn install`
- `pnpm install`

### Allowed verification commands

- `npm run build` / `yarn build` / `pnpm build`
- `npm test` / `npm run test` / `yarn test` / `pnpm test`
- `npm run lint`

**Safety:** LLM output is NEVER executed directly. The backend selects from this hardcoded list only.
Timeout: 2 minutes. Output truncated at 10,000 chars.

---

## fileTools.js

| Function                                             | Description                                    |
| ---------------------------------------------------- | ---------------------------------------------- |
| `listFiles(repoPath)`                                | Recursively list allowed files                 |
| `readFile(repoPath, relativePath)`                   | Read a file safely                             |
| `updateFile(repoPath, relativePath, content)`        | Overwrite entire file (backup created first)   |
| `editFile(repoPath, relativePath, oldText, newText)` | Replace exact substring (backup created first) |
| `createFile(repoPath, relativePath, content)`        | Create a new file (parent dirs auto-created)   |

### Allowed extensions

`.js` `.jsx` `.ts` `.tsx` `.json` `.css` `.html` `.md`

### Blocked paths

- Traversal: `../` or absolute paths
- Sensitive files: `.env` `.pem` `.key` `id_rsa` `credentials` etc.
- Restricted dirs: `node_modules` `.git` `dist` `build` `.next` `coverage`

Backups are saved as `filename.ext.bak` before any overwrite or edit.

---

## searchFilesTool.js

| Function                       | Description                                            |
| ------------------------------ | ------------------------------------------------------ |
| `searchFiles(repoPath, query)` | Case-insensitive substring search across allowed files |

Returns up to 20 results:

```json
[{ "file": "relative/path.js", "line": 42, "snippet": "matching line content" }]
```

Skips files larger than 200 KB. Ignores the same blocked directories as fileTools.
