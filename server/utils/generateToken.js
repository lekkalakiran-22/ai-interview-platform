const jwt = require("jsonwebtoken");

/**
 * Generates a signed JWT token from an object payload or user ID string.
 */
const generateToken = (idOrPayload, expiresIn = "7d") => {
  const payload =
    idOrPayload && typeof idOrPayload === "object" && !idOrPayload._bsontype
      ? idOrPayload
      : { id: idOrPayload };

  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};

module.exports = generateToken;