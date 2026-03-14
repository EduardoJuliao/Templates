# TreatySoftware WebSite Scripts Template

A TypeScript project template for legacy website scripts with Jest testing and namespace-based IIFE output for browser compatibility.

## Installation

```bash
dotnet new install TreatySoftware.Templates.WebSiteScripts
```

## Usage

```bash
# Create a new project
dotnet new ts-websitescripts -n MyCompany.MyProject.WebSite.Scripts

# Create with custom npm package name
dotnet new ts-websitescripts -n MyCompany.MyProject.WebSite.Scripts --npmPackageName mycompany-myproject-javascript
```

## Template Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `-n`, `--name` | Project name | `TreatySoftware.ProjectName.WebSite.Scripts` |
| `--npmPackageName` | npm package name | `treatysoftware-projectname-javascript` |

## Features

- **TypeScript** with strict mode enabled
- **Namespace-based IIFE output** for legacy browser compatibility
- **Jest testing** with jsdom environment
- **Visual Studio integration** via `.esproj` file
- **CI/CD ready** with Azure Pipelines detection

## Project Structure

```
MyProject.WebSite.Scripts/
├── src/
│   └── Example/
│       └── calculator.ts      # Example TypeScript module
├── __tests__/
│   └── calculator.test.ts     # Example Jest tests
├── build.js                   # Build script
├── package.json               # npm configuration
├── tsconfig.json              # TypeScript configuration
└── *.esproj                   # Visual Studio project file
```

## npm Scripts

```bash
npm install          # Install dependencies
npm run build        # Compile TypeScript to dist/
npm run build:dev    # Compile and copy to target directory
npm run watch        # Watch mode for development
npm test             # Run Jest tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage report
```

## Uninstall

```bash
dotnet new uninstall TreatySoftware.Templates.WebSiteScripts
```

## License

MIT
