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

}  // namespace

int main() {
  testEqualSplit();
  testPerPersonMode();
  testRoundingToPayer();
  testPayerOutsideParticipants();
  testUnpaidExcluded();
  testFullScenario();
  testCompletedTransferDeduction();
  testPairwise();
  testPairwiseRemainingAfterTransfer();
  std::cout << "All settlement tests passed.\n";
  return 0;
}
