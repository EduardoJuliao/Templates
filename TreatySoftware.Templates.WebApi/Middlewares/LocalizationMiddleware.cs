using System.Globalization;

namespace TreatySoftware.Templates.WebApi.Middlewares
{
    public class LocalizationMiddleware(RequestDelegate next, ILogger<LocalizationMiddleware> logger, IConfiguration configuration)
    {
        public async Task InvokeAsync(HttpContext context)
        {
            var cultureHeader = context.Request.Headers["app-culture"].ToString();

            if (!string.IsNullOrWhiteSpace(cultureHeader))
            {
                try
                {
                    var culture = new CultureInfo(cultureHeader);
                    Thread.CurrentThread.CurrentCulture = culture;
                    Thread.CurrentThread.CurrentUICulture = culture;
                }
                catch (CultureNotFoundException ex)
                {
                    var defaultCultureName = configuration["Localization:DefaultCulture"] ?? "en-IE";
                    logger.LogWarning(ex, "Invalid culture '{Culture}' provided. Falling back to \"{Default}\".", cultureHeader, defaultCultureName);
                    SetDefaultCulture();
                }
            }
            else
            {
                SetDefaultCulture();
            }

            await next(context);
        }

        private void SetDefaultCulture()
        {
            var cultureName = configuration["Localization:DefaultCulture"] ?? "en-IE";
            var defaultCulture = new CultureInfo(cultureName);
            Thread.CurrentThread.CurrentCulture = defaultCulture;
            Thread.CurrentThread.CurrentUICulture = defaultCulture;
        }
    }
}
