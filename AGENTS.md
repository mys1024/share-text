# AGENTS.md

## Project Structure

- This is a pnpm workspace. Application packages live in `packages/*`.
- `packages/api` is the Hono API service. Its application entry point is `packages/api/src/index.ts`; routes must preserve the public `/api/*` paths defined in `vercel.json`.
- `packages/web` is the Vite + React client. Its source is in `packages/web/src`, static assets are in `packages/web/public`, and Vite output is `packages/web/dist`.
- Vercel deploys `api` and `web` as separate services. Keep service roots and rewrites in `vercel.json` aligned with package locations.

## Code Quality

- After modifying code files, run `pnpm check:lint:fix [PATH]...` to try to automatically fix lint issues in the modified files. If any issues cannot be fixed automatically, fix them manually.
- After modifying code files, run `pnpm check:fmt:fix [PATH]...` to format the modified files.
- After modifying code files, run `pnpm check:type` to check types.
- Run `pnpm check` before handoff when practical. It runs type checking, linting, formatting checks, and the production build for `@share-text/web`.
- Do not start a development server unless it is needed for the task. Use `pnpm dev:vercel` to run both Vercel services locally.

## UI

- The web client uses **Tailwind CSS** v4.
- The web client uses **Base UI**. Always see https://base-ui.com/llms.txt for docs before applying UI changes.
- Use Base UI components appropriately when building UI, and avoid writing native elements directly when a suitable Base UI component exists.
- The project does not keep a complete local copy of all Base UI components; use the Base UI documentation to find the available component list, then extract only the components needed into `packages/web/src/components/ui`.
- Extract Base UI components into `packages/web/src/components/ui` before using them elsewhere in the web client.
- When extracting Base UI components into `packages/web/src/components/ui`, name them `BaseUi<Name>`, for example `Button` should be named `BaseUiButton`.
- When extracting Base UI components into `packages/web/src/components/ui`, use the Tailwind example styles from the official Base UI documentation exactly as shown, without custom style changes.
- When extracting Base UI components into `packages/web/src/components/ui`, define appropriate props for the extracted component.
