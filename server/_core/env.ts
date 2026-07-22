// AFYA environment config (self-hosted; Manus/Forge replaced with your own providers).
export const ENV = {
  appId: process.env.VITE_APP_ID ?? "afya",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  isProduction: process.env.NODE_ENV === "production",

  // LLM — defaults to Anthropic Claude via its OpenAI-compatible endpoint.
  // Set LLM_API_KEY to your Anthropic API key (sk-ant-...). Override URL/model to use another provider.
  llmApiUrl: process.env.LLM_API_URL ?? "https://api.anthropic.com",
  llmApiKey: process.env.LLM_API_KEY ?? process.env.ANTHROPIC_API_KEY ?? process.env.OPENAI_API_KEY ?? "",
  llmModel: process.env.LLM_MODEL ?? "claude-sonnet-4-5",

  // Google Maps (optional; set to enable map/geocoding features).
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY ?? "",

  // Object storage (optional S3 / DigitalOcean Spaces; set to enable uploads).
  s3Endpoint: process.env.S3_ENDPOINT ?? "",
  s3Region: process.env.S3_REGION ?? "us-east-1",
  s3Bucket: process.env.S3_BUCKET ?? "",
  s3AccessKey: process.env.S3_ACCESS_KEY ?? "",
  s3SecretKey: process.env.S3_SECRET_KEY ?? "",

  // legacy fields kept so old imports don't break (unused once migration completes)
  oAuthServerUrl: "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  forgeApiUrl: process.env.LLM_API_URL ?? "https://api.openai.com",
  forgeApiKey: process.env.LLM_API_KEY ?? process.env.OPENAI_API_KEY ?? "",
};
