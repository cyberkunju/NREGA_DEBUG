#!/bin/bash

# MGNREGA Report Card - Frontend Deployment Script
# This script builds and deploys the React frontend

set -e  # Exit on any error

echo "=========================================="
echo "MGNREGA Frontend Deployment"
echo "=========================================="
echo ""

# Configuration
FRONTEND_DIR="/var/www/mgnrega-frontend"
SOURCE_DIR="../frontend"
NGINX_CONF_SOURCE="../deployment/nginx.conf"
NGINX_CONF_DEST="/etc/nginx/sites-available/mgnrega"
NGINX_ENABLED="/etc/nginx/sites-enabled/mgnrega"

# Check if source directory exists
if [ ! -d "$SOURCE_DIR" ]; then
    echo "Error: Frontend source directory not found at $SOURCE_DIR"
    exit 1
fi

# Prompt for configuration
echo "Please provide the following configuration:"
read -p "API URL (e.g., https://your-domain.com/api): " REACT_APP_API_URL
read -p "Your domain name (e.g., your-domain.com): " DOMAIN_NAME

echo ""
echo "Step 1: Installing frontend dependencies..."
cd "$SOURCE_DIR"
npm install

echo ""
echo "Step 2: Building React app for production..."
REACT_APP_API_URL="$REACT_APP_API_URL" npm run build

echo ""
echo "Step 3: Copying build files to $FRONTEND_DIR..."
sudo mkdir -p "$FRONTEND_DIR/build"
sudo cp -r "$SOURCE_DIR/build"/* "$FRONTEND_DIR/build/"
sudo chown -R www-data:www-data "$FRONTEND_DIR"

echo ""
echo "Step 4: Configuring Nginx..."
# Copy and update Nginx configuration
sudo cp "$NGINX_CONF_SOURCE" "$NGINX_CONF_DEST"
sudo sed -i "s/your-domain.com/$DOMAIN_NAME/g" "$NGINX_CONF_DEST"

# Create symlink if it doesn't exist
if [ ! -L "$NGINX_ENABLED" ]; then
    sudo ln -s "$NGINX_CONF_DEST" "$NGINX_ENABLED"
    echo "✓ Created Nginx symlink"
else
    echo "✓ Nginx symlink already exists"
fi

# Remove default Nginx site if it exists
if [ -L "/etc/nginx/sites-enabled/default" ]; then
    sudo rm /etc/nginx/sites-enabled/default
    echo "✓ Removed default Nginx site"
fi

echo ""
echo "Step 5: Testing Nginx configuration..."
if sudo nginx -t; then
    echo "✓ Nginx configuration is valid"
else
    echo "✗ Error: Nginx configuration test failed"
    exit 1
fi

echo ""
echo "Step 6: Restarting Nginx..."
sudo systemctl restart nginx

echo ""
echo "Step 7: Verifying deployment..."
sleep 2
if curl -f http://localhost > /dev/null 2>&1; then
    echo "✓ Frontend is accessible"
else
    echo "⚠ Warning: Could not verify frontend accessibility"
fi

echo ""
echo "=========================================="
echo "Frontend Deployment Complete!"
echo "=========================================="
echo ""
echo "Frontend deployed to: $FRONTEND_DIR/build"
echo "Nginx configuration: $NGINX_CONF_DEST"
echo ""
echo "Next steps:"
echo "1. Configure SSL certificate:"
echo "   sudo certbot --nginx -d $DOMAIN_NAME"
echo ""
echo "2. Test your site:"
echo "   http://$DOMAIN_NAME (will redirect to HTTPS after SSL setup)"
echo ""
echo "3. Monitor Nginx logs:"
echo "   sudo tail -f /var/log/nginx/mgnrega-access.log"
echo "   sudo tail -f /var/log/nginx/mgnrega-error.log"
echo ""
echo "Useful commands:"
echo "  - Restart Nginx: sudo systemctl restart nginx"
echo "  - Test Nginx config: sudo nginx -t"
echo "  - View Nginx status: sudo systemctl status nginx"
echo ""
