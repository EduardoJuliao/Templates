using TreatySoftware.Templates.E2ETests.Fixtures;
using TreatySoftware.Templates.E2ETests.Pages;
using Xunit;
using static Microsoft.Playwright.Assertions;

namespace TreatySoftware.Templates.E2ETests.Tests;

public class ExampleTest : PlaywrightTest
{
    public ExampleTest(PlaywrightFixture fixture) : base(fixture) { }

    [Fact]
    public async Task Title_ShouldNotBeEmpty()
    {
        var examplePage = new ExamplePage(Page, Fixture.Settings.BaseUrl);
        await examplePage.NavigateAsync();
        var title = await examplePage.GetTitleAsync();
        Assert.NotNull(title);
        Assert.NotEmpty(title);
    }

    [Fact]
    public async Task Body_ShouldBeVisible()
    {
        var examplePage = new ExamplePage(Page, Fixture.Settings.BaseUrl);
        await examplePage.NavigateAsync();
        await Expect(Page.Locator("body")).ToBeVisibleAsync();
    }
}
