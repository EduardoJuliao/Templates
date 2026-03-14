namespace TreatySoftware.Templates.Domain.Common.Exceptions;

/// <summary>
/// Represents a domain-level error with a localization key for client-facing messages.
/// The ExceptionHandlingMiddleware in the WebApi layer maps this to an appropriate HTTP response.
/// </summary>
public class DomainException : Exception
{
    /// <summary>
    /// Localization key in the format "Resource:Key" understood by IJsonLocalizer.
    /// Example: "Domain-Errors:Example_NotFound"
    /// </summary>
    public string LocalizationKey { get; }

    /// <summary>
    /// The original underlying exception, if this domain error wraps an infrastructure failure.
    /// </summary>
    public Exception? OriginalException { get; }

    public DomainException(string localizationKey)
        : base(localizationKey)
    {
        LocalizationKey = localizationKey;
    }

    public DomainException(string localizationKey, string message)
        : base(message)
    {
        LocalizationKey = localizationKey;
    }

    public DomainException(string localizationKey, string message, Exception originalException)
        : base(message, originalException)
    {
        LocalizationKey = localizationKey;
        OriginalException = originalException;
    }
}
