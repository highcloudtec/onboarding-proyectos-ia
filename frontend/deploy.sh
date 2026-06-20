#!/bin/bash
set -e

echo "🚀 Iniciando deploy de Coris Portal..."
echo ""

# Generar timestamp único
VERSION=$(date +%Y%m%d%H%M%S)
echo "📦 Version: $VERSION"

# Reemplazar placeholder de versión en index.html
sed "s/\?v=[0-9-]*/\?v=$VERSION/g" index.html > index-deploy.html

# Deploy a S3
echo ""
echo "☁️  Subiendo archivos a S3..."

# Subir archivos de app (CSS, JSON, etc - no JSX)
aws s3 sync app/ s3://coris.agentiabox.com/app/ \
  --profile agentiabox \
  --cache-control "public, max-age=31536000, immutable" \
  --exclude "*.jsx"

# Subir legal.json sin cache
aws s3 cp app/legal.json s3://coris.agentiabox.com/app/legal.json \
  --profile agentiabox \
  --cache-control "no-cache, no-store, must-revalidate" \
  --content-type "application/json"

# Subir JSX con no-cache forzado (eliminar y resubir para asegurar headers)
aws s3 rm s3://coris.agentiabox.com/app/ --recursive --exclude "*" --include "*.jsx" --profile agentiabox
aws s3 sync app/ s3://coris.agentiabox.com/app/ \
  --profile agentiabox \
  --cache-control "no-cache, no-store, must-revalidate, max-age=0" \
  --content-type "text/babel" \
  --metadata-directive REPLACE \
  --exclude "*" --include "*.jsx"

# Subir assets
aws s3 sync assets/ s3://coris.agentiabox.com/assets/ \
  --profile agentiabox \
  --cache-control "public, max-age=31536000, immutable"

# Subir lib
aws s3 sync lib/ s3://coris.agentiabox.com/lib/ \
  --profile agentiabox \
  --cache-control "public, max-age=31536000, immutable"

# Service Worker con no-cache
aws s3 cp sw.js s3://coris.agentiabox.com/sw.js \
  --profile agentiabox \
  --content-type "application/javascript" \
  --cache-control "no-cache, no-store, must-revalidate, max-age=0" \
  --metadata-directive REPLACE

# index.html con cache-control agresivo de no-cache
aws s3 cp index-deploy.html s3://coris.agentiabox.com/index.html \
  --profile agentiabox \
  --content-type "text/html; charset=utf-8" \
  --cache-control "no-cache, no-store, must-revalidate, proxy-revalidate, max-age=0" \
  --metadata-directive REPLACE

# Limpiar archivo temporal
rm index-deploy.html

# Invalidar CloudFront
echo ""
echo "🔄 Invalidando cache de CloudFront..."
aws cloudfront create-invalidation \
  --distribution-id EDKPNWMKZ997J \
  --paths "/*" \
  --profile agentiabox \
  --query 'Invalidation.{Status:Status,Id:Id}' \
  --output json

echo ""
echo "✅ Deploy completado exitosamente!"
echo "📌 Version: $VERSION"
echo ""
echo "🌐 Portal disponible en: https://coris.agentiabox.com"
echo ""
