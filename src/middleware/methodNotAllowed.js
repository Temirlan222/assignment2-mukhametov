export function methodNotAllowed(...methods) {
  return (req, res) => {
    res.set('Allow', methods.join(', '));
    return res.status(405).json({
      error: { status: 405, message: 'Method not allowed' }
    });
  };
}
