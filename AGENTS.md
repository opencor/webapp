# Rules

- Never assume anything: if not sure, check (e.g., in the code, CI workflows, or Git history) before stating or relying on it.
- Never make one huge change: start with a list of steps, each small enough for someone to review and commit, then do one step at a time, stopping after each one so that they can do so.
- Never commit, push, or publish anything. Instead, at the end of each step, provide a short commit message in a code block, based on what is actually uncommitted (check `git status` and `git diff`). It is one sentence, prefixed with the area where there is one (e.g., `Interactive view: ...`, `Web app: ...`, `OpenCOR: ...`, `Input widget: ...`, `CI/CD: ...`, `Changelog: ...`). If what is uncommitted covers several steps, say which files go with which message.
- Never edit generated files (`dist`, `out`, `node_modules`, `src/renderer/dist`, `src/renderer/components.d.ts`, `src/renderer/public/celldl`, and `src/renderer/public/libopencor`), nor either `bun.lock` by hand (use `bun install` or `bun dependencies:update`).
- Only change the version (`X.YYYYMMDD.Z`, in both `package.json` and `src/renderer/package.json`) with `bun version:new`, never by hand, and only when asked to.

# Overview

There are two versions of OpenCOR, which share the same renderer (`src/renderer`), a Vue 3 application:

- **OpenCOR**, the desktop application, which uses Electron (`src/main` and `src/preload`) and the C++ version of libOpenCOR, through a native module (`src/renderer/src/libopencor/src`); and
- **OpenCOR's Web app**, which uses the WASM version of libOpenCOR. It is also published to npm as a Vue component (`@opencor/opencor`), which can be embedded in another application.

So, a change to the renderer must work in OpenCOR, in its Web app, and when embedded:

- `src/renderer/src/libopencor/loc*Api.ts` hide the differences between the C++ and WASM versions of libOpenCOR (see `cppVersion()`), so a change to one version normally needs the same change to the other.
- What is only available in OpenCOR goes through `electronApi`, which is `undefined` in its Web app.
- When embedded, there may be several instances of OpenCOR on a page, and Tailwind CSS's Preflight styles are stripped, so an element (e.g., a plain `<button>`) must not rely on them to look right.

Some files must be kept in sync with one another, in which case a comment says so (search for `in sync`). In particular:

- `src/preload/index.ts`, `src/renderer/src/common/electronApi.ts`, and `src/renderer/src/libopencor/src/main.cpp`;
- `electron.vite.config.ts`, `src/renderer/vite.config.ts`, and `src/renderer/vite.lib.config.ts`; and
- the root and `src/renderer` versions of `.stylelintignore` and `stylelint.config.mjs`.

Many dependencies are listed in both `package.json` and `src/renderer/package.json`: keep their versions the same. The version of libOpenCOR is `libopencorVersion` in `src/renderer/package.json`, and it goes with `@opencor/libopencor-types` in both files.

# Building and running

See `BUILD.md` for the prerequisites and all the commands. To install the dependencies, and then to build OpenCOR, its Web app, and its component:

```sh
bun install && bun run build && bun build:web
cd src/renderer && bun install && bun build:lib
```

- Use `bun run build`, not `bun build`, since the latter would run Bun's own bundler.
- `bun build:web` and `bun build:lib` both write to `src/renderer/dist`.
- The native module is only built if `dist/libOpenCOR/Release/libOpenCOR.node` does not exist, so delete `dist/libOpenCOR` after changing its C++ code or upgrading libOpenCOR.
- To try a change, run `bun dev` (OpenCOR and its Web app) or `bun dev:web` (its Web app only). One may already be running, so check first. Never stop a server that you did not start, never run `bun clean` while one is running (it removes `node_modules`), and stop yours once done with it.
- To try OpenCOR as a component, use one of the `src/renderer/src/AppWith*.vue` files by changing which one `src/renderer/src/main.ts` imports, and then undo that change. They all import Preflight, so also try a change to the styles without it.
- `tests/models` and `tests/data` have files with which to try a change.

# Screenshots

Whenever a change affects how something looks, take screenshots of it before and after the change, without waiting to be asked. Likewise, whenever asked for screenshots:

