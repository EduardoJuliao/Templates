#!/bin/bash
#
# Install Background Service as a systemd service on Ubuntu
#
# Usage:
#   ./install-ubuntu-service.sh [options]
#
# Options:
#   --service-name NAME     Service name (default: hangfire-worker)
#   --install-path PATH     Installation path (default: /opt/hangfire-worker)
#   --user USER             Service user (default: hangfire)
#   --environment ENV       ASPNETCORE_ENVIRONMENT (default: Production)
#   --uninstall             Remove the service
#   --help                  Show this help message
#
# Requirements:
#   - Ubuntu 20.04+ (or any systemd-based distro)
#   - .NET 8 SDK or Runtime installed
#   - Root/sudo privileges
#

set -e

# Default values
SERVICE_NAME="hangfire-worker"
DISPLAY_NAME="Hangfire Worker Service"
INSTALL_PATH="/opt/hangfire-worker"
SERVICE_USER="hangfire"
ENVIRONMENT="Production"
UNINSTALL=false

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Functions
print_step() {
    echo -e "\n${CYAN}>> $1${NC}"
}

print_success() {
    echo -e "   ${GREEN}[OK]${NC} $1"
}

print_warning() {
    echo -e "   ${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "   ${RED}[ERROR]${NC} $1"
}

show_help() {
    head -25 "$0" | tail -20
    exit 0
}

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --service-name)
            SERVICE_NAME="$2"
            shift 2
            ;;
        --install-path)
            INSTALL_PATH="$2"
            shift 2
            ;;
        --user)
            SERVICE_USER="$2"
            shift 2
            ;;
        --environment)
            ENVIRONMENT="$2"
            shift 2
            ;;
        --uninstall)
            UNINSTALL=true
            shift
            ;;
        --help|-h)
            show_help
            ;;
        *)
            print_error "Unknown option: $1"
            show_help
            ;;
    esac
done

# Check if running as root
if [[ $EUID -ne 0 ]]; then
    print_error "This script must be run as root (use sudo)"
    exit 1
fi

# Find project directory (go up from .install-scripts)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
PROJECT_FILE=$(find "$PROJECT_DIR" -maxdepth 1 -name "*.csproj" ! -name "*.Template.csproj" | head -1)

if [[ -z "$PROJECT_FILE" ]]; then
    print_error "No .csproj file found in $PROJECT_DIR"
    exit 1
fi

PROJECT_NAME=$(basename "$PROJECT_FILE" .csproj)
SERVICE_FILE="/etc/systemd/system/${SERVICE_NAME}.service"
LOG_PATH="/var/log/${SERVICE_NAME}"

# Uninstall mode
if [[ "$UNINSTALL" == true ]]; then
    echo -e "${CYAN}============================================${NC}"
    echo -e "${CYAN}  Uninstalling: ${SERVICE_NAME}${NC}"
    echo -e "${CYAN}============================================${NC}"

    print_step "Stopping service"
    systemctl stop "$SERVICE_NAME" 2>/dev/null || print_warning "Service not running"
    systemctl disable "$SERVICE_NAME" 2>/dev/null || print_warning "Service not enabled"

    print_step "Removing service file"
    if [[ -f "$SERVICE_FILE" ]]; then
        rm -f "$SERVICE_FILE"
        systemctl daemon-reload
        print_success "Service file removed"
    else
        print_warning "Service file not found"
    fi

    print_step "Removing installation directory"
    if [[ -d "$INSTALL_PATH" ]]; then
        rm -rf "$INSTALL_PATH"
        print_success "Installation directory removed"
    else
        print_warning "Installation directory not found"
    fi

    echo ""
    echo -e "${GREEN}Uninstallation complete.${NC}"
    echo ""
    echo "Note: The service user '${SERVICE_USER}' and logs at '${LOG_PATH}' were preserved."
    echo "To remove them manually:"
    echo "  sudo userdel ${SERVICE_USER}"
    echo "  sudo rm -rf ${LOG_PATH}"
    exit 0
fi

# Installation mode
echo -e "${CYAN}============================================${NC}"
echo -e "${CYAN}  Ubuntu Service Installation Script${NC}"
echo -e "${CYAN}============================================${NC}"
echo ""
echo "  Project:      $PROJECT_NAME"
echo "  Service Name: $SERVICE_NAME"
echo "  Install Path: $INSTALL_PATH"
echo "  Service User: $SERVICE_USER"
echo "  Environment:  $ENVIRONMENT"
echo ""

# Check if .NET is installed
print_step "Checking .NET installation"
if ! command -v dotnet &> /dev/null; then
    print_error ".NET SDK/Runtime is not installed."
    echo ""
    echo "Install .NET 8 on Ubuntu:"
    echo "  wget https://packages.microsoft.com/config/ubuntu/\$(lsb_release -rs)/packages-microsoft-prod.deb -O packages-microsoft-prod.deb"
    echo "  sudo dpkg -i packages-microsoft-prod.deb"
    echo "  sudo apt-get update"
    echo "  sudo apt-get install -y dotnet-sdk-8.0"
    echo ""
    exit 1
