using Microsoft.Playwright;

namespace TreatySoftware.Templates.E2ETests.Pages;

public abstract class BasePage
{
    protected readonly IPage Page;
    protected readonly string BaseUrl;

    protected BasePage(IPage page, string baseUrl)
    {
        Page = page;
        BaseUrl = baseUrl;
    }

    protected string Url(string path) => $"{BaseUrl.TrimEnd('/')}/{path.TrimStart('/')}";

    public virtual async Task WaitForLoadAsync()
    {
        await Page.WaitForLoadStateAsync(LoadState.NetworkIdle);
    }
}
