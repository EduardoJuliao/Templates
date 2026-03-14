using TechTalk.SpecFlow;
using TreatySoftware.Templates.BDDTests.Support;
using Xunit;

namespace TreatySoftware.Templates.BDDTests.StepDefinitions;

[Binding]
public class ExampleSteps
{
    private readonly TestContext _context;
    private int _result;

    public ExampleSteps(TestContext context)
    {
        _context = context;
    }

    [Given(@"I have entered (\d+) into the calculator")]
    public void GivenIHaveEnteredIntoTheCalculator(int number)
    {
        _context.Numbers.Add(number);
    }

    [When(@"I press add")]
    public void WhenIPressAdd()
    {
        _result = _context.Numbers.Sum();
    }

    [When(@"I press subtract")]
    public void WhenIPressSubtract()
    {
        _result = _context.Numbers[0] - _context.Numbers.Skip(1).Sum();
    }

    [Then(@"the result should be (\d+) on the screen")]
    public void ThenTheResultShouldBeOnTheScreen(int expected)
    {
        Assert.Equal(expected, _result);
    }
}
