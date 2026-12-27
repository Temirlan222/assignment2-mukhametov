import express from 'express';
import * as controller from '../controllers/books.controller.js';
import { validate } from '../middleware/validate.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';
import { validateBook } from '../models/books.model.js';

const router = express.Router();
const validateBody = validate(validateBook);
const collection405 = methodNotAllowed('GET', 'POST');
const record405 = methodNotAllowed('GET', 'PUT', 'PATCH', 'DELETE');

router.route('/')
  .head(collection405)
  .get(controller.list)
  .post(validateBody, controller.create)
  .all(collection405);

router.route('/:id')
  .head(record405)
  .get(controller.get)
  .put(validateBody, controller.update)
  .patch(validateBody, controller.update)
  .delete(controller.remove)
  .all(record405);

export default router;
