#!/bin/bash
set -e

PROFILE="agentiabox"
ROLE_NAME="lambda-coris-backend"

echo "Creando IAM role para Lambdas de Coris..."

# Trust policy para Lambda
cat > /tmp/trust-policy.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF

# Crear role
if aws iam get-role --role-name $ROLE_NAME --profile $PROFILE 2>/dev/null; then
  echo "✓ Role $ROLE_NAME ya existe"
else
  aws iam create-role \
    --role-name $ROLE_NAME \
    --assume-role-policy-document file:///tmp/trust-policy.json \
    --description "Role para Lambdas del Programa IA Coris" \
    --profile $PROFILE
  echo "✓ Role $ROLE_NAME creado"
fi

# Attach policy
POLICY_NAME="coris-lambda-policy"

if aws iam get-policy --policy-arn arn:aws:iam::010436990493:policy/$POLICY_NAME --profile $PROFILE 2>/dev/null; then
  echo "✓ Policy $POLICY_NAME ya existe, actualizando..."

  # Obtener versión actual
  VERSION=$(aws iam list-policy-versions --policy-arn arn:aws:iam::010436990493:policy/$POLICY_NAME --profile $PROFILE --query 'Versions[?IsDefaultVersion==`true`].VersionId' --output text)

  # Crear nueva versión
  aws iam create-policy-version \
    --policy-arn arn:aws:iam::010436990493:policy/$POLICY_NAME \
    --policy-document file://iam-role-policy.json \
    --set-as-default \
    --profile $PROFILE

  echo "✓ Policy actualizada"
else
  aws iam create-policy \
    --policy-name $POLICY_NAME \
    --policy-document file://iam-role-policy.json \
    --description "Permisos para Lambdas de Coris IA (DynamoDB, SES, S3)" \
    --profile $PROFILE
  echo "✓ Policy $POLICY_NAME creada"
fi

# Attach policy to role
aws iam attach-role-policy \
  --role-name $ROLE_NAME \
  --policy-arn arn:aws:iam::010436990493:policy/$POLICY_NAME \
  --profile $PROFILE 2>/dev/null || echo "✓ Policy ya está attached"

echo ""
echo "✅ IAM role configurado:"
echo "   Role: $ROLE_NAME"
echo "   ARN: arn:aws:iam::010436990493:role/$ROLE_NAME"
echo ""
echo "Siguiente paso: ejecutar ./deploy-all.sh"
