const assert = require("node:assert/strict");
const createCore = require("../web/core.js");

async function main() {
  const core = await createCore();

  const participants = new core.IntVector();
  for (const index of [0, 1, 2]) {
    participants.push_back(index);
  }

  const expenses = new core.ExpenseInputVector();
  expenses.push_back({
    categoryIndex: 0,
    timelineIndex: 0,
    payerIndex: 0,
    amountCents: 30000,
    amountMode: 0,
    participantIndices: participants,
    paid: true,
    splitMode: 0,
    customInputMode: 0,
    fixedSharesCents: new core.LongLongVector(),
    ratioWeights: new core.LongLongVector()
  });

  const transfers = new core.CompletedTransferInputVector();
  transfers.push_back({ fromIndex: 1, toIndex: 0, amountCents: 4000 });

  const result = core.analyze(expenses, transfers, 3);
  assert.equal(Number(result.paidTotalCents), 30000);
  assert.deepEqual(
    [0, 1, 2].map((index) => Number(result.paidCents.get(index))),
    [26000, 4000, 0]
  );
  assert.deepEqual(
    [0, 1, 2].map((index) => Number(result.remainingNetCents.get(index))),
    [16000, -6000, -10000]
  );

  console.log("WebAssembly transfer-accounting test passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
