import assert from "node:assert/strict";
import { test } from "node:test";
import { earnedPoints,quizXp,suggestedSeconds } from "./maker-quiz-rules";
test("pontuação e conversão de XP truncam somente depois da soma",()=>{assert.equal(earnedPoints(900,300,0,20000),1200);assert.equal(earnedPoints(900,300,10000,20000),1050);assert.equal(earnedPoints(900,300,20000,20000),900);assert.equal(quizXp(1050),11);assert.equal(quizXp(89),0);});
test("tempo sugerido respeita limite de 40 segundos",()=>{assert.equal(suggestedSeconds("A",["B","C"]),10);assert.equal(suggestedSeconds("x".repeat(1000),[]),40);});
