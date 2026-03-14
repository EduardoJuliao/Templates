# TreatySoftware Website Scripts Template

**Package ID:** `TreatySoftware.Templates.WebSiteScripts`
**Short name:** `ts-websitescripts`

## Overview

A TypeScript project template for browser scripts on legacy or server-rendered websites. Compiles to ES5 IIFE bundles grouped under a `window.TreatySoftware.*` namespace for safe script inclusion without a module bundler. Includes Jest testing with `jsdom`, dual TypeScript configs (testing vs. production), and Visual Studio `.esproj` integration.

## Installation

```bash
dotnet new install TreatySoftware.Templates.WebSiteScripts
```

## Usage

```bash
dotnet new ts-websitescripts -n MyCompany.ProjectName --npmPackageName my-project-scripts
```

## Template Parameters

| Parameter | Default | Description |
|---|---|---|
| `--projectName` | `TreatySoftware.ProjectName` | Used in file/folder names and namespace |
| `--npmPackageName` | `treatysoftware-projectname-javascript` | npm package name (lowercase, hyphenated) |

## Project Structure

```
src/
  Example/
    calculator.ts         — Sample class with global namespace export
__tests__/
  calculator.test.ts      — Jest test suite for the example class
tsconfig.json             — TypeScript config for Jest (ES2015, CommonJS)
tsconfig.build.json       — TypeScript config for production output (ES5, no module)
build.js                  — Build orchestrator: compile → copy to dist/ or dev target
package.json              — npm scripts, Jest config, dependencies
eslint.config.js          — ESLint configuration
.esproj                   — Visual Studio project integration
```

## Dependencies

| Package | Purpose |
|---|---|
| `typescript` | TypeScript compiler |
| `ts-jest` | TypeScript transformer for Jest |
| `jest` / `@types/jest` | Test framework |
| `jest-environment-jsdom` | Browser-like DOM in tests |
| `jest-junit` | JUnit XML reporter for Azure Pipelines |
| `chokidar` | File watcher for `--watch` build mode |
| `fs-extra` | File copy utilities in `build.js` |
| `rimraf` | Cross-platform clean (`rm -rf dist/`) |
| `@types/jquery` | jQuery type definitions (legacy DOM support) |

## npm Scripts

| Script | Description |
|---|---|
| `npm test` | Run all tests once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run build` | Compile TypeScript → `dist/` |
| `npm run build:dev` | Compile and copy to dev target directory |
| `npm run watch` | Watch `src/` and rebuild on changes |
| `npm run clean` | Remove `dist/` |

## Dual TypeScript Configuration

Two `tsconfig` files serve different purposes:

| Config | Target | Module | Used by |
|---|---|---|---|
| `tsconfig.json` | ES2015 | CommonJS | Jest (requires CommonJS imports) |
| `tsconfig.build.json` | ES5 | none (IIFE) | Production browser bundles |

## Adding a Script Module

1. Create a class in `src/YourFeature/yourFeature.ts`:

```typescript
export class YourFeature {
    doSomething(input: string): string {
        return input.trim();
    }
}

// Attach to global namespace for browser use
declare global { interface Window { TreatySoftware: typeof TreatySoftware } }
const TreatySoftware = { YourFeature: { YourFeature } };
if (typeof window !== 'undefined') window.TreatySoftware = TreatySoftware;
```

2. Reference the compiled output in your HTML:

```html
<script src="/scripts/YourFeature/yourFeature.js"></script>
<script>
    const feature = new window.TreatySoftware.YourFeature.YourFeature();
    feature.doSomething('hello');
</script>
```

## Writing Tests

```typescript
// __tests__/yourFeature.test.ts
import { YourFeature } from '../src/YourFeature/yourFeature';

describe('YourFeature', () => {
    let feature: YourFeature;

    beforeEach(() => { feature = new YourFeature(); });

    it('trims whitespace', () => {
        expect(feature.doSomething('  hello  ')).toBe('hello');
    });
});
```

## Build Output

Running `npm run build` compiles all files under `src/` to `dist/` preserving the folder structure:

```
dist/
  Example/
    calculator.js    — ES5 IIFE, no external dependencies
    calculator.d.ts  — Type declarations
```

## Visual Studio Integration

The `.esproj` file integrates the project into Visual Studio solution explorer and runs the appropriate build command on build:

- **Local development:** runs `npm run build:dev`
- **Azure Pipelines** (`TF_BUILD=true`): skipped (pipeline handles the build step)

## CI/CD (Azure DevOps)

The Jest config includes `jest-junit` which writes `junit.xml` in the project root. Configure the Azure Pipelines task to publish this file:

```yaml
- task: PublishTestResults@2
  inputs:
    testResultsFormat: JUnit
    testResultsFiles: '**/junit.xml'
```

## Getting Started

1. Scaffold: `dotnet new ts-websitescripts -n MyProject`
2. Run `npm install` to restore packages.
3. Replace `src/Example/calculator.ts` with your own modules.
4. Write tests in `__tests__/`.
5. Run `npm run build` to compile, or `npm run watch` during development.

## Notes

- ES5 output ensures compatibility with IE11 and older environments. If you only target modern browsers, change `"target": "ES5"` to `"ES2017"` or later in `tsconfig.build.json`.
- The `module: "none"` setting in `tsconfig.build.json` means each compiled file is a self-contained IIFE — import statements are not supported in production output. Use the namespace pattern instead.
- Tests run against ES2015/CommonJS output so `import`/`export` works normally in test files.
