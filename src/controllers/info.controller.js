export function info(req, res) {
  return res.status(200).json({
    fullName: 'Temirlan Mukhametov',
    group: 'SE-2532',
    variant: 1,
    resource: 'books',
    endpoints: [
      'GET /',
      'GET /api/books',
      'GET /api/books/:id',
      'POST /api/books',
      'PUT /api/books/:id',
      'PATCH /api/books/:id',
      'DELETE /api/books/:id'
    ]
  });
}
