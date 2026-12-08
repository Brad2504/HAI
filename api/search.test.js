import assert from "node:assert/strict";
import test from "node:test";
import { findLinks } from "./search.js";

test("findLinks uses related phrases to surface semantically relevant resources", () => {
  const catalog = [
    {
      title: "Care for Spiritual Caregivers",
      url: "https://example.org/caregiver-care",
      keywords: ["chaplain self-care", "caregiver support"],
    },
    {
      title: "Chaplaincy Training",
      url: "https://example.org/training",
      keywords: ["education", "professional development"],
    },
  ];

  const matches = findLinks(
    "Who looks after people like me?",
    ["chaplain self-care", "caregiver support"],
    catalog,
  );

  assert.deepEqual(
    matches.map(({ url }) => url),
    ["https://example.org/caregiver-care"],
  );
});

test("findLinks returns no results when neither the question nor expansions match", () => {
  const catalog = [
    {
      title: "Chaplaincy Training",
      url: "https://example.org/training",
      keywords: ["education", "professional development"],
    },
  ];

  assert.deepEqual(
    findLinks("What about this?", ["unrelated gardening"], catalog),
    [],
  );
});

test("findLinks preserves direct question-term matches", () => {
  const catalog = [
    {
      title: "Chaplain Self-Care",
      url: "https://example.org/self-care",
      keywords: ["caregiver support"],
    },
  ];

  assert.equal(
    findLinks("chaplain self care", [], catalog)[0].url,
    "https://example.org/self-care",
  );
});
