using System.Net.Mail;
using TreatySoftware.Templates.Domain.Interfaces.Factories;

namespace TreatySoftware.Templates.Domain.Factories;

public class EmailFactory : IEmailFactory
{
    private readonly MailMessage _message;

    public EmailFactory()
    {
        _message = new MailMessage();
    }

    public IEmailFactory To(string to)
    {
        _message.To.Add(to);
        return this;
    }

    public IEmailFactory To(params string[] tos)
    {
        foreach (var to in tos) _message.To.Add(to);
        return this;
    }

    public IEmailFactory From(string from)
    {
        _message.From = new MailAddress(from);
        return this;
    }

    public IEmailFactory Subject(string subject)
    {
        _message.Subject = subject;
        return this;
    }

    public IEmailFactory Body(string body, bool isBodyHtml = true)
    {
        _message.Body = body;
        _message.IsBodyHtml = isBodyHtml;
        return this;
    }

    public IEmailFactory Cc(string cc)
    {
        _message.CC.Add(cc);
        return this;
    }

    public IEmailFactory Ccs(params string[] ccs)
    {
        foreach (var cc in ccs) _message.CC.Add(cc);
        return this;
    }

    public IEmailFactory Bcc(string bcc)
    {
        _message.Bcc.Add(bcc);
        return this;
    }

    public IEmailFactory Bccs(params string[] bccs)
    {
        foreach (var bcc in bccs) _message.Bcc.Add(bcc);
        return this;
    }

    public IEmailFactory Attachment(string filePath)
    {
        _message.Attachments.Add(new Attachment(filePath));
        return this;
    }

    public IEmailFactory Attachments(params string[] filePaths)
    {
        foreach (var path in filePaths) _message.Attachments.Add(new Attachment(path));
        return this;
    }

    public IEmailFactory Validate()
    {
        if (_message.To.Count == 0)
            throw new InvalidOperationException("Email 'To' address is required.");
        if (_message.From is null || string.IsNullOrWhiteSpace(_message.From.Address))
            throw new InvalidOperationException("Email 'From' address is required.");
        if (string.IsNullOrWhiteSpace(_message.Subject))
            throw new InvalidOperationException("Email 'Subject' is required.");
        if (string.IsNullOrWhiteSpace(_message.Body))
            throw new InvalidOperationException("Email 'Body' is required.");

        return this;
    }

    public MailMessage Build(bool validate = false)
    {
        if (validate) Validate();
        return _message;
    }
}
