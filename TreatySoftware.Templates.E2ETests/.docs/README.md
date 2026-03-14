# TreatySoftware E2E Tests Template

A .NET 8 Playwright end-to-end test project template using the Page Object Model (POM) pattern with xUnit v3.

## Usage

```bash
dotnet new ts-e2etests -n My.E2E.Tests
dotnet new ts-e2etests -n My.E2E.Tests --addExamples true
```

| Parameter | Type | Default | Description |
|---|---|---|---|
| `--addExamples` | bool | false | Include `ExamplePage` and sample tests |

## Setup

After scaffolding, install the Playwright browsers:

**Windows (PowerShell):**
```powershell
dotnet build
pwsh bin/Debug/net8.0/playwright.ps1 install chromium
# or for all browsers:
pwsh bin/Debug/net8.0/playwright.ps1 install
```

**Linux / macOS:**
```bash
dotnet build
./bin/Debug/net8.0/playwright.sh install chromium
```

> The `PlaywrightFixture` also calls `Microsoft.Playwright.Program.Main` automatically on first run to install the configured browser.

## Running Tests

> **Your application must be running** before executing the tests. The suite navigates to `BaseUrl` — make sure the target app is up first.

```bash
dotnet test
```

Set `"Headless": false` in `appsettings.json` to watch the browser during local debugging.

## Configuration

Edit `appsettings.json` to configure test settings:

```json
{
  "TestSettings": {
    "BaseUrl": "http://localhost:5000",
    "Headless": true,
    "Browser": "chromium",
    "SlowMo": 0,
    "DefaultTimeout": 30000
  }
}
```

| Setting | Description |
|---|---|
| `BaseUrl` | Base URL of the application under test |
| `Headless` | Run browser headless (`false` for local debugging) |
| `Browser` | `chromium`, `firefox`, or `webkit` |
| `SlowMo` | Delay (ms) between Playwright actions |
| `DefaultTimeout` | Default timeout (ms) for all operations |

## Page Object Model

All page objects extend `BasePage`:

```csharp
public class MyPage : BasePage
{
    private readonly ILocator _title;

    public MyPage(IPage page, string baseUrl) : base(page, baseUrl)
    {
        _title = page.Locator("h1");
    }

    public async Task NavigateAsync() => await Page.GotoAsync(Url("/my-route"));

    public async Task<string?> GetTitleAsync() => await _title.TextContentAsync();
}
```

`BasePage` provides:
- `Page` — the Playwright `IPage` instance
- `BaseUrl` — the configured base URL
- `Url(path)` — combines base URL with a relative path
- `WaitForLoadAsync()` — waits for `NetworkIdle`

## Writing Tests

All tests extend `PlaywrightTest` (which is in the `[Collection("Playwright")]`). A fresh `IBrowserContext` and `IPage` are created for each test method and disposed after it completes.

```csharp
public class MyFeatureTest : PlaywrightTest
{
    public MyFeatureTest(PlaywrightFixture fixture) : base(fixture) { }

    [Fact]
    public async Task Page_ShouldLoad()
    {
        var page = new MyPage(Page, Fixture.Settings.BaseUrl);
        await page.NavigateAsync();
        await Expect(Page.Locator("h1")).ToBeVisibleAsync();
    }
}
```

`PlaywrightTest` exposes:
- `Page` — the current test's `IPage`
- `Context` — the current test's `IBrowserContext`
- `Fixture` — the shared `PlaywrightFixture` (browser + settings)
- `Expect(...)` — via `using static Microsoft.Playwright.Assertions`

## Multi-Browser Testing

Change the `Browser` setting in `appsettings.json` to test across browsers:

```json
{ "Browser": "chromium" }  // Chrome / Edge
{ "Browser": "firefox" }   // Firefox
{ "Browser": "webkit" }    // Safari
```

## CI Setup (Azure DevOps)

```yaml
- script: pwsh bin/Debug/net8.0/playwright.ps1 install --with-deps chromium
  displayName: "Install Playwright browsers"

- task: DotNetCoreCLI@2
  displayName: "Run E2E tests"
  inputs:
    command: test
    projects: "**/*E2ETests*.csproj"
    arguments: "--configuration Release"
```
