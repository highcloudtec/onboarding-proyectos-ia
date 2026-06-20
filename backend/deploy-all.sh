#!/bin/bash
set -e

PROFILE="agentiabox"
REGION="us-east-1"

echo "========================================="
echo "Coris IA Program - Deploy Completo"
echo "========================================="
echo ""

# 1. Crear tablas DynamoDB y bucket S3
echo "📦 [1/6] Creando tablas DynamoDB y bucket S3..."
aws cloudformation deploy \
  --template-file cloudformation-tables.yaml \
  --stack-name coris-ia-infrastructure \
  --profile $PROFILE \
  --region $REGION \
  --no-fail-on-empty-changeset

echo "✓ Infraestructura creada"
echo ""

# 2. Deploy Lambda: send-code
echo "📤 [2/6] Deploying Lambda: coris-send-access-code..."
cd send-code
npm install --production --silent
zip -rq lambda.zip index.mjs node_modules package.json

# Crear/actualizar función
if aws lambda get-function --function-name coris-send-access-code --profile $PROFILE --region $REGION 2>/dev/null; then
  aws lambda update-function-code \
    --function-name coris-send-access-code \
    --zip-file fileb://lambda.zip \
    --profile $PROFILE \
    --region $REGION --output text --query 'FunctionArn'
else
  aws lambda create-function \
    --function-name coris-send-access-code \
    --runtime nodejs22.x \
    --handler index.handler \
    --role arn:aws:iam::010436990493:role/lambda-coris-backend \
    --zip-file fileb://lambda.zip \
    --timeout 15 \
    --memory-size 256 \
    --profile $PROFILE \
    --region $REGION --output text --query 'FunctionArn'
fi

rm lambda.zip
cd ..
echo "✓ coris-send-access-code deployed"
echo ""

# 3. Deploy Lambda: verify-code
echo "🔐 [3/6] Deploying Lambda: coris-verify-access-code..."
cd verify-code
npm install --production --silent
zip -rq lambda.zip index.mjs node_modules package.json

if aws lambda get-function --function-name coris-verify-access-code --profile $PROFILE --region $REGION 2>/dev/null; then
  aws lambda update-function-code \
    --function-name coris-verify-access-code \
    --zip-file fileb://lambda.zip \
    --profile $PROFILE \
    --region $REGION --output text --query 'FunctionArn'
else
  aws lambda create-function \
    --function-name coris-verify-access-code \
    --runtime nodejs22.x \
    --handler index.handler \
    --role arn:aws:iam::010436990493:role/lambda-coris-backend \
    --zip-file fileb://lambda.zip \
    --timeout 15 \
    --memory-size 256 \
    --profile $PROFILE \
    --region $REGION --output text --query 'FunctionArn'
fi

rm lambda.zip
cd ..
echo "✓ coris-verify-access-code deployed"
echo ""

# 4. Deploy Lambda: log-access
echo "📊 [4/6] Deploying Lambda: coris-log-access..."
cd log-access
npm install --production --silent
zip -rq lambda.zip index.mjs node_modules package.json

if aws lambda get-function --function-name coris-log-access --profile $PROFILE --region $REGION 2>/dev/null; then
  aws lambda update-function-code \
    --function-name coris-log-access \
    --zip-file fileb://lambda.zip \
    --profile $PROFILE \
    --region $REGION --output text --query 'FunctionArn'
else
  aws lambda create-function \
    --function-name coris-log-access \
    --runtime nodejs22.x \
    --handler index.handler \
    --role arn:aws:iam::010436990493:role/lambda-coris-backend \
    --zip-file fileb://lambda.zip \
    --timeout 10 \
    --memory-size 128 \
    --profile $PROFILE \
    --region $REGION --output text --query 'FunctionArn'
fi

rm lambda.zip
cd ..
echo "✓ coris-log-access deployed"
echo ""

# 5. Deploy Lambda: save-acceptance
echo "📝 [5/6] Deploying Lambda: coris-save-acceptance..."
cd save-acceptance
npm install --production --silent
zip -rq lambda.zip index.mjs node_modules package.json

if aws lambda get-function --function-name coris-save-acceptance --profile $PROFILE --region $REGION 2>/dev/null; then
  aws lambda update-function-code \
    --function-name coris-save-acceptance \
    --zip-file fileb://lambda.zip \
    --profile $PROFILE \
    --region $REGION --output text --query 'FunctionArn'
else
  aws lambda create-function \
    --function-name coris-save-acceptance \
    --runtime nodejs22.x \
    --handler index.handler \
    --role arn:aws:iam::010436990493:role/lambda-coris-backend \
    --zip-file fileb://lambda.zip \
    --timeout 20 \
    --memory-size 512 \
    --profile $PROFILE \
    --region $REGION --output text --query 'FunctionArn'
fi

rm lambda.zip
cd ..
echo "✓ coris-save-acceptance deployed"
echo ""

# 6. Configurar CORS en todas las Lambdas
echo "🌐 [6/6] Configurando CORS..."
for func in coris-send-access-code coris-verify-access-code coris-log-access coris-save-acceptance; do
  aws lambda add-permission \
    --function-name $func \
    --statement-id AllowCORS \
    --action lambda:InvokeFunctionUrl \
    --principal "*" \
    --profile $PROFILE \
    --region $REGION 2>/dev/null || echo "  Permission already exists for $func"
done

echo ""
echo "========================================="
echo "✅ Deploy completo"
echo "========================================="
echo ""
echo "Lambdas creadas:"
echo "  • coris-send-access-code"
echo "  • coris-verify-access-code"
echo "  • coris-log-access"
echo "  • coris-save-acceptance"
echo ""
echo "Tablas DynamoDB:"
echo "  • coris-access-codes"
echo "  • coris-sessions"
echo "  • coris-access-logs"
echo "  • coris-acceptances"
echo ""
echo "S3 Bucket:"
echo "  • coris-legal-signatures (encriptado)"
echo ""
echo "Siguiente paso:"
echo "  1. Crear IAM role 'lambda-coris-backend' con permisos DynamoDB, SES, S3"
echo "  2. Configurar API Gateway o Function URLs"
echo "  3. Integrar con Next.js frontend"
echo ""
