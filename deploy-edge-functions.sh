#!/bin/bash

# Edge Functions Deployment Script
# This script deploys all 7 Provider Connections Edge Functions to Supabase

set -e  # Exit on error

echo "=========================================="
echo "Provider Connections Edge Functions Deploy"
echo "=========================================="
echo ""

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI not found. Install with: npm install -g supabase"
    exit 1
fi

echo "✅ Supabase CLI found"
echo ""

# Check if logged in
if ! supabase status &> /dev/null; then
    echo "⚠️  Not logged in to Supabase. Logging in..."
    supabase login
fi

echo "✅ Logged in to Supabase"
echo ""

# List of functions to deploy
FUNCTIONS=(
    "oauth-init"
    "oauth-callback"
    "validate-api-key"
    "refresh-token"
    "test-connection"
    "revoke-connection"
    "execute-provider-request"
)

echo "📦 Deploying ${#FUNCTIONS[@]} Edge Functions..."
echo ""

# Deploy each function
for func in "${FUNCTIONS[@]}"; do
    echo "----------------------------------------"
    echo "Deploying: $func"
    echo "----------------------------------------"
    
    if supabase functions deploy "$func"; then
        echo "✅ Successfully deployed: $func"
    else
        echo "❌ Failed to deploy: $func"
        echo "Continuing with next function..."
    fi
    
    echo ""
done

echo "=========================================="
echo "Deployment Complete!"
echo "=========================================="
echo ""

# Verify deployment
echo "Verifying deployment..."
echo ""

if supabase functions list; then
    echo ""
    echo "✅ All functions listed successfully"
else
    echo "⚠️  Could not list functions. Check Supabase Dashboard."
fi

echo ""
echo "Next steps:"
echo "1. Check Supabase Dashboard → Edge Functions to verify all functions are active"
echo "2. Test functions using the examples in EDGE_FUNCTIONS_DEPLOYMENT.md"
echo "3. Monitor logs in Supabase Dashboard → Logs → Edge Functions"
echo ""
echo "Documentation: EDGE_FUNCTIONS_DEPLOYMENT.md"
echo ""