fi

DOTNET_VERSION=$(dotnet --version 2>/dev/null || echo "unknown")
print_success ".NET version: $DOTNET_VERSION"

# Check if service already exists
if systemctl is-active --quiet "$SERVICE_NAME" 2>/dev/null; then
    print_warning "Service '$SERVICE_NAME' is currently running"
    read -p "Do you want to reinstall? (y/N): " response
    if [[ ! "$response" =~ ^[Yy]$ ]]; then
        echo "Installation cancelled."
        exit 0
    fi
    systemctl stop "$SERVICE_NAME"
fi

# Create service user if it doesn't exist
print_step "Creating service user"
if id "$SERVICE_USER" &>/dev/null; then
    print_success "User '$SERVICE_USER' already exists"
else
    useradd --system --no-create-home --shell /usr/sbin/nologin "$SERVICE_USER"
    print_success "User '$SERVICE_USER' created"
fi

# Create log directory
print_step "Creating log directory"
mkdir -p "$LOG_PATH"
chown "$SERVICE_USER:$SERVICE_USER" "$LOG_PATH"
chmod 755 "$LOG_PATH"
print_success "Log directory: $LOG_PATH"

# Publish the application
print_step "Publishing application"
mkdir -p "$INSTALL_PATH"

dotnet publish "$PROJECT_DIR" -c Release -o "$INSTALL_PATH" --self-contained false

if [[ $? -ne 0 ]]; then
    print_error "Failed to publish application"
    exit 1
fi
print_success "Application published to $INSTALL_PATH"

# Set ownership
chown -R "$SERVICE_USER:$SERVICE_USER" "$INSTALL_PATH"
chmod -R 755 "$INSTALL_PATH"

# Find the DLL to run
APP_DLL="$INSTALL_PATH/${PROJECT_NAME}.dll"
if [[ ! -f "$APP_DLL" ]]; then
    print_error "Application DLL not found: $APP_DLL"
    exit 1
fi

# Create systemd service file
print_step "Creating systemd service file"
cat > "$SERVICE_FILE" << EOF
[Unit]
Description=${DISPLAY_NAME}
Documentation=https://docs.hangfire.io/
After=network.target

[Service]
Type=notify
User=${SERVICE_USER}
Group=${SERVICE_USER}
WorkingDirectory=${INSTALL_PATH}
ExecStart=/usr/bin/dotnet ${APP_DLL}
Restart=always
RestartSec=10

# Environment
Environment=ASPNETCORE_ENVIRONMENT=${ENVIRONMENT}
Environment=DOTNET_PRINT_TELEMETRY_MESSAGE=false

# Logging
StandardOutput=journal
StandardError=journal
SyslogIdentifier=${SERVICE_NAME}

# Security hardening
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=${LOG_PATH}

# Resource limits (adjust as needed)
# LimitNOFILE=65536
# MemoryMax=512M

[Install]
WantedBy=multi-user.target
EOF

print_success "Service file created: $SERVICE_FILE"

# Reload systemd and enable service
print_step "Enabling service"
systemctl daemon-reload
systemctl enable "$SERVICE_NAME"
print_success "Service enabled to start on boot"

# Start the service
print_step "Starting service"
systemctl start "$SERVICE_NAME"
sleep 3

if systemctl is-active --quiet "$SERVICE_NAME"; then
    print_success "Service is running"
else
    print_warning "Service may not have started correctly"
    echo "   Check status with: sudo journalctl -u $SERVICE_NAME -f"
fi

# Get service status
SERVICE_STATUS=$(systemctl is-active "$SERVICE_NAME" 2>/dev/null || echo "unknown")

# Summary
echo ""
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}  Installation Complete!${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""
echo "  Service Name:   $SERVICE_NAME"
echo "  Status:         $SERVICE_STATUS"
echo "  Install Path:   $INSTALL_PATH"
echo "  Log Path:       $LOG_PATH"
echo "  Dashboard URL:  http://localhost:5000/hangfire"
echo ""
echo -e "${CYAN}  Useful commands:${NC}"
echo "    sudo systemctl status $SERVICE_NAME"
echo "    sudo systemctl start $SERVICE_NAME"
echo "    sudo systemctl stop $SERVICE_NAME"
echo "    sudo systemctl restart $SERVICE_NAME"
echo "    sudo journalctl -u $SERVICE_NAME -f"
echo ""
echo -e "${CYAN}  To uninstall:${NC}"
echo "    sudo ./install-ubuntu-service.sh --uninstall"
echo ""

# Check if firewall might need configuration
if command -v ufw &> /dev/null; then
    UFW_STATUS=$(ufw status 2>/dev/null | head -1)
    if [[ "$UFW_STATUS" == *"active"* ]]; then
        echo -e "${YELLOW}  Note: UFW firewall is active. You may need to allow port 5000:${NC}"
        echo "    sudo ufw allow 5000/tcp"
        echo ""
    fi
fi
