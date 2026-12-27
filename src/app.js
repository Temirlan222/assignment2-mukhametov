import express from 'express';
import booksRouter from './routes/books.routes.js';
import { info } from './controllers/info.controller.js';
import { requestId } from './middleware/requestId.js';
import { logger } from './middleware/logger.js';
import { methodNotAllowed } from './middleware/methodNotAllowed.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());

const info405 = methodNotAllowed('GET');
app.route('/')
  .head(info405)
  .get(info)
  .all(info405);

app.use('/api/books', booksRouter);
app.use(notFound);
app.use(errorHandler);

export default app;
