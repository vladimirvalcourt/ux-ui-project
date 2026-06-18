-- Migration 003: Seed provider definitions
-- This migration populates the provider_definitions table with supported AI providers

INSERT INTO provider_definitions (id, name, logo_url, auth_mode, oauth_config, capabilities, is_active)
VALUES
(
  'openai',
  'OpenAI',
  'https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/openai.svg',
  'oauth',
  jsonb_build_object(
    'client_id_env', 'OPENAI_CLIENT_ID',
    'client_secret_env', 'OPENAI_CLIENT_SECRET',
    'authorization_endpoint', 'https://platform.openai.com/oauth/authorize',
    'token_endpoint', 'https://api.openai.com/v1/oauth/token',
    'scopes', ARRAY['model.request', 'organization.read']
  ),
  jsonb_build_object(
    'models', ARRAY['gpt-4-vision-preview', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    'max_context_length', 128000,
    'supports_vision', true,
    'supports_streaming', true
  ),
  true
),
(
  'anthropic',
  'Anthropic',
  'https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/anthropic.svg',
  'api_key',
  NULL,
  jsonb_build_object(
    'models', ARRAY['claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'],
    'max_context_length', 200000,
    'supports_vision', true,
    'supports_streaming', true
  ),
  true
),
(
  'google',
  'Google AI',
  'https://cdn.jsdelivr.net/gh/simple-icons/simple-icons/icons/google.svg',
  'oauth',
  jsonb_build_object(
    'client_id_env', 'GOOGLE_CLIENT_ID',
    'client_secret_env', 'GOOGLE_CLIENT_SECRET',
    'authorization_endpoint', 'https://accounts.google.com/o/oauth2/v2/auth',
    'token_endpoint', 'https://oauth2.googleapis.com/token',
    'scopes', ARRAY['https://www.googleapis.com/auth/generative-language']
  ),
  jsonb_build_object(
    'models', ARRAY['gemini-pro-vision', 'gemini-pro', 'gemini-ultra'],
    'max_context_length', 1000000,
    'supports_vision', true,
    'supports_streaming', true
  ),
  true
);

COMMENT ON TABLE provider_definitions IS 'Initial seed data for supported AI providers';
