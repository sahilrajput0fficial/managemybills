# Contributing to The GST Biller

First off, thank you for considering contributing to **the-gst-biller**! It's people like you that make this tool great for small businesses.

## 🌈 Our Standards

- **Clean Code**: We follow modern JavaScript (ES6+) and React patterns. Keep your functions small and focused.
- **Accessibility**: All new UI components must be accessible (WCAG 2.1 compliant). Use Radix UI or React Aria where possible.
- **Documentation**: If you add a feature or change an API, update the corresponding `.md` file.
- **Type Safety**: While the main dashboard is in JSX, new modules (especially in the `web/` folder) should use TypeScript.

## 🌿 Branching Strategy

- **`main`**: The stable production branch. Never commit directly to `main`.
- **Feature Branches**: Use `feature/your-feature-name`.
- **Bug Fixes**: Use `fix/your-bug-name`.

## 🛠️ Development Workflow

1.  **Fork & Clone**: Fork the repo and clone it locally.
2.  **Install Deps**: Run `npm install` in both `frontend/`, `backend/`, and `web/`.
3.  **Create Branch**: `git checkout -b feature/my-cool-feature`.
4.  **Lint & Format**: We use ESLint. Ensure your code passes linting before committing:
    ```bash
    npm run lint
    ```
5.  **Commit**: Use descriptive commit messages (e.g., `feat: add inventory stock history view`).
6.  **Pull Request**: Open a PR against the `main` branch. Provide a clear description of your changes and any testing performed.

## 📝 Coding Guidelines

### Frontend
- Use Functional Components and Hooks.
- Manage shared state through Redux Toolkit slices.
- Use Tailwind utility classes for styling. Avoid inline styles.
- Name your components in PascalCase (e.g., `InvoiceForm.jsx`).

### Backend
- Use ES Modules (`import/export`).
- Every new API route must be registered in `backend/src/routes/index.js`.
- Always wrap database operations in `try/catch` and use the global `errorHandler`.
- Secure your routes using `authMiddleware` and `companyAuthMiddleware`.

### Database
- Never use raw user input in SQL strings. Use parameterized queries with `pool.query('...', [param])`.
- If you change the schema, document the change in `DATABASE.md`.

## 🐞 Reporting Issues

- Use the GitHub Issues tracker to report bugs.
- Provide a clear title and description, including steps to reproduce the bug.
- Mention your OS and browser version if it's a UI issue.

---

Happy coding! 🚀
