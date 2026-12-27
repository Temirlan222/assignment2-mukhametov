import app from './app.js';
import { initialize } from './models/books.model.js';

const port = Number(process.env.PORT ?? 3000);

try {
  await initialize();
} catch (error) {
  console.error('Could not initialize book storage:', error.stack ?? error);
}

const server = app.listen(port, () => {
  console.log(`Listening on http://localhost:${server.address().port}`);
});
