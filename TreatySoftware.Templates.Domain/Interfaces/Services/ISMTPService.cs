using System.Net.Mail;

namespace TreatySoftware.Templates.Domain.Interfaces.Services;

public interface ISMTPService
{
    /// <summary>Sends a single pre-built <see cref="MailMessage"/>.</summary>
    Task SendAsync(MailMessage message, CancellationToken cancellationToken = default);
}
