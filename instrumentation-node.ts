export async function register() {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
  if (!token || !host) {
    if (process.env.NODE_ENV !== 'production') {
      const missing = !token ? 'NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN' : 'NEXT_PUBLIC_POSTHOG_HOST';
      console.warn(`${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`);
    }
    return;
  }

  try {
    const [
      { BatchLogRecordProcessor, LoggerProvider },
      { OTLPLogExporter },
      { resourceFromAttributes },
      { SeverityNumber },
    ] = await Promise.all([
      import('@opentelemetry/sdk-logs'),
      import('@opentelemetry/exporter-logs-otlp-http'),
      import('@opentelemetry/resources'),
      import('@opentelemetry/api-logs'),
    ]);

    const exporter = new OTLPLogExporter({
      url: new URL('/i/v1/logs', host).href,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      timeoutMillis: 2000,
    });
    const provider = new LoggerProvider({
      resource: resourceFromAttributes({ 'service.name': 'dev-events-nextjs' }),
      processors: [new BatchLogRecordProcessor({ exporter, exportTimeoutMillis: 2000 })],
    });
    process.once('beforeExit', () => {
      void provider.shutdown().catch(() => {});
    });

    provider.getLogger('dev-events-nextjs.posthog').emit({
      severityNumber: SeverityNumber.INFO,
      severityText: 'INFO',
      body: 'Dev Events Node runtime initialized',
    });
  } catch {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('PostHog Logs could not initialize. The app will continue without log export.');
    }
  }
}
