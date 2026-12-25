#include "../core/settlement.h"

#include <cassert>
#include <cstdlib>
#include <iostream>

using travel::CompletedTransferInput;
using travel::ExpenseInput;

#define CHECK(cond)                                                     \
  do {                                                                  \
    if (!(cond)) {                                                      \
      std::cerr << "CHECK failed at line " << __LINE__ << ": " << #cond \
                << "\n";                                                \
      std::exit(1);                                                     \
    }                                                                   \
  } while (0)

namespace {

void testEqualSplit() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 30000;
  expenses[0].amountMode = 0;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;

  auto result = travel::analyze(expenses, {}, 3);
  CHECK(result.paidTotalCents == 30000);
  CHECK(result.paidCents[0] == 30000);
  CHECK(result.shouldPayCents[0] == 10000);
  CHECK(result.shouldPayCents[1] == 10000);
  CHECK(result.shouldPayCents[2] == 10000);
}

void testPerPersonMode() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 1;
  expenses[0].amountCents = 1500;
  expenses[0].amountMode = 1;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;

  auto result = travel::analyze(expenses, {}, 3);
  CHECK(result.paidTotalCents == 4500);
  CHECK(result.paidCents[1] == 4500);
  CHECK(result.shouldPayCents[0] == 1500);
  CHECK(result.shouldPayCents[1] == 1500);
  CHECK(result.shouldPayCents[2] == 1500);
}

void testRoundingToPayer() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 10000;
  expenses[0].amountMode = 0;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;

  auto result = travel::analyze(expenses, {}, 3);
  CHECK(result.shouldPayCents[0] == 3334);
  CHECK(result.shouldPayCents[1] == 3333);
  CHECK(result.shouldPayCents[2] == 3333);
}

void testPayerOutsideParticipants() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 2;
  expenses[0].amountCents = 10000;
  expenses[0].amountMode = 0;
  expenses[0].participantIndices = {0, 1};
  expenses[0].paid = true;

  auto result = travel::analyze(expenses, {}, 3);
  CHECK(result.paidCents[2] == 10000);
  CHECK(result.shouldPayCents[0] == 5000);
  CHECK(result.shouldPayCents[1] == 5000);
  CHECK(result.shouldPayCents[2] == 0);
}

void testUnpaidExcluded() {
  std::vector<ExpenseInput> expenses(2);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 10000;
  expenses[0].amountMode = 0;
  expenses[0].participantIndices = {0, 1};
  expenses[0].paid = false;

  expenses[1].payerIndex = 0;
  expenses[1].amountCents = 20000;
  expenses[1].amountMode = 0;
  expenses[1].participantIndices = {0, 1};
  expenses[1].paid = true;

  auto result = travel::analyze(expenses, {}, 2);
  CHECK(result.paidTotalCents == 20000);
  CHECK(result.paidCents[0] == 20000);
  CHECK(result.shouldPayCents[0] == 10000);
  CHECK(result.shouldPayCents[1] == 10000);
}

void testFullScenario() {
  std::vector<ExpenseInput> expenses(3);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 30000;
  expenses[0].amountMode = 0;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;

  expenses[1].payerIndex = 1;
  expenses[1].amountCents = 9000;
  expenses[1].amountMode = 0;
  expenses[1].participantIndices = {0, 1, 2};
  expenses[1].paid = true;

  expenses[2].payerIndex = 2;
  expenses[2].amountCents = 12000;
  expenses[2].amountMode = 0;
  expenses[2].participantIndices = {0, 2};
  expenses[2].paid = true;

  auto result = travel::analyze(expenses, {}, 3);
  CHECK(result.paidTotalCents == 51000);
  CHECK(result.originalNetCents[0] == 11000);
  CHECK(result.originalNetCents[1] == -4000);
  CHECK(result.originalNetCents[2] == -7000);
  CHECK(result.pendingTransfers.size() == 2);
  CHECK(result.pendingTransfers[0].fromIndex == 2);
  CHECK(result.pendingTransfers[0].toIndex == 0);
  CHECK(result.pendingTransfers[0].amountCents == 7000);
  CHECK(result.pendingTransfers[1].fromIndex == 1);
  CHECK(result.pendingTransfers[1].toIndex == 0);
  CHECK(result.pendingTransfers[1].amountCents == 4000);
}

