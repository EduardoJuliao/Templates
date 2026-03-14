using Microsoft.Playwright;

namespace TreatySoftware.Templates.E2ETests.Pages;

public class ExamplePage : BasePage
{
    private readonly ILocator _heading;

    public ExamplePage(IPage page, string baseUrl) : base(page, baseUrl)
    {
        _heading = page.Locator("h1");
    }

    public async Task NavigateAsync() => await Page.GotoAsync(Url("/"));

    public async Task<string?> GetTitleAsync() => await _heading.TextContentAsync();
}
