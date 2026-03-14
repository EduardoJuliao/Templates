# Getting Started — TreatySoftware Templates

Step-by-step setup to install TreatySoftware templates on a new machine.

---

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/8.0) or later
- Access to the TreatySoftware Azure DevOps organization (ask a team lead if unsure)

---

## Step 1 — Install the Azure Artifacts Credential Provider

The credential provider allows `dotnet` to authenticate against the internal NuGet feed.

**Windows (PowerShell):**
```powershell
iex "& { $(irm https://aka.ms/install-artifacts-credprovider.ps1) }"
```

**Linux (Bash):**
```bash
curl -L https://aka.ms/install-artifacts-credprovider.sh | sh
```

Verify it installed correctly:
```powershell
Test-Path "$env:USERPROFILE\.nuget\plugins\netcore\CredentialProvider.Microsoft"
# Expected: True
```

---

## Step 2 — Register the NuGet Feed

This is a one-time setup per machine. It tells `dotnet` where to find TreatySoftware packages.

```powershell
dotnet nuget add source `
  https://pkgs.dev.azure.com/TreatySoftware1/_packaging/TreatySoftware/nuget/v3/index.json `
  -n TreatySoftware
```

Verify it was added:
```powershell
dotnet nuget list source
# Should show "TreatySoftware" in the list
```

---

## Step 3 — Authenticate

Run any install command with `--interactive` to trigger a browser login. This only needs to be done once — the token is cached on your machine afterwards.

```powershell
dotnet new install TreatySoftware.Templates.WebApi `
  --nuget-source https://pkgs.dev.azure.com/TreatySoftware1/_packaging/TreatySoftware/nuget/v3/index.json `
  --interactive
```

A browser window will open asking you to sign in to Azure DevOps. Use the account that has access to the TreatySoftware organization.

---

## Step 4 — Install All Templates

Once authenticated, install all templates at once using the utility script.

> **Important:** these commands must be run from the root of the `TreatySoftware.Templates` repository, not from your user profile or any other directory.

**Windows (PowerShell):**
```powershell
cd C:\path\to\TreatySoftware.Templates
. .\utilities\Update-TreatyTemplates.ps1
uptemplate
```

**Linux (Bash):**
```bash
cd /path/to/TreatySoftware.Templates
source ./utilities/update-treaty-templates-linux.sh
uptemplate
```

---

## Step 5 — Verify

List all installed TreatySoftware templates:
```powershell
dotnet new list --tag TreatySoftware
```

You should see all available templates:

| Short Name | Template |
|------------|----------|
| `ts-backgroundservice` | TreatySoftware Background Service |
| `ts-dbrunner` | TreatySoftware DbRunner |
| `ts-localization` | TreatySoftware Localization Library |
| `ts-repositoryintegrationtests` | TreatySoftware Repository Integration Tests |
| `ts-webapi` | TreatySoftware Web API |
| `ts-websitescripts` | TreatySoftware WebSite Scripts |

---

## You're Ready

Create a new project from any template:
```powershell
dotnet new ts-webapi -n MyCompany.MyProject.WebApi
```

For usage details on each template see the [README](./README.md).
