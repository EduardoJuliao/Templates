using Microsoft.Playwright;
using TreatySoftware.Templates.E2ETests.Fixtures;
using Xunit;
using static Microsoft.Playwright.Assertions;

namespace TreatySoftware.Templates.E2ETests;

[Collection("Playwright")]
public abstract class PlaywrightTest : IAsyncLifetime
{
    protected readonly PlaywrightFixture Fixture;
    protected IBrowserContext Context { get; private set; } = null!;
    protected IPage Page { get; private set; } = null!;

    protected PlaywrightTest(PlaywrightFixture fixture)
    {
        Fixture = fixture;
    }

    public async ValueTask InitializeAsync()
    {
        Context = await Fixture.Browser.NewContextAsync(new BrowserNewContextOptions
        {
            BaseURL = Fixture.Settings.BaseUrl
        });
        Context.SetDefaultTimeout(Fixture.Settings.DefaultTimeout);
        Page = await Context.NewPageAsync();
    }

    public async ValueTask DisposeAsync()
    {
        await Page.CloseAsync();
        await Context.CloseAsync();
    }
}
