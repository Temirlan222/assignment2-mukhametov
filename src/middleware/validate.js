export function validate(validator) {
  return (req, res, next) => {
    const partial = req.method === 'PATCH';
    const { data, details } = validator(req.body, partial);

    if (details.length > 0) {
      return res.status(400).json({
        error: { status: 400, message: 'Validation failed', details }
      });
    }

    req.validatedBody = data;
    next();
  };
}
