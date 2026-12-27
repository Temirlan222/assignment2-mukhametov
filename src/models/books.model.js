import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dataDirectory = fileURLToPath(new URL('../../data/', import.meta.url));
const dataFile = join(dataDirectory, 'books.json');
const temporaryFile = join(dataDirectory, 'books.json.tmp');

// Serialize file operations to prevent concurrent updates from losing records.
let pending = Promise.resolve();

async function writeAll(books) {
  await writeFile(temporaryFile, JSON.stringify(books, null, 2) + '\n', 'utf8');
  await rename(temporaryFile, dataFile);
}

async function readAll() {
  try {
    const books = JSON.parse(await readFile(dataFile, 'utf8'));
    if (!Array.isArray(books)) {
      throw new Error('Expected an array in books.json');
    }
    return books;
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
    await mkdir(dataDirectory, { recursive: true });
    await writeAll([]);
    return [];
  }
}

function withBooks(action, save = false) {
  const operation = pending.then(async () => {
    const books = await readAll();
    const result = action(books);
    if (save && result) {
      await writeAll(books);
    }
    return result;
  });

  // Keep the queue usable after a failed operation; callers still receive the error.
  pending = operation.catch(() => {});
  return operation;
}

export async function initialize() {
  await withBooks(() => {});
}

export async function findAll(author) {
  return await withBooks((books) => {
    if (author === undefined) {
      return books;
    }
    return books.filter((book) => book.author.toLowerCase() === author.toLowerCase());
  });
}

export async function findById(id) {
  return await withBooks((books) => books.find((book) => book.id === id) ?? null);
}

export async function create(fields) {
  const now = new Date().toISOString();
  const book = { id: randomUUID(), ...fields, createdAt: now, updatedAt: now };

  return await withBooks((books) => {
    books.push(book);
    return book;
  }, true);
}

export async function update(id, fields, partial) {
  return await withBooks((books) => {
    const index = books.findIndex((book) => book.id === id);
    if (index === -1) {
      return null;
    }

    const current = books[index];
    const updatedAt = new Date().toISOString();
    const updated = partial
      ? { ...current, ...fields, updatedAt }
      : { id, ...fields, createdAt: current.createdAt, updatedAt };

    books[index] = updated;
    return updated;
  }, true);
}

export async function remove(id) {
  return await withBooks((books) => {
    const index = books.findIndex((book) => book.id === id);
    if (index === -1) {
      return false;
    }
    books.splice(index, 1);
    return true;
  }, true);
}

const nonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const rules = {
  title: {
    required: true,
    valid: nonEmptyString,
    message: 'title must be a non-empty string'
  },
  author: {
    required: true,
    valid: nonEmptyString,
    message: 'author must be a non-empty string'
  },
  year: {
    valid: (value) => Number.isInteger(value) && value >= 1450 && value <= new Date().getFullYear(),
    message: 'year must be an integer from 1450 to the current year'
  },
  isRead: {
    valid: (value) => typeof value === 'boolean',
    message: 'isRead must be a boolean'
  }
};

export function validateBook(body, partial = false) {
  const data = {};
  const details = [];

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { data, details: ['Body must be a JSON object'] };
  }

  for (const [name, rule] of Object.entries(rules)) {
    if (!Object.hasOwn(body, name)) {
      if (rule.required && !partial) {
        details.push(`${name} is required`);
      }
    } else if (rule.valid(body[name])) {
      data[name] = body[name];
    } else {
      details.push(rule.message);
    }
  }

  return { data, details };
}
