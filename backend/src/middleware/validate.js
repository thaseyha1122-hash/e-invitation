import ApiError from "../utils/ApiError.js";

export function validate(schema, target = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const details = result.error.errors.map((err) => ({
        path: err.path.join("."),
        message: err.message,
      }));
      return next(new ApiError(400, "Validation failed", details));
    }

    req[target] = result.data;
    return next();
  };
}
