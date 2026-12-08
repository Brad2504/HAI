import assert from "node:assert/strict";
import test from "node:test";
import {
  findCandidateLinks,
  validateSelectedIds,
} from "./search.js";

test("findCandidateLinks uses related phrases to surface relevant candidates", () => {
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

  const matches = findCandidateLinks(
    "Who looks after people like me?",
    ["chaplain self-care", "caregiver support"],
    catalog,
  );

  assert.deepEqual(
    matches.map(({ id, url }) => ({ id, url })),
    [
      {
        id: "resource-0",
        url: "https://example.org/caregiver-care",
      },
    ],
  );
});

test("validateSelectedIds returns only catalog candidates in model-selected order", () => {
  const candidates = [
    {
      id: "resource-0",
      title: "Care for Spiritual Caregivers",
      url: "https://example.org/caregiver-care",
      keywords: ["chaplain self-care"],
    },
    {
      id: "resource-1",
      title: "Chaplaincy Training",
      url: "https://example.org/training",
      keywords: ["education"],
    },
  ];

  const matches = validateSelectedIds(
    { selectedIds: ["resource-1", "resource-0"] },
    candidates,
  );

  assert.deepEqual(
    matches.map(({ url }) => url),
    [
      "https://example.org/training",
      "https://example.org/caregiver-care",
    ],
  );
});

test("validateSelectedIds rejects unknown, duplicate, or excessive IDs", () => {
  const candidates = [
    {
      id: "resource-0",
      title: "Chaplaincy Training",
      url: "https://example.org/training",
      keywords: ["education"],
    },
    {
      id: "resource-1",
      title: "Resource two",
      url: "https://example.org/two",
      keywords: ["support"],
    },
    {
      id: "resource-2",
      title: "Resource three",
      url: "https://example.org/three",
      keywords: ["support"],
    },
    {
      id: "resource-3",
      title: "Resource four",
      url: "https://example.org/four",
      keywords: ["support"],
    },
  ];

  assert.throws(
    () => validateSelectedIds({ selectedIds: ["unknown"] }, candidates),
    /invalid resource IDs/,
  );
  assert.throws(
    () =>
      validateSelectedIds(
        { selectedIds: ["resource-0", "resource-0"] },
        candidates,
      ),
    /invalid resource IDs/,
  );
  assert.throws(
    () =>
      validateSelectedIds(
        {
          selectedIds: [
            "resource-0",
            "resource-1",
            "resource-2",
            "resource-3",
          ],
        },
        candidates,
      ),
    /invalid resource IDs/,
  );
});

test("findCandidateLinks caps model candidates at 25", () => {
  const catalog = Array.from({ length: 30 }, (_, index) => ({
    title: `Resource ${index}`,
    url: `https://example.org/${index}`,
    keywords: ["care"],
  }));

  const candidates = findCandidateLinks("care", [], catalog);

  assert.equal(candidates.length, 25);
  assert.equal(candidates[24].id, "resource-24");
});

test("findCandidateLinks returns no candidates when nothing matches", () => {
  const catalog = [
    {
      title: "Chaplaincy Training",
      url: "https://example.org/training",
      keywords: ["education", "professional development"],
    },
  ];

  assert.deepEqual(
    findCandidateLinks("What about this?", ["unrelated gardening"], catalog),
    [],
  );
});
