export const validate = (schema, target = 'body') => (req, res, next) => {
  try {
    const parsed = schema.parse(req[target]);
    req[target] = parsed;
    return next();
  } catch (err) {
    return next(err);
  }
};
