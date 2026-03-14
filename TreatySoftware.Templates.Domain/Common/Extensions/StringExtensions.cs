using System.Globalization;

namespace TreatySoftware.Templates.Domain.Common.Extensions;

public static class StringExtensions
{
    /// <summary>
    /// Returns true if the string is null or consists only of white-space characters.
    /// </summary>
    public static bool IsNullOrEmpty(this string? value)
        => string.IsNullOrWhiteSpace(value);

    /// <summary>
    /// Converts the first character of each word to uppercase using the current culture.
    /// Returns an empty string if the input is null or empty.
    /// </summary>
    public static string ToTitleCase(this string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
            return string.Empty;

        return CultureInfo.CurrentCulture.TextInfo.ToTitleCase(value.ToLower());
    }

    /// <summary>
    /// Truncates the string to the specified maximum length, appending "..." if truncated.
    /// Returns an empty string if the input is null or empty.
    /// </summary>
    public static string Truncate(this string? value, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value))
            return string.Empty;

        if (maxLength <= 0)
            return string.Empty;

        return value.Length <= maxLength
            ? value
            : string.Concat(value.AsSpan(0, maxLength), "...");
    }
}