void testCompletedTransferDeduction() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 30000;
  expenses[0].amountMode = 0;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;

  CompletedTransferInput transfer;
  transfer.fromIndex = 1;
  transfer.toIndex = 0;
  transfer.amountCents = 4000;

  auto result = travel::analyze(expenses, {transfer}, 3);
  CHECK(result.paidTotalCents == 30000);
  CHECK(result.paidCents[0] == 26000);
  CHECK(result.paidCents[1] == 4000);
  CHECK(result.paidCents[2] == 0);
  CHECK(result.originalNetCents[0] == 20000);
  CHECK(result.originalNetCents[1] == -10000);
  CHECK(result.originalNetCents[2] == -10000);
  CHECK(result.remainingNetCents[0] == 16000);
  CHECK(result.remainingNetCents[1] == -6000);
  CHECK(result.remainingNetCents[2] == -10000);
  CHECK(result.pendingTransfers.size() == 2);
  CHECK(result.pendingTransfers[0].fromIndex == 2);
  CHECK(result.pendingTransfers[0].toIndex == 0);
  CHECK(result.pendingTransfers[0].amountCents == 10000);
  CHECK(result.pendingTransfers[1].fromIndex == 1);
  CHECK(result.pendingTransfers[1].toIndex == 0);
  CHECK(result.pendingTransfers[1].amountCents == 6000);
}

void testTransfersCanSettleAllMembers() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 30000;
  expenses[0].amountMode = 0;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;

  std::vector<CompletedTransferInput> transfers(2);
  transfers[0].fromIndex = 1;
  transfers[0].toIndex = 0;
  transfers[0].amountCents = 10000;
  transfers[1].fromIndex = 2;
  transfers[1].toIndex = 0;
  transfers[1].amountCents = 10000;

  auto result = travel::analyze(expenses, transfers, 3);
  CHECK(result.paidTotalCents == 30000);
  CHECK(result.paidCents[0] == 10000);
  CHECK(result.paidCents[1] == 10000);
  CHECK(result.paidCents[2] == 10000);
  CHECK(result.remainingNetCents[0] == 0);
  CHECK(result.remainingNetCents[1] == 0);
  CHECK(result.remainingNetCents[2] == 0);
  CHECK(result.pendingTransfers.empty());
}

void testInvalidTransfersDoNotAdjustPaidAmounts() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 30000;
  expenses[0].amountMode = 0;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;

  std::vector<CompletedTransferInput> transfers = {
    {0, 0, 1000},
    {1, 0, 0},
    {1, 0, -1000},
    {3, 0, 1000},
    {0, 3, 1000}
  };

  auto result = travel::analyze(expenses, transfers, 3);
  CHECK(result.paidTotalCents == 30000);
  CHECK(result.paidCents[0] == 30000);
  CHECK(result.paidCents[1] == 0);
  CHECK(result.paidCents[2] == 0);
  CHECK(result.remainingNetCents[0] == 20000);
  CHECK(result.remainingNetCents[1] == -10000);
  CHECK(result.remainingNetCents[2] == -10000);
}

void testPairwise() {
  std::vector<ExpenseInput> expenses(2);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 12000;
  expenses[0].amountMode = 0;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;

  expenses[1].payerIndex = 1;
  expenses[1].amountCents = 6000;
  expenses[1].amountMode = 0;
  expenses[1].participantIndices = {0, 1};
  expenses[1].paid = true;

  auto result = travel::analyzePairwise(expenses, {}, 3);
  CHECK(result.size() == 3);
  for (const auto& entry : result) {
    if (entry.memberA == 0 && entry.memberB == 1) {
      CHECK(entry.sharedExpenseCount == 2);
      CHECK(entry.aPaidCents == 12000);
      CHECK(entry.bPaidCents == 6000);
      CHECK(entry.bOwesA == 4000);
      CHECK(entry.aOwesB == 3000);
    }
    if (entry.memberA == 0 && entry.memberB == 2) {
      CHECK(entry.sharedExpenseCount == 1);
      CHECK(entry.bOwesA == 4000);
    }
  }
}

