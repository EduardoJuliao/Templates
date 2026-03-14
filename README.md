# TreatySoftware.Templates

A collection of .NET project templates for TreatySoftware projects. Each template is an independent NuGet package with its own version and can be installed separately.

## Available Templates

| Template | Package | Short Name | Description |
|----------|---------|------------|-------------|
| [Background Service](./TreatySoftware.Templates.BackgroundService/) | `TreatySoftware.Templates.BackgroundService` | `ts-backgroundservice` | .NET 8 Worker Service with Hangfire job processing, Serilog logging, and cross-platform support (Windows Service / Linux systemd) |
| [DbRunner](./TreatySoftware.Templates.DbRunner/) | `TreatySoftware.Templates.DbRunner` | `ts-dbrunner` | .NET 8 database migration runner using DbUp for SQL Server with Serilog logging |
| [Localization](./TreatySoftware.Templates.Localization/) | `TreatySoftware.Templates.Localization` | `ts-localization` | .NET 8 class library providing JSON-based localization with culture fallback support |
| [Repository Integration Tests](./TreatySoftware.Templates.RepositoryIntegrationTests/) | `TreatySoftware.Templates.RepositoryIntegrationTests` | `ts-repositoryintegrationtests` | .NET 8 xUnit v3 integration test project for repository layer tests with SQL Server via Testcontainers (local) and SQL LocalDB (Azure DevOps) |
| [Web API](./TreatySoftware.Templates.WebApi/) | `TreatySoftware.Templates.WebApi` | `ts-webapi` | .NET 8 Web API with Serilog, Swagger, OpenTelemetry, response compression, and localization middleware |
| [WebSite Scripts](./TreatySoftware.Templates.WebSiteScripts/) | `TreatySoftware.Templates.WebSiteScripts` | `ts-websitescripts` | TypeScript project for legacy website scripts with Jest testing, esbuild bundling, and IIFE output |

## New to this? Start here

See the **[Setup Guide](./SETUP.md)** for a full step-by-step walkthrough covering prerequisites, NuGet feed registration, authentication, and installing all templates.

---

## Installation

### From Internal Azure Feed

```bash
# Add the internal feed as a NuGet source (one-time setup)
dotnet nuget add source https://pkgs.dev.azure.com/TreatySoftware1/_packaging/TreatySoftware/nuget/v3/index.json -n TreatySoftware

# Install a specific template
dotnet new install TreatySoftware.Templates.WebApi --nuget-source https://pkgs.dev.azure.com/TreatySoftware1/_packaging/TreatySoftware/nuget/v3/index.json
```

### From Local Source (Development)

```bash
# Navigate to the template directory and install from the Template.csproj
dotnet new install ./TreatySoftware.Templates.WebApi/TreatySoftware.Templates.WebApi.Template.csproj
```

## Usage

After installing a template, create a new project:

```bash
dotnet new ts-backgroundservice -n MyCompany.MyProject.BackgroundService
dotnet new ts-dbrunner -n MyCompany.MyProject.DbRunner
dotnet new ts-localization -n MyCompany.MyProject.Localization
dotnet new ts-repositoryintegrationtests -n MyCompany.MyProject.RepositoryIntegrationTests
dotnet new ts-webapi -n MyCompany.MyProject.WebApi
dotnet new ts-websitescripts -n MyCompany.MyProject.WebSite.Scripts
```

## Uninstall

```bash
dotnet new uninstall TreatySoftware.Templates.WebApi
```

## Updating All Templates — Utility Scripts

The `utilities/` folder contains scripts to install or update all templates in one command.

### Windows (PowerShell)

```powershell
# Load the function into your session (add to your $PROFILE for permanent use)
. .\utilities\Update-TreatyTemplates.ps1

# Run
uptemplate
```

To add permanently, append the dot-source line to your PowerShell profile:
```powershell
Add-Content $PROFILE ". C:\path\to\TreatySoftware.Templates\utilities\Update-TreatyTemplates.ps1"
```

### Linux (Bash)

Works on Ubuntu, Fedora, and any other distro with `dotnet` installed.

```bash
# Load the function into your session (add to ~/.bashrc for permanent use)
source ./utilities/update-treaty-templates-linux.sh

# Run
uptemplate
```

To add permanently:
```bash
echo "source /path/to/TreatySoftware.Templates/utilities/update-treaty-templates-linux.sh" >> ~/.bashrc
```

## Project Structure

```
TreatySoftware.Templates/
├── .devops/
│   ├── hangfireservice.yaml                    # Pipeline: BackgroundService
│   ├── dbrunner.yaml                           # Pipeline: DbRunner
│   ├── localization.yaml                       # Pipeline: Localization
│   ├── repositoryintegrationtests.yaml         # Pipeline: RepositoryIntegrationTests
│   ├── webapi.yaml                             # Pipeline: WebApi
│   └── websitescripts.yaml                     # Pipeline: WebSiteScripts
├── utilities/
│   ├── Update-TreatyTemplates.ps1              # Windows update script
│   └── update-treaty-templates-linux.sh        # Linux update script
├── TreatySoftware.Templates.BackgroundService/
│   ├── TreatySoftware.Templates.BackgroundService.Template.csproj
│   └── TreatySoftware.Templates.BackgroundService/
│       ├── .template.config/template.json
│       └── [template files...]
├── TreatySoftware.Templates.DbRunner/
│   ├── TreatySoftware.Templates.DbRunner.Template.csproj
│   ├── .template.config/template.json
│   └── [template files...]
├── TreatySoftware.Templates.Localization/
│   ├── TreatySoftware.Templates.Localization.Template.csproj
│   ├── .template.config/template.json
│   └── [template files...]
├── TreatySoftware.Templates.RepositoryIntegrationTests/
│   ├── TreatySoftware.Templates.RepositoryIntegrationTests.Template.csproj
│   ├── .template.config/template.json
│   └── [template files...]
├── TreatySoftware.Templates.WebApi/
│   ├── TreatySoftware.Templates.WebApi.Template.csproj
│   ├── .template.config/template.json
│   └── [template files...]
├── TreatySoftware.Templates.WebSiteScripts/
│   ├── TreatySoftware.Templates.WebSiteScripts.csproj
│   ├── .template.config/template.json
│   └── [template files...]
├── TreatySoftware.Templates.sln
└── README.md
```

