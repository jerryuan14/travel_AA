#pragma once

#include <vector>

namespace travel {

struct GroupTotal {
  int groupIndex = -1;
  long long totalCents = 0;
};

struct TransferSuggestion {
  int fromIndex = -1;
  int toIndex = -1;
  long long amountCents = 0;
};

struct PairwiseSummary {
  int memberA = -1;
  int memberB = -1;
  long long aPaidCents = 0;
  long long bPaidCents = 0;
  long long aOwesB = 0;
  long long bOwesA = 0;
  long long aRemainingOwesB = 0;
  long long bRemainingOwesA = 0;
  int sharedExpenseCount = 0;
};

struct ExpenseInput {
  int categoryIndex = -1;
  int timelineIndex = -1;
  int payerIndex = -1;
  long long amountCents = 0;
  int amountMode = 0;
  std::vector<int> participantIndices;
  bool paid = false;
  int splitMode = 0;  // 0=均摊, 1=自定义, 2=旧版各自承担
  int customInputMode = 0;  // 0=金额, 1=比例
  std::vector<long long> fixedSharesCents;
  std::vector<long long> ratioWeights;
};

struct CompletedTransferInput {
  int fromIndex = -1;
  int toIndex = -1;
  long long amountCents = 0;
};

struct SettlementResult {
  long long paidTotalCents = 0;
  // 各成员实际已付金额；记录已完成转账后，包含转出金额并扣除收到的金额。
  std::vector<long long> paidCents;
  std::vector<long long> shouldPayCents;
  std::vector<long long> originalNetCents;
  std::vector<long long> remainingNetCents;
  std::vector<TransferSuggestion> pendingTransfers;
  std::vector<GroupTotal> categoryTotals;
  std::vector<GroupTotal> timelineTotals;
};

SettlementResult analyze(const std::vector<ExpenseInput>& expenses,
                         const std::vector<CompletedTransferInput>& completedTransfers,
                         int memberCount);

long long expenseTotalCents(long long amountCents, int amountMode, int participantCount);

long long expensePerPersonCents(long long amountCents, int amountMode, int participantCount);

long long expenseTotalCentsForSplit(long long amountCents,
                                    int splitMode,
                                    int amountMode,
                                    int participantCount,
                                    long long fixedTotalCents);

long long expensePerPersonCentsForSplit(long long amountCents,
                                        int splitMode,
                                        int amountMode,
                                        int participantCount,
                                        long long fixedTotalCents);

std::vector<long long> expenseShares(const ExpenseInput& expense, int memberCount);

std::vector<PairwiseSummary> analyzePairwise(const std::vector<ExpenseInput>& expenses,
                                             const std::vector<CompletedTransferInput>& completedTransfers,
                                             int memberCount);

}  // namespace travel
