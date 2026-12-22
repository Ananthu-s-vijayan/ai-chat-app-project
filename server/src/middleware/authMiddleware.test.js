import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import test from "node:test";

import authMiddleware from "./authMiddleware.js";

const secret = "test-only-secret-with-more-than-32-characters";
process.env.JWT_SECRET = secret;

const invokeMiddleware = (authorization) => {
  const req = { get: (name) => name === "authorization" ? authorization : undefined };
  const result = { statusCode: 200, body: null, nextCalled: false };
  const res = {
    status(statusCode) {
      result.statusCode = statusCode;
      return this;
    },
    json(body) {
      result.body = body;
      return this;
    },
  };

  authMiddleware(req, res, () => {
    result.nextCalled = true;
  });
  result.userId = req.userId;
  return result;
};

test("auth middleware requires a bearer token", () => {
  const result = invokeMiddleware(undefined);
  assert.equal(result.statusCode, 401);
  assert.equal(result.body.message, "Authentication required");
});

test("auth middleware rejects expired and malformed-subject tokens", () => {
  const expiredToken = jwt.sign({ sub: "650000000000000000000001" }, secret, { expiresIn: -1 });
  const malformedSubject = jwt.sign({ sub: "not-an-object-id" }, secret);

  for (const token of [expiredToken, malformedSubject]) {
    const result = invokeMiddleware(`Bearer ${token}`);
    assert.equal(result.statusCode, 401);
    assert.equal(result.body.message, "Invalid or expired access token");
  }
});

test("auth middleware attaches the verified token subject", () => {
  const userId = "650000000000000000000001";
  const token = jwt.sign({ sub: userId }, secret, { expiresIn: "1m" });

  const result = invokeMiddleware(`Bearer ${token}`);
  assert.equal(result.nextCalled, true);
  assert.equal(result.userId, userId);
});
