using BoDi;
using TechTalk.SpecFlow;
using TreatySoftware.Templates.BDDTests.Support;

namespace TreatySoftware.Templates.BDDTests.Hooks;

[Binding]
public class TestHooks
{
    private readonly IObjectContainer _container;

    public TestHooks(IObjectContainer container)
    {
        _container = container;
    }

    [BeforeScenario]
    public void BeforeScenario()
    {
        _container.RegisterInstanceAs(new TestContext());
    }

    [AfterScenario]
    public void AfterScenario()
    {
        // Cleanup stub — add tear-down logic here
    }
}
