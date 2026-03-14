# TreatySoftware React BFF Template

**Package ID:** `TreatySoftware.Templates.React`
**Short name:** `ts-react`

## Overview

A production-ready ASP.NET Core 8 BFF (Backend for Frontend) template with React 18, Vite, TypeScript, and Fluent UI v9. The ASP.NET Core host proxies the Vite dev server in development and serves the compiled SPA from `wwwroot` in production. Supports multi-language (i18n) with English, Portuguese, Spanish, and Arabic (RTL) out of the box.

## Installation

```bash
dotnet new install TreatySoftware.Templates.React
```

## Usage

```bash
dotnet new ts-react -n MyProject
dotnet new ts-react -n MyProject --includeAuth true --includeExamplePage true
```

## Template Parameters

| Parameter | Type | Default | Description |
|---|---|---|---|
| `--includeAuth` | bool | `false` | Adds cookie authentication middleware, login/logout endpoints, and the `LoginPage` component with forgot-password flow |
| `--includeExamplePage` | bool | `false` | Adds the Components showcase page and all TS utility components (`TsDataGrid`, `TsModal`, `TsNotify`, etc.) |

## Project Structure

```
TreatySoftware.Templates.React/
  Program.cs                    — ASP.NET Core host: auth middleware, API endpoints, SpaProxy
  ClientApp/
    src/
      api/
        apiClient.ts            — Typed CRUD client for /api/example endpoints
        authApiClient.ts        — Login/logout/forgot-password/2FA client (--includeAuth)
      components/
        Auth/
          LoginPage.tsx         — Login + forgot-password + reset-password UI (--includeAuth)
        Common/
          TsModal.tsx           — Reusable Fluent UI dialog wrapper
          TsNotify.tsx          — Toast notification helper
          TsDataGrid.tsx        — Generic filterable/sortable/paginated DataGrid (--includeExamplePage)
          TsConfirmDialog.tsx   — Confirm dialog wrapper (--includeExamplePage)
          TsDatePicker.tsx      — Localized date picker (--includeExamplePage)
          TsFileUpload.tsx      — Drag-and-drop file upload zone (--includeExamplePage)
          TsSearchInput.tsx     — Debounced search input (--includeExamplePage)
          TsPageHeader.tsx      — Page header with breadcrumbs and action slot (--includeExamplePage)
        Components/
          ComponentsPage.tsx    — Fluent UI component showcase (--includeExamplePage)
        Home/
          HomePage.tsx          — Landing page
        Layout/
          AppNavbar.tsx         — Top navigation bar (language switcher, theme toggle, user menu)
          TsThemeProvider.tsx   — Light / Dark / High-Contrast theme wrapper
      i18n/
        locales/
          en.json               — English strings
          pt.json               — Portuguese strings
          es.json               — Spanish strings
          ar.json               — Arabic strings (RTL)
      App.tsx                   — Root component, routing state, auth state
    package.json                — npm dependencies and scripts
    vite.config.ts              — Vite configuration with ASP.NET Core proxy
```

## Dependencies

### ASP.NET Core (NuGet)

| Package | Purpose |
|---|---|
| `Microsoft.AspNetCore.SpaProxy` | Proxies to Vite dev server in development |

### React / TypeScript (npm)

| Package | Purpose |
|---|---|
| `react` + `react-dom` | UI library |
| `@fluentui/react-components` | Fluent UI v9 component library (Griffel CSS-in-JS) |
| `@fluentui/react-icons` | Fluent UI icon set |
| `react-i18next` + `i18next` | Internationalization |
| `vite` | Dev server and build tool |

## Auth Flow (--includeAuth)

Cookie-based authentication (same-origin SPA):
- `POST /api/auth/login` — validates credentials, issues an `HttpOnly` auth cookie
- `GET /api/auth/me` — returns the current user (used on app load to restore session)
- `POST /api/auth/logout` — clears the auth cookie
- `POST /api/auth/forgot-password` — issues a reset token (demo: returned in response)
- `POST /api/auth/reset-password` — validates token, updates password

Login is **optional** — users can browse the app without signing in. The `LoginPage` is shown on demand when the user clicks "Sign In" in the navbar.

Default demo credentials: `JohnDoe` / `Pass123!`

## i18n

Language is persisted to `localStorage` and applied on load. Arabic (`ar`) enables Fluent UI's built-in RTL layout automatically via `<FluentProvider dir="rtl">`.

To add a new language:
1. Add a new file to `ClientApp/src/i18n/locales/` (e.g., `fr.json`).
2. Register the language in `i18n/index.ts`.
3. Add a flag/option to the language selector in `AppNavbar.tsx`.

## Integration with Other Templates

| Template | How to combine |
|---|---|
| `ts-webapi` | Use `ts-webapi` for API endpoints; `ts-react` acts as the BFF that proxies API calls |

## Getting Started

1. Scaffold: `dotnet new ts-react -n MyProject`
2. Install Node dependencies: `cd ClientApp && npm install`
3. Run: `dotnet run` from the project root (starts both ASP.NET Core and Vite dev server)
4. Open: `https://localhost:{port}`

## Notes

- In development, Vite runs on port `5173` and ASP.NET Core proxies to it via `SpaProxy`. In production, `npm run build` outputs to `ClientApp/dist` which is served from `wwwroot`.
- Theme (light/dark/high-contrast) is persisted to `localStorage` under the key `ts-theme`.
- The `TsThemeProvider` wraps the app in `FluentProvider` and re-renders on theme change.
