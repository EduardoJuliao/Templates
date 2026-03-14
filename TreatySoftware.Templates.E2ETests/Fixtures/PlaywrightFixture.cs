using Microsoft.Extensions.Configuration;
using Microsoft.Playwright;
using Xunit;

namespace TreatySoftware.Templates.E2ETests.Fixtures;

[CollectionDefinition("Playwright")]
public class PlaywrightCollection : ICollectionFixture<PlaywrightFixture> { }

public class PlaywrightFixture : IAsyncLifetime
{
    private IPlaywright? _playwright;

    public IBrowser Browser { get; private set; } = null!;
    public TestSettings Settings { get; private set; } = null!;

    public async ValueTask InitializeAsync()
    {
        var config = new ConfigurationBuilder()
            .AddJsonFile("appsettings.json", optional: false)
            .Build();

        Settings = config.GetSection("TestSettings").Get<TestSettings>()!;

        Microsoft.Playwright.Program.Main(new[] { "install", Settings.Browser });

        _playwright = await Playwright.CreateAsync();

        Browser = await _playwright[Settings.Browser].LaunchAsync(new BrowserTypeLaunchOptions
        {
            Headless = Settings.Headless,
            SlowMo = Settings.SlowMo
        });
    }

    public async ValueTask DisposeAsync()
    {
        await Browser.CloseAsync();
        _playwright?.Dispose();
    }
}

public class TestSettings
{
    public string BaseUrl { get; set; } = "http://localhost:5000";
    public bool Headless { get; set; } = true;
    public string Browser { get; set; } = "chromium";
    public float SlowMo { get; set; } = 0;
    public float DefaultTimeout { get; set; } = 30000;
}
