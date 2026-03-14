# TreatySoftware BDD Tests Template

A .NET 8 BDD test project template using SpecFlow with xUnit v2, featuring Gherkin feature files and dependency injection via BoDi.

> **Note:** `SpecFlow.xUnit` requires xUnit v2 (`xunit` 2.x). xUnit v3 is not supported by SpecFlow. This is an upstream constraint.

## Usage

```bash
dotnet new ts-bddtests -n My.BDD.Tests
dotnet new ts-bddtests -n My.BDD.Tests --addExamples true
```

| Parameter | Type | Default | Description |
|---|---|---|---|
| `--addExamples` | bool | false | Include Calculator feature and step definitions |

## Writing Feature Files

Feature files use Gherkin syntax and are placed in the `Features/` folder:

```gherkin
Feature: User Login

  Scenario: Successful login
    Given I am on the login page
    When I enter valid credentials
    Then I should be redirected to the dashboard

  Scenario Outline: Login with different roles
    Given I am on the login page
    When I log in as <role>
    Then I should see the <dashboard> dashboard

    Examples:
      | role  | dashboard |
      | admin | Admin     |
      | user  | User      |
```

## Step Definitions

Step definitions map Gherkin steps to C# code using regex patterns:

```csharp
[Binding]
public class LoginSteps
{
    private readonly TestContext _context;

    public LoginSteps(TestContext context)
    {
        _context = context;
    }

    [Given(@"I am on the login page")]
    public void GivenIAmOnTheLoginPage()
    {
        // Navigate to login page
    }

    [When(@"I enter valid credentials")]
    public void WhenIEnterValidCredentials()
    {
        // Enter credentials
    }

    [Then(@"I should be redirected to the dashboard")]
    public void ThenIShouldBeRedirectedToTheDashboard()
    {
        // Assert redirect
    }
}
```

## Dependency Injection

SpecFlow uses BoDi (`IObjectContainer`) for DI. Register services in `Hooks/TestHooks.cs`:

```csharp
[BeforeScenario]
public void BeforeScenario()
{
    _container.RegisterInstanceAs(new TestContext());
    // Register additional services:
    // _container.RegisterTypeAs<MyService, IMyService>();
}
```

Registered types are automatically injected into step definition constructors. Use `TestContext` (or your own context class) to share state between step definition classes within a scenario.

## Scenario Tags

Use tags for filtering, setup hooks, and organisation:

```gherkin
@smoke @regression
Scenario: Core feature works
    Given ...
```

Run only tagged scenarios:

```bash
dotnet test --filter "Category=smoke"
```

Hook a tag with `[BeforeScenario("smoke")]` for tag-specific setup.

## Configuration

Edit `appsettings.json` for environment-specific settings:

```json
{
  "TestSettings": {
    "Environment": "Development",
    "BaseUrl": "http://localhost:5000"
  }
}
```

SpecFlow runtime settings are in `specflow.json`.

## CI Setup (Azure DevOps)

```yaml
- task: DotNetCoreCLI@2
  displayName: "Run BDD tests"
  inputs:
    command: test
    projects: "**/*BDDTests*.csproj"
    arguments: "--configuration Release"
```
