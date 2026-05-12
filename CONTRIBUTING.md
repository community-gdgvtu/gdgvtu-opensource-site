# Contributing to Campus Summer of Code 2026

Thank you for your interest in contributing to CSoC 2026! This document covers how to contribute as a **student participant** (submitting PRs to open-source projects) and as a **platform developer** (improving the CSoC 2026 platform itself).

---

## Table of Contents

1. [As a Student Participant](#as-a-student-participant)
2. [As a Platform Developer](#as-a-platform-developer)
3. [Reporting Bugs](#reporting-bugs)
4. [Feature Requests](#feature-requests)
5. [Code Style](#code-style)
6. [Pull Request Process](#pull-request-process)
7. [Code of Conduct](#code-of-conduct)

---

## As a Student Participant

### 1. Complete Your Profile

Before applying to any project, make sure your CSoC profile is complete:
- Add your **GitHub username** (required for PR verification)
- Add your **university** and **year of study**
- List your **skills** relevant to the projects you're targeting

### 2. Apply to a Project

- Browse the [Projects page](https://csoc2026.replit.app/projects)
- Click a project that interests you
- Submit an application with a clear motivation and description of your relevant experience
- You may apply to multiple projects

### 3. Contribute Pull Requests

Once accepted:
- Fork the project's GitHub repository
- Create a feature branch (`git checkout -b feat/your-feature`)
- Make your changes following the project's contribution guidelines
- Open a Pull Request to the **main branch** of the project repository
- Ensure your PR is reviewed and merged (or at minimum opened and substantive)

### 4. Submit Your Contribution

- Go to your Dashboard → Contribute tab
- Paste the full GitHub PR URL
- The platform will verify the PR automatically
- Your mentor will review it and award points

### Best Practices for PRs

- **One PR per contribution** — don't bundle unrelated changes
- **Write clear commit messages** — follow conventional commits if the project uses them
- **Respond to review comments** promptly
- **Add tests** for new features (if the project has a test suite)
- **Update documentation** if your change affects the public API or user-facing behavior

---

## As a Platform Developer

CSoC 2026 is built with:
- **Frontend**: React 19 + Vite 7 + Tailwind CSS v4 + shadcn/ui (TypeScript)
- **Backend**: Express 5, contract-first OpenAPI (TypeScript)
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: Firebase Authentication (Google Sign-In)
- **Package manager**: pnpm workspaces

### Getting Started

```bash
# Clone the repository
git clone <repo-url>
cd <repo-dir>

# Install dependencies
pnpm install

# Set up environment variables (see replit.md for required vars)
# Copy .env.example to .env and fill in values

# Start the API server
pnpm --filter @workspace/api-server run dev

# Start the frontend
pnpm --filter @workspace/campus-gsoc run dev
```

### Project Structure

```
artifacts/
  api-server/       # Express 5 API server
  campus-gsoc/      # React + Vite frontend
lib/
  api-spec/         # OpenAPI specification (source of truth)
  api-zod/          # Generated Zod schemas (do not edit manually)
  api-client-react/ # Generated React Query hooks (do not edit manually)
  db/               # Drizzle ORM schema and client
```

### Making API Changes

1. Edit `lib/api-spec/openapi.yaml` (source of truth)
2. Run `pnpm --filter @workspace/api-spec run codegen` to regenerate types
3. Implement the route in `artifacts/api-server/src/routes/`
4. Register the route in `artifacts/api-server/src/routes/index.ts`
5. Use the generated hooks in the frontend

### Database Changes

1. Edit `lib/db/src/schema/`
2. Run `pnpm --filter @workspace/db run push` to apply changes (dev only)
3. Update seed data if needed

---

## Reporting Bugs

Please report bugs with the following information:

- **Platform**: Browser/OS version
- **Steps to reproduce**: Numbered steps
- **Expected behavior**: What you expected to happen
- **Actual behavior**: What actually happened
- **Screenshots**: If applicable

Report bugs through your GDG On Campus chapter's communication channels.

---

## Feature Requests

We welcome feature requests! Please describe:

- **The problem** you're trying to solve
- **Your proposed solution**
- **Alternatives** you've considered

---

## Code Style

- **TypeScript**: Strict mode. No `any` unless absolutely necessary (prefer `unknown`).
- **React**: Functional components only. Use hooks.
- **Imports**: Use path aliases (`@/` for frontend, `@workspace/` for packages).
- **Formatting**: Prettier with default settings.
- **Logging**: Use `req.log` in route handlers, `logger` elsewhere. Never `console.log` in server code.
- **Error handling**: Return proper HTTP status codes with `{ error: "..." }` bodies.

---

## Pull Request Process

1. **Branch naming**: `feat/description`, `fix/description`, `chore/description`
2. **Typecheck**: Run `pnpm run typecheck` before submitting — it must pass
3. **Description**: Explain what changed and why
4. **Screenshots**: Add screenshots for UI changes
5. **Review**: All PRs require review from at least one maintainer

---

## Code of Conduct

All contributors are expected to follow our [Code of Conduct](./CODE_OF_CONDUCT.md).
Violations will be addressed according to the enforcement guidelines described therein.

---

Thank you for contributing to CSoC 2026 and helping the open-source community grow! 🚀
