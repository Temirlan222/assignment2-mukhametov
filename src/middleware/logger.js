export function logger(req, res, next) {
  const started = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - started;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.id.slice(0, 8)} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
  });

  next();
}
