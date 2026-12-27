import * as books from '../models/books.model.js';

function bookNotFound(res) {
  return res.status(404).json({
    error: { status: 404, message: 'Book not found' }
  });
}

export async function list(req, res) {
  const author = Array.isArray(req.query.author) ? req.query.author[0] : req.query.author;
  const data = await books.findAll(author);
  return res.status(200).json({ count: data.length, data });
}

export async function get(req, res) {
  const data = await books.findById(req.params.id);
  if (!data) {
    return bookNotFound(res);
  }
  return res.status(200).json({ data });
}

export async function create(req, res) {
  const data = await books.create(req.validatedBody);
  res.set('Location', `/api/books/${data.id}`);
  return res.status(201).json({ data });
}

export async function update(req, res) {
  const partial = req.method === 'PATCH';
  const data = await books.update(req.params.id, req.validatedBody, partial);
  if (!data) {
    return bookNotFound(res);
  }
  return res.status(200).json({ data });
}

export async function remove(req, res) {
  const removed = await books.remove(req.params.id);
  if (!removed) {
    return bookNotFound(res);
  }
  return res.status(204).end();
}