void testPairwiseRemainingAfterTransfer() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 12000;
  expenses[0].amountMode = 0;
  expenses[0].participantIndices = {0, 1};
  expenses[0].paid = true;

  CompletedTransferInput transfer;
  transfer.fromIndex = 1;
  transfer.toIndex = 0;
  transfer.amountCents = 2000;

  auto result = travel::analyzePairwise(expenses, {transfer}, 2);
  CHECK(result.size() == 1);
  CHECK(result[0].bOwesA == 6000);
  CHECK(result[0].bRemainingOwesA == 4000);
}

void testMixedSplit() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 2;
  expenses[0].amountCents = 30000;
  expenses[0].amountMode = 0;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;
  expenses[0].splitMode = 1;
  expenses[0].fixedSharesCents = {2000, 3000, 2500};

  auto shares = travel::expenseShares(expenses[0], 3);
  CHECK(shares.size() == 3);
  CHECK(shares[0] == 9500);
  CHECK(shares[1] == 10500);
  CHECK(shares[2] == 10000);

  auto result = travel::analyze(expenses, {}, 3);
  CHECK(result.paidTotalCents == 30000);
  CHECK(result.paidCents[2] == 30000);
  CHECK(result.shouldPayCents[0] == 9500);
  CHECK(result.shouldPayCents[1] == 10500);
  CHECK(result.shouldPayCents[2] == 10000);
  CHECK(result.originalNetCents[0] == -9500);
  CHECK(result.originalNetCents[1] == -10500);
  CHECK(result.originalNetCents[2] == 20000);
}

void testMixedSplitIgnoresUnselectedFixedShare() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 10000;
  expenses[0].participantIndices = {1, 2};
  expenses[0].paid = true;
  expenses[0].splitMode = 1;
  expenses[0].fixedSharesCents = {2000, 0, 0};

  auto result = travel::analyze(expenses, {}, 3);
  CHECK(result.paidTotalCents == 10000);
  CHECK(result.shouldPayCents[0] == 0);
  CHECK(result.shouldPayCents[1] == 5000);
  CHECK(result.shouldPayCents[2] == 5000);
  CHECK(result.originalNetCents[0] == 10000);
}

void testMixedSplitFixedExceedsTotal() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 5000;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;
  expenses[0].splitMode = 1;
  expenses[0].fixedSharesCents = {3000, 3000, 0};

  auto result = travel::analyze(expenses, {}, 3);
  CHECK(result.paidTotalCents == 6000);
  CHECK(result.shouldPayCents[0] == 3000);
  CHECK(result.shouldPayCents[1] == 3000);
  CHECK(result.shouldPayCents[2] == 0);
}

void testMixedSplitRoundingToPayer() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 10000;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;
  expenses[0].splitMode = 1;
  expenses[0].fixedSharesCents = {2000, 0, 0};

  auto result = travel::analyze(expenses, {}, 3);
  CHECK(result.shouldPayCents[0] == 4668);
  CHECK(result.shouldPayCents[1] == 2666);
  CHECK(result.shouldPayCents[2] == 2666);
}

void testSeparateSplit() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 8000;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;
  expenses[0].splitMode = 2;
  expenses[0].fixedSharesCents = {2500, 4000, 1500};

  auto result = travel::analyze(expenses, {}, 3);
  CHECK(result.paidTotalCents == 8000);
  CHECK(result.paidCents[0] == 8000);
  CHECK(result.shouldPayCents[0] == 2500);
  CHECK(result.shouldPayCents[1] == 4000);
  CHECK(result.shouldPayCents[2] == 1500);
  CHECK(result.originalNetCents[0] == 5500);
  CHECK(result.originalNetCents[1] == -4000);
  CHECK(result.originalNetCents[2] == -1500);

  auto pairwise = travel::analyzePairwise(expenses, {}, 3);
  for (const auto& entry : pairwise) {
    if (entry.memberA == 0 && entry.memberB == 1) {
      CHECK(entry.bOwesA == 4000);
    }
    if (entry.memberA == 0 && entry.memberB == 2) {
      CHECK(entry.bOwesA == 1500);
    }
    if (entry.memberA == 1 && entry.memberB == 2) {
      CHECK(entry.sharedExpenseCount == 1);
      CHECK(entry.aOwesB == 0);
      CHECK(entry.bOwesA == 0);
    }
  }
}

