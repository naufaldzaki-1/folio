import { strict as assert } from "node:assert";
import { test } from "node:test";
import { validateEmail, validateName, validatePassword } from "../src/lib/validation";

test("valid emails pass validation", () => {
  const valid = [
    "user@gmail.com",
    "john.doe@polines.ac.id",
    "name+tag@company.co.id",
    "admin@folio.org",
  ];
  for (const email of valid) {
    const res = validateEmail(email);
    assert.equal(res.valid, true, `Expected ${email} to be valid`);
  }
});

test("invalid and dummy emails are rejected", () => {
  const invalid = [
    "",
    "asal",
    "user@",
    "@domain.com",
    "user@domain",
    "user@asal.com",
    "test@fake.com",
    "user@dummy.com",
  ];
  for (const email of invalid) {
    const res = validateEmail(email);
    assert.equal(res.valid, false, `Expected ${email} to be rejected`);
  }
});

test("name validation checks minimum length and letter existence", () => {
  assert.equal(validateName("A").valid, false);
  assert.equal(validateName("1234").valid, false);
  assert.equal(validateName("Naufal Dzaki").valid, true);
});

test("password validation requires min 8 chars, 1 uppercase, and 1 symbol with specific error", () => {
  const shortOnly = validatePassword("Ab!123");
  assert.equal(shortOnly.valid, false);
  assert.match(shortOnly.error ?? "", /minimal 8 karakter/);

  const noUpper = validatePassword("password!1");
  assert.equal(noUpper.valid, false);
  assert.match(noUpper.error ?? "", /huruf besar/);

  const noSymbol = validatePassword("Password12");
  assert.equal(noSymbol.valid, false);
  assert.match(noSymbol.error ?? "", /simbol/);

  const missingBoth = validatePassword("password12");
  assert.equal(missingBoth.valid, false);
  assert.match(missingBoth.error ?? "", /huruf besar/);
  assert.match(missingBoth.error ?? "", /simbol/);

  assert.equal(validatePassword("Folio@2026").valid, true);
});