## Adding a New Template

1. Create a new folder: `TreatySoftware.Templates.MyNewTemplate/`

2. Add template files and `.template.config/template.json`:
   ```json
   {
     "identity": "TreatySoftware.MyNewTemplate",
     "name": "TreatySoftware My New Template",
     "shortName": "ts-mynewtemplaten",
     "sourceName": "TreatySoftware.Templates.MyNewTemplate",
     "sources": [{ "modifiers": [{ "exclude": ["obj/**", "bin/**", "*.user"] }] }],
     "postActions": [{ "id": "restore", "actionId": "210D431B-A78B-4D2F-B762-4ED3E3EA9025" }]
   }
   ```

3. Create the NuGet wrapper `TreatySoftware.Templates.MyNewTemplate.Template.csproj`:
   ```xml
   <Project Sdk="Microsoft.NET.Sdk">
     <PropertyGroup>
       <PackageType>Template</PackageType>
       <PackageId>TreatySoftware.Templates.MyNewTemplate</PackageId>
       <VersionPrefix>1.0.0</VersionPrefix>
       <TargetFramework>net8.0</TargetFramework>
       <IncludeContentInPack>true</IncludeContentInPack>
       <IncludeBuildOutput>false</IncludeBuildOutput>
       <ContentTargetFolders>content</ContentTargetFolders>
       <NoWarn>$(NoWarn);NU5128</NoWarn>
       <NoDefaultExcludes>true</NoDefaultExcludes>
       <GenerateAssemblyInfo>false</GenerateAssemblyInfo>
       <GenerateTargetFrameworkAttribute>false</GenerateTargetFrameworkAttribute>
       <BaseIntermediateOutputPath>obj\template\</BaseIntermediateOutputPath>
     </PropertyGroup>
     <ItemGroup>
       <Content Include=".template.config\**\*" />
       <Content Include="*.cs" />
       <Content Include="*.csproj" Exclude="*.Template.csproj" />
       <Compile Remove="**\*" />
     </ItemGroup>
   </Project>
   ```

4. Create `.devops/mynewtemplaten.yaml` (copy any existing yaml and update the paths).

5. Add `TreatySoftware.Templates.MyNewTemplate` to the `$packages` / `PACKAGES` arrays in all three utility scripts under `utilities/`.

6. Update this README with the new template entry.

## Troubleshooting

### "Package does not exist" error

This is almost always an authentication issue, not a missing package. Work through these steps in order:

**1. Verify the NuGet source is registered**
```powershell
dotnet nuget list source
```
If the TreatySoftware feed is not listed, add it:
```powershell
dotnet nuget add source https://pkgs.dev.azure.com/TreatySoftware1/_packaging/TreatySoftware/nuget/v3/index.json -n TreatySoftware
```

**2. Check the Azure Artifacts Credential Provider is installed**
```powershell
Test-Path "$env:USERPROFILE\.nuget\plugins\netcore\CredentialProvider.Microsoft"
```
If it returns `False`, install it:
```powershell
iex "& { $(irm https://aka.ms/install-artifacts-credprovider.ps1) }"
```

**3. Authenticate interactively (one-time per machine)**

The credential provider needs to open a browser login once to cache your token. Run any install with `--interactive`:
```powershell
dotnet new install TreatySoftware.Templates.WebApi --nuget-source https://pkgs.dev.azure.com/TreatySoftware1/_packaging/TreatySoftware/nuget/v3/index.json --interactive
```
Sign in with the account that has access to the Azure DevOps organization. After this, `uptemplate` will work without `--interactive`.

**4. Verify feed permissions**

If authentication succeeds but the error persists, the account may not have access to the feed. Ask a feed admin to check:
**Azure DevOps → Artifacts → TreatySoftware feed → Feed Settings → Permissions** — the account needs at least **Reader** role.

---

## Versioning

Each template has its own `<VersionPrefix>` in its `Template.csproj`:

- **PR builds**: Pre-release suffix appended automatically (`1.0.0-pre-<BuildId>`)
- **Main builds**: Stable version taken directly from `<VersionPrefix>` (`1.0.0`)

To bump a template version, edit its `Template.csproj`:
```xml
<VersionPrefix>1.1.0</VersionPrefix>
```

## Pipelines

Each template has its own pipeline in `.devops/`, triggered only by changes to that template's folder.

| Template | Pipeline file |
|----------|--------------|
| BackgroundService | `hangfireservice.yaml` |
| DbRunner | `dbrunner.yaml` |
| Localization | `localization.yaml` |
| RepositoryIntegrationTests | `repositoryintegrationtests.yaml` |
| WebApi | `webapi.yaml` |
| WebSiteScripts | `websitescripts.yaml` |

| Branch | Version type | Trigger |
|--------|-------------|---------|
| PR to main | Pre-release (`1.0.0-pre-xxx`) | Automatic |
| main | Stable (`1.0.0`) | Automatic |

## License

MIT
