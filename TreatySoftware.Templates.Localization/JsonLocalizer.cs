using System.Globalization;
using System.Reflection;
using Microsoft.Extensions.Logging;
using Newtonsoft.Json;

namespace TreatySoftware.Templates.Localization
{
    public class JsonLocalizer : IJsonLocalizer
    {
        private readonly Dictionary<string, JsonLocalization[]> _localization = [];
        private readonly ILogger<JsonLocalizer> _logger;
        private readonly bool _throwIfNotFound;

        public JsonLocalizer(
            ILogger<JsonLocalizer> logger,
            bool useBase = true,
            Dictionary<Type, string>? additionalPaths = null,
            bool throwIfNotFound = true)
        {
            _logger = logger;
            _throwIfNotFound = throwIfNotFound;

            if (useBase)
                PopulateLocalization(typeof(JsonLocalizer).Assembly, "Resources");

            if (additionalPaths == null) return;
            foreach (var additional in additionalPaths)
            {
                PopulateLocalization(additional.Key.Assembly, additional.Value);
            }
        }
        
        /// <summary>
        /// resource:key:culture
        /// resource is the resource name
        /// key is the key you're looking for
        /// culture is optional
        /// </summary>
        /// <param name="key"></param>
        public string this[string key] => GetString(key);

        /// <inheritdoc />
        public string GetFormatted(string key, params object[] args) =>
            string.Format(GetString(key), args);


        private void PopulateLocalization(Assembly assembly, string basePath)
        {
            var resourceNames = assembly.GetManifestResourceNames()
                .Where(r => r.Contains(basePath) && r.EndsWith(".json"));

            foreach (var resourceName in resourceNames)
            {
                using var stream = assembly.GetManifestResourceStream(resourceName);
                using var reader = new StreamReader(stream!);
                var json = reader.ReadToEnd();

                // Extract filename from resource name
                var fileName = resourceName.Split('.').Reverse().Skip(1).First();
                var loc = JsonConvert.DeserializeObject<JsonLocalization[]>(json);
                _localization.Add(fileName, loc);
            }
        }

        private string GetString(string query)
        {
            try
            {
                string? culture = null;

                var split = query.Split(':');
                var resource = split[0];
                var key = split[1];
                if (split.Length > 2)
                    culture = split[2];

                culture ??= Thread.CurrentThread.CurrentCulture.Name.Split("-")[0];

                var localizationEntry = _localization
                  .SingleOrDefault(l => l.Key == resource)
                  .Value?.SingleOrDefault(x => x.Key == key);

                var localizedValue = GetLocalizedValueWithFallback(localizationEntry?.LocalizedValues, culture);

                if (localizedValue == null && _throwIfNotFound)
                    throw new I18NException($"Couldn't find resource: {resource} or key: {key}");
                if (localizedValue == null && !_throwIfNotFound)
                {
                    _logger.LogWarning("Couldn't find resource: {Resource} or key: {Key}", resource, key);
                    return $"[!!{resource}:{key}!!]";
                }
                else
                {
                    return localizedValue!;
                }
            }
            catch (Exception ex)
            {
                throw new I18NException($"Couldn't find key: {query}", ex);
            }
        }

        private string? GetLocalizedValueWithFallback(Dictionary<string, string>? values, string cultureName)
        {
            if (values == null) return null;

            var culture = new CultureInfo(cultureName);

            // Try exact match first (e.g., "en-GB")
            if (values.TryGetValue(culture.Name, out var exactMatch))
                return exactMatch;

            // Try parent culture (e.g., "en" for "en-GB")
            if (!culture.IsNeutralCulture && values.TryGetValue(culture.Parent.Name, out var parentMatch))
                return parentMatch;

            // Try invariant culture as last resort
            if (values.TryGetValue(string.Empty, out var invariantMatch))
                return invariantMatch;

            return null;
        }
    }
}
