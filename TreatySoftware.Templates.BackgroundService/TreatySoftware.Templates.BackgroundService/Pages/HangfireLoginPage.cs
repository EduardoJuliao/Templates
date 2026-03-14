namespace TreatySoftware.Templates.BackgroundService.Pages;

public static class HangfireLoginPage
{
    public static string GetHtml(string? errorMessage = null) => $$"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Hangfire &ndash; Sign In</title>
            <style>
                * { box-sizing: border-box; margin: 0; padding: 0; }
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    background: #1a1a2e;
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .card {
                    background: #ffffff;
                    border-radius: 10px;
                    padding: 40px 36px;
                    width: 100%;
                    max-width: 360px;
                    box-shadow: 0 8px 40px rgba(0, 0, 0, 0.45);
                }
                .logo {
                    text-align: center;
                    margin-bottom: 6px;
                    font-size: 28px;
                    color: #1a1a2e;
                    font-weight: 800;
                    letter-spacing: -0.5px;
                }
                .subtitle {
                    text-align: center;
                    color: #888;
                    font-size: 13px;
                    margin-bottom: 28px;
                }
                label {
                    display: block;
                    font-size: 13px;
                    font-weight: 600;
                    color: #444;
                    margin-bottom: 6px;
                }
                input[type=text],
                input[type=password] {
                    display: block;
                    width: 100%;
                    padding: 10px 12px;
                    border: 1px solid #ddd;
                    border-radius: 6px;
                    font-size: 14px;
                    margin-bottom: 18px;
                    transition: border-color .15s, box-shadow .15s;
                }
                input:focus {
                    outline: none;
                    border-color: #5e9ec9;
                    box-shadow: 0 0 0 3px rgba(94, 158, 201, .18);
                }
                .btn {
                    display: block;
                    width: 100%;
                    padding: 11px;
                    background: #5e9ec9;
                    color: #fff;
                    border: none;
                    border-radius: 6px;
                    font-size: 15px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: background .15s;
                }
                .btn:hover { background: #4a85ae; }
                .btn:active { background: #3d6f94; }
                .error {
                    background: #fdecea;
                    border: 1px solid #f5c6c2;
                    color: #b03a2e;
                    border-radius: 6px;
                    padding: 10px 14px;
                    margin-bottom: 18px;
                    font-size: 13px;
                }
            </style>
        </head>
        <body>
            <div class="card">
                <div class="logo">Hangfire</div>
                <p class="subtitle">Sign in to manage background jobs</p>
                {{(errorMessage is not null ? $"""<div class="error">{errorMessage}</div>""" : "")}}
                <form method="post" autocomplete="on">
                    <label for="username">Username</label>
                    <input id="username" name="username" type="text"
                           autocomplete="username" required autofocus>
                    <label for="password">Password</label>
                    <input id="password" name="password" type="password"
                           autocomplete="current-password" required>
                    <button class="btn" type="submit">Sign In</button>
                </form>
            </div>
        </body>
        </html>
        """;
}
