import assert from "node:assert/strict";
import test from "node:test";

import { loginSchema, registerSchema } from "./authSchema.js";

test("registration validates fields and normalizes email", () => {
  const result = registerSchema.safeParse({
    name: "  Ada Lovelace  ",
    email: " ADA@EXAMPLE.COM ",
    password: "correct horse battery staple",
  });

  assert.equal(result.success, true);
  assert.deepEqual(result.data, {
    name: "Ada Lovelace",
    email: "ada@example.com",
    password: "correct horse battery staple",
  });
});

test("registration rejects a short password and oversized UTF-8 password", () => {
  assert.equal(
    registerSchema.safeParse({ name: "Ada", email: "ada@example.com", password: "short" }).success,
    false,
  );
  assert.equal(
    registerSchema.safeParse({ name: "Ada", email: "ada@example.com", password: "😀".repeat(20) }).success,
    false,
  );
});

test("login rejects malformed email and empty password", () => {
  assert.equal(loginSchema.safeParse({ email: "nope", password: "x" }).success, false);
  assert.equal(loginSchema.safeParse({ email: "ada@example.com", password: "" }).success, false);
});
