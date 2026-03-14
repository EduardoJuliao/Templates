#!/bin/bash
# Treaty Software - Template Update Script (Linux)
# Usage: source update-treaty-templates-linux.sh
#        then run: uptemplate
#
# Prerequisites:
#   Ubuntu/Debian:  sudo apt-get update && sudo apt-get install -y dotnet-sdk-8.0
#   Fedora:         sudo dnf install -y dotnet-sdk-8.0
#   Or follow: https://learn.microsoft.com/en-us/dotnet/core/install/linux

SOURCE_NUGET_URL="https://pkgs.dev.azure.com/TreatySoftware1/OneProjectToRuleThemAll/_packaging/TreatySoftware/nuget/v3/index.json"

PACKAGES=(
    "TreatySoftware.Templates.BackgroundService"
    "TreatySoftware.Templates.DbRunner"
    "TreatySoftware.Templates.Localization"
    "TreatySoftware.Templates.RepositoryIntegrationTests"
    "TreatySoftware.Templates.WebApi"
    "TreatySoftware.Templates.WebSiteScripts"
    "TreatySoftware.Templates.Domain"
    "TreatySoftware.Templates.EntityFrameworkRepository"
    "TreatySoftware.Templates.React"
    "TreatySoftware.Templates.MongoRepository"
    "TreatySoftware.Templates.E2ETests"
    "TreatySoftware.Templates.BDDTests"
)

update_treaty_templates() {
    if ! command -v dotnet &> /dev/null; then
        echo -e "\033[31mdotnet not found. Install it with:\033[0m"
        echo -e "\033[33m  Ubuntu/Debian:  sudo apt-get update && sudo apt-get install -y dotnet-sdk-8.0\033[0m"
        echo -e "\033[33m  Fedora:         sudo dnf install -y dotnet-sdk-8.0\033[0m"
        return 1
    fi

    echo -e "\n\033[36mUpdating Treaty Software templates...\033[0m"
    echo -e "\033[90mSource: $SOURCE_NUGET_URL\n\033[0m"

    local success=0
    local failed=0

    for package in "${PACKAGES[@]}"; do
        echo -e "\033[33mUninstalling $package...\033[0m"
        dotnet new uninstall "$package" --nuget-source "$SOURCE_NUGET_URL"


        echo -e "\033[33mInstalling $package...\033[0m"
        dotnet new install "$package" --nuget-source "$SOURCE_NUGET_URL"

        if [ $? -eq 0 ]; then
            echo -e "\033[32m  $package updated successfully.\n\033[0m"
            ((success++))
        else
            echo -e "\033[31m  Failed to update $package.\n\033[0m"
            ((failed++))
        fi
    done

    echo -ne "\033[36mDone. $success updated\033[0m"

    if [ $failed -gt 0 ]; then
        echo -e " \033[31m| $failed failed\033[0m"
    else
        echo ""
    fi

    echo ""
}

alias uptemplate='update_treaty_templates'