void testCustomRatio() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 2;
  expenses[0].amountCents = 40000;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;
  expenses[0].splitMode = 1;
  expenses[0].customInputMode = 1;
  expenses[0].ratioWeights = {2, 1, 1};

  auto shares = travel::expenseShares(expenses[0], 3);
  CHECK(shares.size() == 3);
  CHECK(shares[0] == 20000);
  CHECK(shares[1] == 10000);
  CHECK(shares[2] == 10000);

  auto result = travel::analyze(expenses, {}, 3);
  CHECK(result.paidTotalCents == 40000);
  CHECK(result.paidCents[2] == 40000);
  CHECK(result.shouldPayCents[0] == 20000);
  CHECK(result.shouldPayCents[1] == 10000);
  CHECK(result.shouldPayCents[2] == 10000);
}

void testCustomRatioLargestRemainder() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 1;
  expenses[0].amountCents = 10001;
  expenses[0].participantIndices = {0, 1, 2};
  expenses[0].paid = true;
  expenses[0].splitMode = 1;
  expenses[0].customInputMode = 1;
  expenses[0].ratioWeights = {1, 1, 1};

  auto shares = travel::expenseShares(expenses[0], 3);
  CHECK(shares[0] == 3334);
  CHECK(shares[1] == 3334);
  CHECK(shares[2] == 3333);

  auto result = travel::analyze(expenses, {}, 3);
  CHECK(result.paidTotalCents == 10001);
  CHECK(result.shouldPayCents[0] == 3334);
  CHECK(result.shouldPayCents[1] == 3334);
  CHECK(result.shouldPayCents[2] == 3333);
  CHECK(result.originalNetCents[1] == 6667);

  auto pairwise = travel::analyzePairwise(expenses, {}, 3);
  for (const auto& entry : pairwise) {
    if (entry.memberA == 0 && entry.memberB == 1) {
      CHECK(entry.aOwesB == 3334);
    }
    if (entry.memberA == 1 && entry.memberB == 2) {
      CHECK(entry.bOwesA == 3333);
    }
  }
}

void testCustomRatioIgnoresUnselectedWeights() {
  std::vector<ExpenseInput> expenses(1);
  expenses[0].payerIndex = 0;
  expenses[0].amountCents = 10000;
  expenses[0].participantIndices = {1, 2};
  expenses[0].paid = true;
  expenses[0].splitMode = 1;
  expenses[0].customInputMode = 1;
  expenses[0].ratioWeights = {99, 2, 3};

  auto shares = travel::expenseShares(expenses[0], 3);
  CHECK(shares[0] == 0);
  CHECK(shares[1] == 4000);
  CHECK(shares[2] == 6000);
}

void testSplitTotalHelpers() {
  CHECK(travel::expenseTotalCentsForSplit(12000, 0, 0, 3, 0) == 12000);
  CHECK(travel::expenseTotalCentsForSplit(12000, 0, 1, 3, 0) == 36000);
  CHECK(travel::expenseTotalCentsForSplit(12000, 1, 0, 3, 5000) == 12000);
  CHECK(travel::expenseTotalCentsForSplit(5000, 1, 0, 3, 7000) == 7000);
  CHECK(travel::expenseTotalCentsForSplit(12000, 2, 0, 3, 7000) == 7000);
  CHECK(travel::expensePerPersonCentsForSplit(12000, 1, 0, 3, 3000) == 4000);
  CHECK(travel::expenseTotalCentsForSplit(12000, 1, 0, 3, 0) == 12000);
}

}  // namespace

int main() {
  testEqualSplit();
  testPerPersonMode();
  testRoundingToPayer();
  testPayerOutsideParticipants();
  testUnpaidExcluded();
  testFullScenario();
  testCompletedTransferDeduction();
  testTransfersCanSettleAllMembers();
  testInvalidTransfersDoNotAdjustPaidAmounts();
  testPairwise();
  testPairwiseRemainingAfterTransfer();
  testMixedSplit();
  testMixedSplitIgnoresUnselectedFixedShare();
  testMixedSplitFixedExceedsTotal();
  testMixedSplitRoundingToPayer();
  testSeparateSplit();
  testCustomRatio();
  testCustomRatioLargestRemainder();
  testCustomRatioIgnoresUnselectedWeights();
  testSplitTotalHelpers();
  std::cout << "All settlement tests passed.\n";
  return 0;
}
