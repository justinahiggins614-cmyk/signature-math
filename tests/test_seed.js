/* Node tests: seed v1 vector, 32 encoders, Base64 packed roundtrip,
   AI intent prompts, generator interface, stress/privacy. Run: node tests/test_seed.js */
const assert = require("assert");
const fs = require("fs");
const S = require("../v2/seed.js");
const canonical = JSON.parse(fs.readFileSync(__dirname + "/../data/signature-bitstring.json", "utf8")).bitstring;

// Canonical source + seed v1 vector (computed, cross-checked vs SHA-256 "abc")
assert.strictEqual(S.CANONICAL_BITSTRING, canonical);
assert.strictEqual(canonical.length, 144);
assert.strictEqual((canonical.match(/1/g) || []).length, 13);
assert.strictEqual(S.sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
assert.strictEqual(S.seedV1(canonical), "48bfd280787c175063a72202de2f3d8a8c5812a36a2f05b71f1c4390fbc593a2");
assert.strictEqual(S.seedV1("0".repeat(144)) === S.seedV1(canonical), false);

// 32 encoders: real computed, pairwise distinct, not the bare bitstring appended
assert.strictEqual(S.CONVERSION_NAMES.length, 32);
const all = S.convertAll(canonical);
assert.strictEqual(new Set(Object.values(all)).size, 32, "encoder outputs must be distinct");
for (const [name, out] of Object.entries(all)) {
  assert.ok(out.length > 10, name + " output too short");
  assert.notStrictEqual(out.trim(), canonical, name + " must compute, not echo");
}
// Spot exact values
assert.ok(all["Hexadecimal (Base-16)"].includes("00000000000001c3d8220440000000000000"));
assert.ok(all["Decimal (Base-10)"].includes("546246203302040881944592384"));
assert.ok(all["Base64"].includes("AAAAAAAAAcPYIgRAAAAAAAAA"));
assert.ok(all["DNA-Style Quaternary"].includes("CTAATTCGAAGAGAACAC"));
assert.ok(all["Run-Length Encoding (RLE)"].includes("0x55 1x3"));
assert.ok(all["Gray-to-Binary Round-Trip"].includes("identical to input: true"));

// Base64 packed: 144 bits -> 18 bytes -> 24 chars, roundtrip exact
const packed = S.base64EncodeBytes(S.bytesOf(canonical));
assert.strictEqual(S.bytesOf(canonical).length, 18);
assert.strictEqual(packed.length, 24);
assert.strictEqual(S.base64DecodeToBits(packed), canonical);
// Legacy btoa(bitstring) would be 192 chars — packed form must not be that
assert.notStrictEqual(packed.length, 192);

// AI intent prompts (before keyword overlap)
const hex = S.answerIntent("convert signature to hex");
assert.ok(hex.includes("00000000000001c3d8220440000000000000") && hex.includes("not Color Hex"));
const legal = S.answerIntent("what is a legal signature");
assert.ok(/intent to sign or authenticate/.test(legal) && /not legal advice/.test(legal));
const identity = S.answerIntent("can my signature prove identity");
assert.ok(identity.startsWith("No") && /does not by itself prove who/.test(identity));
assert.strictEqual(S.answerIntent("what is the weather on mars"), null);
assert.ok(S.UNMATCHED.includes("not in my database"));

// Generator interface generate(input, seed, options) -> artifact+tests+status
const g = S.generate(canonical, "SIGNATURE-ONE", { conversion: "Base64", depth: 2 });
assert.strictEqual(g.status, "tested");
assert.ok(g.tests.every(t => t.pass));
assert.strictEqual(g.artifact.seed, S.seedV1(canonical));
assert.ok(g.artifact.output.includes("AAAAAAAAAcPYIgRAAAAAAAAA"));
assert.strictEqual(g.artifact.children[0].label, "generated-recursive-depth-2");
assert.strictEqual(g.artifact.children[0].children[0].label, "generated-recursive-depth-1");
// Measured (non-canonical) bitstring recomputes seed + conversions
const measured = "1" + canonical.slice(1);
const gm = S.generate(measured, "measured", {});
assert.notStrictEqual(gm.artifact.seed, g.artifact.seed);
assert.strictEqual(gm.artifact.ones, 14);

// Legacy derivations exist but are separate from seed v1
assert.strictEqual(S.legacyFnvPattern("Signature", 48).length, 48);
assert.strictEqual(S.legacyShaTruncatePattern("SIGNATURE-ONE", 144).length, 144);

// Stress / adversarial / privacy
assert.throws(() => S.generate("not-bits", "x", {}));
assert.throws(() => S.convert("Nope", canonical));
assert.strictEqual(S.answerIntent(""), null);
assert.strictEqual(S.answerIntent("x".repeat(5000)), null);
assert.ok(!S.scrubSecrets("api_key=sk-abcdefghijklmnop password=hunter2").includes("hunter2"));
assert.ok(!S.generate(canonical, "token=supersecretvalue", {}).artifact.seedLabel.includes("supersecretvalue"));
const t0 = Date.now(); S.convertAll(canonical);
assert.ok(Date.now() - t0 < 1000, "convertAll must stay fast");

console.log("seed/conversion/AI/generator tests PASS (32 encoders distinct, seed v1 vector, Base64 18B->24ch roundtrip)");
