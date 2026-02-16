/**
 * Environment variable validation.
 * Import this in layout.tsx or instrumentation.ts to validate at startup.
 */

interface EnvConfig {
  key: string;
  required: boolean;
  placeholder?: string;
}

const ENV_VARS: EnvConfig[] = [
  { key: "NEXT_PUBLIC_SUPABASE_URL", required: true, placeholder: "your_supabase_url" },
  { key: "NEXT_PUBLIC_SUPABASE_ANON_KEY", required: true, placeholder: "your_supabase_anon_key" },
  { key: "TMDB_API_KEY", required: true, placeholder: "your_tmdb_api_key_here" },
  { key: "OPENAI_API_KEY", required: false, placeholder: "your_openai_key_here" },
  { key: "NEXT_PUBLIC_SITE_URL", required: false },
];

export function validateEnv(): { valid: boolean; missing: string[]; warnings: string[] } {
  const missing: string[] = [];
  const warnings: string[] = [];

  for (const env of ENV_VARS) {
    const value = process.env[env.key];
    const isPlaceholder = env.placeholder && value === env.placeholder;

    if (!value || isPlaceholder) {
      if (env.required) {
        missing.push(env.key);
      } else {
        warnings.push(`${env.key} not set — some features will be disabled`);
      }
    }
  }

  if (missing.length > 0) {
    console.error(`[AniMoShow] Missing required environment variables:\n${missing.map((k) => `  - ${k}`).join("\n")}`);
  }

  if (warnings.length > 0) {
    console.warn(`[AniMoShow] Optional environment warnings:\n${warnings.map((w) => `  - ${w}`).join("\n")}`);
  }

  return { valid: missing.length === 0, missing, warnings };
}
