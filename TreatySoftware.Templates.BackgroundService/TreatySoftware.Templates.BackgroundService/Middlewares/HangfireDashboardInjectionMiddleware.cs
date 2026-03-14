using System.Text;
using Microsoft.AspNetCore.Http;

namespace TreatySoftware.Templates.BackgroundService.Middlewares;

/// <summary>
/// Injects a logout button into Hangfire Dashboard HTML pages by buffering and
/// modifying the response before it is sent to the client.
/// </summary>
public class HangfireDashboardInjectionMiddleware(RequestDelegate next, string dashboardPath, string logoutPath)
{
    public async Task InvokeAsync(HttpContext context)
    {
        if (!context.Request.Path.StartsWithSegments(dashboardPath))
        {
            await next(context);
            return;
        }

        var originalBody = context.Response.Body;
        using var buffer = new MemoryStream();
        context.Response.Body = buffer;

        try
        {
            await next(context);

            buffer.Seek(0, SeekOrigin.Begin);

            if (context.Response.ContentType?.Contains("text/html") == true)
            {
                var html = await new StreamReader(buffer).ReadToEndAsync();
                var injected = html.Replace("</body>", GetLogoutScript() + "</body>",
                    StringComparison.OrdinalIgnoreCase);

                var bytes = Encoding.UTF8.GetBytes(injected);
                context.Response.ContentLength = bytes.Length;
                context.Response.Body = originalBody;
                await originalBody.WriteAsync(bytes);
            }
            else
            {
                buffer.Seek(0, SeekOrigin.Begin);
                context.Response.Body = originalBody;
                await buffer.CopyToAsync(originalBody);
            }
        }
        finally
        {
            context.Response.Body = originalBody;
        }
    }

    private string GetLogoutScript() => $$$"""
        <script>
        (function () {
            var navRight = document.querySelector('.navbar-nav.navbar-right');
            if (!navRight) {
                navRight = document.createElement('ul');
                navRight.className = 'nav navbar-nav navbar-right';
                var collapse = document.querySelector('.navbar-collapse');
                if (collapse) collapse.appendChild(navRight);
            }
            if (navRight) {
                var li = document.createElement('li');
                li.innerHTML = '<a href="{{{logoutPath}}}" style="color:#c9302c;font-weight:600;">Logout</a>';
                navRight.appendChild(li);
            }
        })();
        </script>
        """;
}
