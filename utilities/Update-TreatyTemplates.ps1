function Update-TreatyTemplates {
    $sourceNugetUrl = "https://pkgs.dev.azure.com/TreatySoftware1/OneProjectToRuleThemAll/_packaging/TreatySoftware/nuget/v3/index.json"

    $packages = @(
        "TreatySoftware.Templates.BackgroundService",
        "TreatySoftware.Templates.DbRunner",
        "TreatySoftware.Templates.Localization",
        "TreatySoftware.Templates.RepositoryIntegrationTests",
        "TreatySoftware.Templates.WebApi",
        "TreatySoftware.Templates.WebSiteScripts",
        "TreatySoftware.Templates.Domain",
        "TreatySoftware.Templates.EntityFrameworkRepository",
        "TreatySoftware.Templates.React",
        "TreatySoftware.Templates.MongoRepository",
        "TreatySoftware.Templates.E2ETests",
        "TreatySoftware.Templates.BDDTests"
    )

    Write-Host "`nUpdating Treaty Software templates..." -ForegroundColor Cyan
    Write-Host "Source: $sourceNugetUrl`n" -ForegroundColor DarkGray

    $success = 0
    $failed = 0

    foreach ($package in $packages) {
        Write-Host "Uninstalling $package..." -ForegroundColor Yellow
        dotnet new uninstall "$package"

        Write-Host "Installing $package..." -ForegroundColor Yellow
        dotnet new install "$package" --nuget-source $sourceNugetUrl

        if ($LASTEXITCODE -eq 0) {
            Write-Host "  $package updated successfully.`n" -ForegroundColor Green
            $success++
        }
        else {
            Write-Host "  Failed to update $package.`n" -ForegroundColor Red
            $failed++
        }
    }

    Write-Host "Done. $success updated" -ForegroundColor Cyan -NoNewline

    if ($failed -gt 0) {
        Write-Host " | $failed failed" -ForegroundColor Red
    }

    Write-Host ""
}

Set-Alias -Name uptemplate -Value Update-TreatyTemplates
