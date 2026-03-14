namespace TreatySoftware.Templates.Localization
{
    public class JsonLocalization
    {
        public required string Key { get; set; }
        public required Dictionary<string, string> LocalizedValues { get; set; }
    }
}
