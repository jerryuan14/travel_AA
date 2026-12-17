#include <emscripten/bind.h>

#include "settlement.h"

using namespace emscripten;
using travel::CompletedTransferInput;
using travel::ExpenseInput;
using travel::GroupTotal;
using travel::PairwiseSummary;
using travel::SettlementResult;
using travel::TransferSuggestion;

EMSCRIPTEN_BINDINGS(travel_aa_core) {
  register_vector<int>("IntVector");
  register_vector<long long>("LongLongVector");
  register_vector<ExpenseInput>("ExpenseInputVector");
  register_vector<CompletedTransferInput>("CompletedTransferInputVector");
  register_vector<TransferSuggestion>("TransferSuggestionVector");
  register_vector<GroupTotal>("GroupTotalVector");
  register_vector<PairwiseSummary>("PairwiseSummaryVector");

  value_object<ExpenseInput>("ExpenseInput")
      .field("categoryIndex", &ExpenseInput::categoryIndex)
      .field("timelineIndex", &ExpenseInput::timelineIndex)
      .field("payerIndex", &ExpenseInput::payerIndex)
      .field("amountCents", &ExpenseInput::amountCents)
      .field("amountMode", &ExpenseInput::amountMode)
      .field("participantIndices", &ExpenseInput::participantIndices)
      .field("paid", &ExpenseInput::paid)
      .field("splitMode", &ExpenseInput::splitMode)
      .field("customInputMode", &ExpenseInput::customInputMode)
      .field("fixedSharesCents", &ExpenseInput::fixedSharesCents)
      .field("ratioWeights", &ExpenseInput::ratioWeights);

  value_object<CompletedTransferInput>("CompletedTransferInput")
      .field("fromIndex", &CompletedTransferInput::fromIndex)
      .field("toIndex", &CompletedTransferInput::toIndex)
      .field("amountCents", &CompletedTransferInput::amountCents);

  value_object<TransferSuggestion>("TransferSuggestion")
      .field("fromIndex", &TransferSuggestion::fromIndex)
      .field("toIndex", &TransferSuggestion::toIndex)
      .field("amountCents", &TransferSuggestion::amountCents);

  value_object<GroupTotal>("GroupTotal")
      .field("groupIndex", &GroupTotal::groupIndex)
      .field("totalCents", &GroupTotal::totalCents);

  value_object<PairwiseSummary>("PairwiseSummary")
      .field("memberA", &PairwiseSummary::memberA)
      .field("memberB", &PairwiseSummary::memberB)
      .field("aPaidCents", &PairwiseSummary::aPaidCents)
      .field("bPaidCents", &PairwiseSummary::bPaidCents)
      .field("aOwesB", &PairwiseSummary::aOwesB)
      .field("bOwesA", &PairwiseSummary::bOwesA)
      .field("aRemainingOwesB", &PairwiseSummary::aRemainingOwesB)
      .field("bRemainingOwesA", &PairwiseSummary::bRemainingOwesA)
      .field("sharedExpenseCount", &PairwiseSummary::sharedExpenseCount);

  value_object<SettlementResult>("SettlementResult")
      .field("paidTotalCents", &SettlementResult::paidTotalCents)
      .field("paidCents", &SettlementResult::paidCents)
      .field("shouldPayCents", &SettlementResult::shouldPayCents)
      .field("originalNetCents", &SettlementResult::originalNetCents)
      .field("remainingNetCents", &SettlementResult::remainingNetCents)
      .field("pendingTransfers", &SettlementResult::pendingTransfers)
      .field("categoryTotals", &SettlementResult::categoryTotals)
      .field("timelineTotals", &SettlementResult::timelineTotals);

  function("analyze", &travel::analyze);
  function("expenseTotalCents", &travel::expenseTotalCents);
  function("expensePerPersonCents", &travel::expensePerPersonCents);
  function("expenseTotalCentsForSplit", &travel::expenseTotalCentsForSplit);
  function("expensePerPersonCentsForSplit", &travel::expensePerPersonCentsForSplit);
  function("expenseShares", &travel::expenseShares);
  function("analyzePairwise", &travel::analyzePairwise);
}
