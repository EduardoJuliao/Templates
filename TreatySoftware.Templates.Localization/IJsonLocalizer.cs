namespace TreatySoftware.Templates.Localization
{
    public interface IJsonLocalizer
    {
        /// <summary>
        /// Gets a localized string using the format: resource:key:culture
        /// where resource is the resource name, key is the key you're looking for,
        /// and culture is optional
        /// </summary>
        /// <param name="key">The query string in format resource:key:culture</param>
        string this[string key] { get; }

        /// <summary>
        /// Gets a localized string and applies <see cref="string.Format(string, object[])"/>
        /// with the supplied arguments.
        /// </summary>
        /// <param name="key">The query string in format resource:key:culture</param>
        /// <param name="args">Format arguments passed to string.Format</param>
        string GetFormatted(string key, params object[] args);
    }
}
