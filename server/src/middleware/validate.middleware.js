import { ValidationError } from '../utils/AppError.js';

export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      return next(new ValidationError('Invalid request input', result.error.flatten().fieldErrors));
    }

    if (result.data.body) req.body = result.data.body;
    return next();
  };
}

