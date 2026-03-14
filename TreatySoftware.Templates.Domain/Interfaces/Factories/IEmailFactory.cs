using System.Net.Mail;

namespace TreatySoftware.Templates.Domain.Interfaces.Factories;

public interface IEmailFactory
{
    IEmailFactory To(string to);
    IEmailFactory To(params string[] tos);
    IEmailFactory From(string from);
    IEmailFactory Subject(string subject);
    IEmailFactory Body(string body, bool isBodyHtml = true);
    IEmailFactory Cc(string cc);
    IEmailFactory Ccs(params string[] ccs);
    IEmailFactory Bcc(string bcc);
    IEmailFactory Bccs(params string[] bccs);
    IEmailFactory Attachment(string filePath);
    IEmailFactory Attachments(params string[] filePaths);

    /// <summary>
    /// Validates that To, From, Subject and Body are all set.
    /// Throws <see cref="InvalidOperationException"/> on the first missing field.
    /// </summary>
    IEmailFactory Validate();

    /// <summary>Builds the <see cref="MailMessage"/>. Pass <c>true</c> to validate before building.</summary>
    MailMessage Build(bool validate = false);
}
