# TreatySoftware Localization Template

**Package ID:** `TreatySoftware.Templates.Localization`
**Short name:** `ts-localization`

## Overview

A .NET 8 class library template providing JSON-file-based localization with culture fallback. Resource files are compiled as embedded resources and loaded from the assembly manifest at startup. Provides a simpler, type-safe alternative to `IStringLocalizer` with a colon-delimited key format.

## Installation

```bash
dotnet new install TreatySoftware.Templates.Localization
```

## Usage

```bash
dotnet new ts-localization -n MyProject.Localization
```

## Template Parameters

None — all files are always included.

## Project Structure

```
IJsonLocalizer.cs         — Interface: indexer this[string key] and GetFormatted
JsonLocalizer.cs          — Implementation: assembly scanning, culture fallback, error handling
JsonLocalization.cs       — Model: Key + LocalizedValues (Dictionary<string, string>)
I18NException.cs          — Thrown when a key is not found and throwIfNotFound = true
ResourceKeys/
  Errors/
    MetaErrorKeys.cs      — Typed const string constants for compile-time key safety
Resources/
  Meta-Errors.json        — 10 generic error messages in English (en) and Portuguese (pt)
```

## Dependencies

| Package | Purpose |
|---|---|
| `Microsoft.Extensions.Logging.Abstractions` | `ILogger<T>` for missing-key warnings |
| `Newtonsoft.Json` | JSON deserialization of resource files |

## Key Format

Keys use the format `resource:key` where `resource` matches the JSON filename (without extension):

```csharp
localizer["Meta-Errors:Meta_NotFound"]     // → "Not Found"
localizer["Meta-Errors:Meta_NotFound:pt"]  // → "Não Encontrado" (explicit culture)
```

## Culture Fallback

Resolution order:
1. Exact match — `en-GB`
2. Parent culture — `en`
3. Invariant — `""` (empty string key in the JSON)

## Adding a Resource File

1. Create a JSON file in `Resources/` (e.g., `Validation-Errors.json`):
   ```json
   [
     {
       "key": "Required",
       "localizedValues": {
         "en": "This field is required.",
         "pt": "Este campo é obrigatório."
       }
     }
   ]
   ```
2. Mark it as an embedded resource in the `.csproj`:
   ```xml
   <EmbeddedResource Include="Resources\Validation-Errors.json" />
   ```
3. Add typed constants in `ResourceKeys/`:
   ```csharp
   public static class ValidationErrorKeys
   {
       public const string Required = "Validation-Errors:Required";
   }
   ```

## Registration

```csharp
// Program.cs / Startup.cs
builder.Services.AddSingleton<IJsonLocalizer>(sp =>
    new JsonLocalizer(
        sp.GetRequiredService<ILogger<JsonLocalizer>>(),
        throwIfNotFound: false,
        new Dictionary<Type, string>
        {
            { typeof(JsonLocalizer), "Resources" }
        }));
```

## Multiple Assembly Support

Pass additional assemblies via the `additionalPaths` constructor parameter to merge resource sets from multiple projects into one localizer instance:

```csharp
new JsonLocalizer(logger, false, typeMappings, additionalPaths: new[] { otherAssembly })
```

## Integration with Other Templates

This library is standalone and can be referenced from any project:

| Template | Usage |
|---|---|
| `ts-webapi` | Inject `IJsonLocalizer` into controllers or middleware; the `LocalizationMiddleware` sets the culture from the `Accept-Language` header |
| `ts-backgroundservice` | Inject into job classes for localized log messages or email content |

## Getting Started

1. Scaffold: `dotnet new ts-localization -n MyProject.Localization`
2. Add a `<ProjectReference>` from your WebApi or BackgroundService project.
3. Register `IJsonLocalizer` in `Program.cs`.
4. Inject `IJsonLocalizer` where needed and use the indexer: `localizer["Resource:Key"]`.

## Notes

- When `throwIfNotFound = false`, missing keys return `[!!resource:key!!]` and log a warning — useful in production to avoid exceptions on untranslated strings.
- The `GetFormatted(key, args)` method resolves the key and calls `string.Format` — equivalent to `string.Format(localizer[key], args)`.