- Take them by driving the installed Google Chrome (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`) headless, against OpenCOR's Web app served locally. Do not add a dependency to our `package.json` files for this.
- Save them in `screenshots/<name>/` (e.g., `screenshots/finding1/before.png` and `screenshots/finding1/after.png`), together with whatever was used to take them. `screenshots/` is only there to check things: it is ignored by Git (see `.gitignore`), so it is never committed, and `bun clean` removes it, so never keep anything in it that must last.
- Give them as links using plain absolute paths (e.g., `/Users/.../screenshots/finding1/before.png`), and never open them.

# Before calling something done

1. Review the changes: the code must be rock solid, the comments must be accurate, and there must be no regressions. When asked to check a branch, review everything that has been done in it (`git diff main...HEAD`), as well as what is uncommitted.
2. Format and lint the code:

   ```sh
   bun format && bun lint
   ```

3. Run the same checks as CI (see `.github/workflows/ci.yml`), without any error or warning:

   ```sh
   bun format:check && bun conventions:check && bun lint:check && bun typecheck && bun run build && bun build:web && (cd src/renderer && bun build:lib)
   ```

   CI also runs `bun changelog:check`, which fails until the changelog has an entry for the current version (see [Changelog](#changelog)).

4. There are no automated tests, so check what is affected in Chrome, using OpenCOR's Web app: in both the light and dark themes, at computer and phone widths, and with no error in the console.
5. If something could not be checked (e.g., in OpenCOR itself, on Windows, or in Safari), say so.

# Code reviews

These rules apply to any code review, including `/code-review`. Only report a finding if it meets both of these criteria:

1. It has a good chance of happening to real users, i.e. through normal use of OpenCOR, its Web app, or its component. Being able to reproduce it is not enough, so leave out anything that needs contrived or unusual input, or our component to be misused.
2. It is critical (i.e. a crash, a hang, data loss or corruption, a security issue, or wrong results without any error) and/or a regression (i.e. something that works in `main`, but not anymore). To call something a regression, check how `main` behaves.

Number the findings, so that they can be referred to (e.g., "address finding 1"). For each of them, say how likely it is and whether it is critical and/or a regression. If nothing meets both criteria, say so rather than report lesser findings.

# API changes

When adding to or changing the API of our component (i.e. its props, events, and methods) or our actions (i.e. `opencor://` links):

- Update the public types in `src/renderer/index.ts`.
- Document the change in `src/renderer/README.md`.
- Update the relevant `src/renderer/src/AppWith*.vue` file if it helps to try the change.

# Changelog

`src/renderer/changelog.json` is shown to our users, from the newest version to the oldest one. When asked to update it:

- Base it on what has actually been done in the branch (`git log main..HEAD` and `git diff main...HEAD`), not only on the commit messages.
- Add the changes to the entry for the current version (see `package.json`), which must come first. If there is no such entry, create it. If that version has already been released (i.e. there is a `vX.YYYYMMDD.Z` tag for it), say so rather than change its entry or the version.
- Each change has a `type` (`added`, `removed`, `improved`, or `fixed`, in that order) and a `description`, which can only use `` `code` ``, `**bold**`, and `*italic*`, without nesting them.
- Describe what changes for our users, in one sentence and in their terms, not how it was done. Leave out what they cannot notice (e.g., refactoring) and what was both introduced and fixed in the branch.
- Mention an upgrade of libOpenCOR (e.g., `Upgraded libOpenCOR to version X.YYYYMMDD.Z.`).
- If all of this leaves nothing to mention, then, since an entry cannot be empty, give it a generic change that matches what was done: `improved` with `Some internal improvements, with no visible changes.` and/or `fixed` with `Some internal fixes, with no visible changes.`. Remove any generic change if the entry later gets one that our users can notice.
- Run `bun changelog:check`.

# Code conventions

`bun conventions:check` checks some of these conventions (see `src/renderer/scripts/conventions.check.ts`): trailing spaces and final newlines, the comma after "e.g." and none after "i.e.", the labelling and alignment of notes, the empty line between a comment and the code to which it applies, comments that go over 120 columns, and the rules for constants and variables (but it relies on the name of an array or object, i.e. it does not report one that is never changed and yet is not in UPPER_SNAKE_CASE). The others (e.g., British English, the Oxford comma, arrow functions, and filling comments to as close to 120 columns as possible) need checking by hand.

If you come across some existing code that does not follow these conventions, then say so, but do not fix it unless it is part of what you are changing or you are asked to.

## General

- Use British English spelling in identifiers and text. Names imposed by, or made to match, external tools and libraries (e.g., `backgroundColor` in the DOM) keep their American spelling. So do `color` and the names built on it, which are made to match CSS, but write "colour" in text.
- Write "e.g.," with a comma, but "i.e." without one.
- Use the Oxford comma (e.g., "Windows, Linux, and macOS").
- Text-based files have no trailing spaces and end with a newline.
- Biome formats the code with a line width of 120 (see `biome.json`), Stylelint lints the CSS (see `stylelint.config.mjs`), and ClangFormat formats the C++ code (see `.clang-format`).
- Always use curly brackets with control statements (e.g., `if` and `for`), with the body on its own line.
- Use `++i` and `--i` rather than `i++` and `i--`, unless the previous value is needed.
- In TypeScript, prefer arrow functions (i.e. `const f = (): void => {...}`) to `function`.
- In C++, prefix parameters with `p` (e.g., `pInfo`).

## Constants and variables

- A constant is a variable initialised only from literals, enum values, other constants, and pure operations on them, including an array or object that is created from them and never changed. Its name is in UPPER_SNAKE_CASE.
- A group is a run of consecutive declarations in the same block, separated only by empty lines or comments attached to a declaration. Any other code ends a group.
- Within a group, declare constants first, then leave an empty line, then declare the other variables. Never move a declaration out of its group, and leave a constant where it is if it depends on a variable of its group.
- Leave an empty line between declarations and the code that follows them, and between a declaration and a comment that follows it, unless that comment is a note about that declaration (e.g., `// Note: ...`), a directive for a tool, or some code that has been commented out.
- In a Vue component, models, props, and emits (i.e. `defineModel()`, `defineProps()`, and `defineEmits()`) are defined first, before any constant, and are not part of a group.

## Comments

- Fill comments to as close to 120 columns as possible, without going over.
- Leave an empty line between a comment and the code to which it applies. This does not apply to a comment at the end of a line of code. Nor does it apply to a directive for a tool (e.g., `biome-ignore` or `@ts-expect-error`) or to some code that has been commented out, which must start with `TODO: enable ` or, in a template, with an element (see `COMMENTED_OUT_CODE` in `src/renderer/scripts/conventions.check.ts`).
- Use `Note:` for a single note, and `Note #1:`, `Note #2:`, etc. when there is more than one. Align continuation lines under the text that follows the label.
- Do not reflow preformatted comments, such as tables or equation layouts.
