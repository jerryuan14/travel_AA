#include "settlement.h"

#include <algorithm>
#include <map>
#include <utility>

namespace travel {
namespace {

bool validIndex(int index, int memberCount) {
  return index >= 0 && index < memberCount;
}

void addGroupTotal(std::map<int, long long>& totals, int groupIndex, long long amountCents) {
  if (groupIndex >= 0) {
    totals[groupIndex] += amountCents;
  }
}

}  // namespace

SettlementResult analyze(const std::vector<ExpenseInput>& expenses,
                         const std::vector<CompletedTransferInput>& completedTransfers,
                         int memberCount) {
  SettlementResult result;
  if (memberCount <= 0) {
    return result;
  }

  result.paidCents.assign(memberCount, 0);
  result.shouldPayCents.assign(memberCount, 0);

  std::map<int, long long> categoryTotals;
  std::map<int, long long> timelineTotals;

  for (const ExpenseInput& expense : expenses) {
    if (!expense.paid || expense.amountCents < 0) {
      continue;
    }

    std::vector<int> participants;
    participants.reserve(expense.participantIndices.size());
    for (int index : expense.participantIndices) {
      if (validIndex(index, memberCount)) {
        participants.push_back(index);
      }
    }
    std::sort(participants.begin(), participants.end());
    participants.erase(std::unique(participants.begin(), participants.end()),
                       participants.end());

    long long totalCents = expense.amountCents;
    if (expense.amountMode == 0 && !participants.empty()) {
      totalCents = expense.amountCents;
    } else if (expense.amountMode == 1 && !participants.empty()) {
      totalCents = expense.amountCents * static_cast<long long>(participants.size());
    } else if (participants.empty()) {
      totalCents = 0;
    }

    if (validIndex(expense.payerIndex, memberCount)) {
      result.paidCents[expense.payerIndex] += totalCents;
    }
    result.paidTotalCents += totalCents;
    addGroupTotal(categoryTotals, expense.categoryIndex, totalCents);
    addGroupTotal(timelineTotals, expense.timelineIndex, totalCents);

    if (participants.empty()) {
      continue;
    }

    if (expense.amountMode == 1) {
      for (int member : participants) {
        result.shouldPayCents[member] += expense.amountCents;
      }
      continue;
    }

    long long base = expense.amountCents / static_cast<long long>(participants.size());
    long long remainder = expense.amountCents % static_cast<long long>(participants.size());
    int remainderReceiver = participants.front();
    if (std::find(participants.begin(), participants.end(), expense.payerIndex) != participants.end()) {
      remainderReceiver = expense.payerIndex;
    }
    for (int member : participants) {
      long long share = base + (member == remainderReceiver ? remainder : 0);
      result.shouldPayCents[member] += share;
    }
  }

  for (int i = 0; i < memberCount; ++i) {
    result.originalNetCents.push_back(result.paidCents[i] - result.shouldPayCents[i]);
    result.remainingNetCents.push_back(result.paidCents[i] - result.shouldPayCents[i]);
  }

  for (const CompletedTransferInput& transfer : completedTransfers) {
    if (!validIndex(transfer.fromIndex, memberCount) ||
        !validIndex(transfer.toIndex, memberCount) ||
        transfer.fromIndex == transfer.toIndex ||
        transfer.amountCents <= 0) {
      continue;
    }
    result.remainingNetCents[transfer.fromIndex] += transfer.amountCents;
    result.remainingNetCents[transfer.toIndex] -= transfer.amountCents;
  }

  std::vector<long long> workingNet = result.remainingNetCents;
  std::vector<int> debtors;
  std::vector<int> creditors;
  for (int i = 0; i < memberCount; ++i) {
    if (workingNet[i] < 0) {
      debtors.push_back(i);
    } else if (workingNet[i] > 0) {
      creditors.push_back(i);
    }
  }

  std::sort(debtors.begin(), debtors.end(), [&](int a, int b) {
    return workingNet[a] < workingNet[b];
  });
  std::sort(creditors.begin(), creditors.end(), [&](int a, int b) {
    return workingNet[a] > workingNet[b];
  });

  auto debtorsIt = debtors.begin();
  auto creditorsIt = creditors.begin();
  while (debtorsIt != debtors.end() && creditorsIt != creditors.end()) {
    int debtor = *debtorsIt;
    int creditor = *creditorsIt;
    long long owed = -workingNet[debtor];
    long long receivable = workingNet[creditor];
    long long amount = std::min(owed, receivable);
    if (amount <= 0) {
      break;
    }
    result.pendingTransfers.push_back({debtor, creditor, amount});
    workingNet[debtor] += amount;
    workingNet[creditor] -= amount;
    if (workingNet[debtor] == 0) {
      ++debtorsIt;
    }
    if (workingNet[creditor] == 0) {
      ++creditorsIt;
    }
  }

  for (const auto& entry : categoryTotals) {
    result.categoryTotals.push_back({entry.first, entry.second});
  }
  for (const auto& entry : timelineTotals) {
    result.timelineTotals.push_back({entry.first, entry.second});
  }

  return result;
}

long long expenseTotalCents(long long amountCents, int amountMode, int participantCount) {
  if (amountCents < 0 || participantCount <= 0) {
    return 0;
  }
  if (amountMode == 1) {
    return amountCents * static_cast<long long>(participantCount);
  }
  return amountCents;
}

long long expensePerPersonCents(long long amountCents, int amountMode, int participantCount) {
  if (amountCents < 0 || participantCount <= 0) {
    return 0;
  }
  if (amountMode == 1) {
    return amountCents;
  }
  return amountCents / static_cast<long long>(participantCount);
}

std::vector<PairwiseSummary> analyzePairwise(const std::vector<ExpenseInput>& expenses,
                                             const std::vector<CompletedTransferInput>& completedTransfers,
                                             int memberCount) {
  std::vector<PairwiseSummary> summaries;
  if (memberCount <= 0) {
    return summaries;
  }

  for (int a = 0; a < memberCount; ++a) {
    for (int b = a + 1; b < memberCount; ++b) {
      summaries.push_back({a, b, 0, 0, 0, 0, 0, 0, 0});
    }
  }

  for (const ExpenseInput& expense : expenses) {
    if (!expense.paid || expense.amountCents < 0) {
      continue;
    }

    std::vector<int> participants;
    participants.reserve(expense.participantIndices.size());
    for (int index : expense.participantIndices) {
      if (validIndex(index, memberCount)) {
        participants.push_back(index);
      }
    }
    std::sort(participants.begin(), participants.end());
    participants.erase(std::unique(participants.begin(), participants.end()),
                       participants.end());
    if (participants.empty()) {
      continue;
    }

    long long totalCents = expense.amountCents;
    if (expense.amountMode == 1) {
      totalCents = expense.amountCents * static_cast<long long>(participants.size());
    }

    std::vector<long long> shares(memberCount, 0);
    if (expense.amountMode == 1) {
      for (int member : participants) {
        shares[member] = expense.amountCents;
      }
    } else {
      long long base = expense.amountCents / static_cast<long long>(participants.size());
      long long remainder = expense.amountCents % static_cast<long long>(participants.size());
      int remainderReceiver = participants.front();
      if (std::find(participants.begin(), participants.end(), expense.payerIndex) != participants.end()) {
        remainderReceiver = expense.payerIndex;
      }
      for (int member : participants) {
        shares[member] = base + (member == remainderReceiver ? remainder : 0);
      }
    }

    for (PairwiseSummary& summary : summaries) {
      int a = summary.memberA;
      int b = summary.memberB;
      if (shares[a] <= 0 || shares[b] <= 0) {
        continue;
      }
      summary.sharedExpenseCount++;
      if (expense.payerIndex == a) {
        summary.aPaidCents += totalCents;
        summary.bOwesA += shares[b];
      } else if (expense.payerIndex == b) {
        summary.bPaidCents += totalCents;
        summary.aOwesB += shares[a];
      }
    }
  }

  for (PairwiseSummary& summary : summaries) {
    long long net = summary.aOwesB - summary.bOwesA;
    for (const CompletedTransferInput& transfer : completedTransfers) {
      if (transfer.fromIndex == summary.memberA && transfer.toIndex == summary.memberB) {
        net -= transfer.amountCents;
      } else if (transfer.fromIndex == summary.memberB && transfer.toIndex == summary.memberA) {
        net += transfer.amountCents;
      }
    }
    if (net > 0) {
      summary.aRemainingOwesB = net;
    } else if (net < 0) {
      summary.bRemainingOwesA = -net;
    }
  }

  return summaries;
}

}  // namespace travel
