import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSecretSantaAssignments } from "./secret-santa";

test("amigo secreto inclui professor e alunos uma vez, sem alguém tirar a si mesmo", () => {
  const participants = ["teacher", "a", "b", "c", "d"];
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const entries = buildSecretSantaAssignments(participants);
    assert.deepEqual(new Set(entries.map(entry => entry.giverId)), new Set(participants));
    assert.deepEqual(new Set(entries.map(entry => entry.recipientId)), new Set(participants));
    assert.equal(new Set(entries.map(entry => entry.code)).size, participants.length);
    assert.ok(entries.every(entry => entry.giverId !== entry.recipientId && /^\d{4}$/.test(entry.code)));
    assert.ok(entries.some(entry => entry.recipientId === "teacher" && entry.giverId !== "teacher"));
  }
});

test("participantes duplicados e sorteio pequeno são rejeitados", () => {
  assert.throws(() => buildSecretSantaAssignments(["teacher", "a"]));
  assert.throws(() => buildSecretSantaAssignments(["teacher", "a", "a"]));
});

test("novos códigos não reutilizam os anteriores", () => {
  const participants = ["teacher", "a", "b"];
  const first = buildSecretSantaAssignments(participants);
  const forbidden = new Set(first.map(entry => entry.code));
  const second = buildSecretSantaAssignments(participants, forbidden);
  assert.ok(second.every(entry => !forbidden.has(entry.code)));
});

test("refazer sem trocar códigos preserva os alunos existentes e cria código para novo aluno", () => {
  const first = buildSecretSantaAssignments(["teacher", "a", "b"]);
  const previousCodes = new Map(first.map(entry => [entry.giverId, entry.code]));
  const second = buildSecretSantaAssignments(["teacher", "a", "c"], new Set(previousCodes.values()), previousCodes);
  assert.equal(second.find(entry => entry.giverId === "a")?.code, previousCodes.get("a"));
  assert.equal(second.find(entry => entry.giverId === "teacher")?.code, previousCodes.get("teacher"));
  assert.ok(second.find(entry => entry.giverId === "c")?.code);
  assert.ok(!new Set(previousCodes.values()).has(second.find(entry => entry.giverId === "c")!.code));
  assert.equal(new Set(second.map(entry => entry.code)).size, second.length);
  assert.deepEqual(new Set(second.map(entry => entry.recipientId)), new Set(["teacher", "a", "c"]));
});
