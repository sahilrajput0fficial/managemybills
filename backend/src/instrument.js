import * as Sentry from "@sentry/node"

Sentry.init({
  dsn: "https://e990cefaf1c867b18ae49d6654393218@o4511150562607104.ingest.us.sentry.io/4511150564835328",
  // Setting this option to true will send default PII data to Sentry.
  // For example, automatic IP address collection on events
  sendDefaultPii: true,
});