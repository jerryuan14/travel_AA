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

std::vector<int> uniqueParticipants(const std::vector<int>& indices, int memberCount) {
  std::vector<int> participants;
  participants.reserve(indices.size());
  for (int index : indices) {
    if (validIndex(index, memberCount)) {
      participants.push_back(index);
    }
  }
  std::sort(participants.begin(), participants.end());
  participants.erase(std::unique(participants.begin(), participants.end()), participants.end());
  return participants;
}

void addEqualShares(long long totalCents,
                    const std::vector<int>& participants,
                    int payerIndex,
                    std::vector<long long>& shares) {
  if (totalCents <= 0 || participants.empty()) {
    return;
  }
  long long base = totalCents / static_cast<long long>(participants.size());
  long long remainder = totalCents % static_cast<long long>(participants.size());
  int remainderReceiver = participants.front();
  if (std::find(participants.begin(), participants.end(), payerIndex) != participants.end()) {
    remainderReceiver = payerIndex;
  }
  for (int member : participants) {
    shares[member] += base + (member == remainderReceiver ? remainder : 0);
  }
}

void addWeightedShares(long long totalCents,
                       const std::vector<int>& participants,
                       int payerIndex,
                       const std::vector<long long>& weights,
                       std::vector<long long>& shares) {
  if (totalCents <= 0 || participants.empty()) {
    return;
  }
  long long totalWeight = 0;
  for (int member : participants) {
    long long weight = member < static_cast<int>(weights.size())
      ? std::max(0LL, weights[member])
      : 0;
    totalWeight += weight;
  }
  if (totalWeight <= 0) {
    addEqualShares(totalCents, participants, payerIndex, shares);
    return;
  }

  std::vector<std::pair<int, long long>> remainders;
  remainders.reserve(participants.size());
  long long allocated = 0;
  for (int member : participants) {
    long long weight = member < static_cast<int>(weights.size())
      ? std::max(0LL, weights[member])
      : 0;
    long long numerator = totalCents * weight;
    long long base = numerator / totalWeight;
    long long remainder = numerator % totalWeight;
    shares[member] += base;
    allocated += base;
    remainders.push_back({member, remainder});
  }

  std::sort(remainders.begin(), remainders.end(), [&](const auto& left, const auto& right) {
    if (left.second != right.second) {
      return left.second > right.second;
    }
    if (left.first == payerIndex) {
      return true;
    }
    if (right.first == payerIndex) {
      return false;
    }
    return left.first < right.first;
  });

  long long leftover = totalCents - allocated;
  for (long long index = 0;
       index < leftover && index < static_cast<long long>(remainders.size());
       ++index) {
    shares[remainders[static_cast<std::size_t>(index)].first] += 1;
  }
}

struct ShareResult {
  long long totalCents = 0;
  std::vector<long long> shares;
};

ShareResult computeShares(const ExpenseInput& expense, int memberCount) {
  ShareResult result;
  result.shares.assign(memberCount, 0);
  if (memberCount <= 0 || expense.amountCents < 0) {
    return result;
  }

  std::vector<int> participants = uniqueParticipants(expense.participantIndices, memberCount);

  // 各自承担：每位成员只承担自己的固定金额。
  if (expense.splitMode == 2) {
    for (int index = 0; index < memberCount; ++index) {
      long long share = index < static_cast<int>(expense.fixedSharesCents.size())
        ? std::max(0LL, expense.fixedSharesCents[index])
        : 0;
      result.shares[index] = share;
      result.totalCents += share;
    }
    return result;
  }

  // 自定义分摊：按比例分配完整总金额，或按个人金额加剩余均分。
  if (expense.splitMode == 1) {
    if (expense.customInputMode == 1) {
      result.totalCents = expense.amountCents;
      if (expense.amountCents == 0) {
        return result;
      }
      if (participants.empty()) {
        int receiver = validIndex(expense.payerIndex, memberCount) ? expense.payerIndex : 0;
        result.shares[receiver] += expense.amountCents;
        return result;
      }
      addWeightedShares(expense.amountCents,
                        participants,
                        expense.payerIndex,
                        expense.ratioWeights,
                        result.shares);
      return result;
    }

    long long fixedTotal = 0;
    for (int member : participants) {
      long long share = member < static_cast<int>(expense.fixedSharesCents.size())
        ? std::max(0LL, expense.fixedSharesCents[member])
        : 0;
      result.shares[member] = share;
      fixedTotal += share;
    }

    if (fixedTotal > expense.amountCents) {
      result.totalCents = fixedTotal;
      return result;
    }

    long long remainder = expense.amountCents - fixedTotal;
    if (remainder > 0) {
      if (participants.empty()) {
        int receiver = validIndex(expense.payerIndex, memberCount) ? expense.payerIndex : 0;
        result.shares[receiver] += remainder;
      } else {
        addEqualShares(remainder, participants, expense.payerIndex, result.shares);
      }
    }
    result.totalCents = expense.amountCents;
    return result;
  }

  // 均摊：保留现有总价与人均两种输入方式。
  if (participants.empty()) {
    return result;
  }
  if (expense.amountMode == 1) {
    result.totalCents = expense.amountCents * static_cast<long long>(participants.size());
    for (int member : participants) {
      result.shares[member] += expense.amountCents;
    }
  } else {
    result.totalCents = expense.amountCents;
    addEqualShares(result.totalCents, participants, expense.payerIndex, result.shares);
  }
  return result;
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

    ShareResult breakdown = computeShares(expense, memberCount);
    if (validIndex(expense.payerIndex, memberCount)) {
      result.paidCents[expense.payerIndex] += breakdown.totalCents;
    }
    result.paidTotalCents += breakdown.totalCents;
    addGroupTotal(categoryTotals, expense.categoryIndex, breakdown.totalCents);
    addGroupTotal(timelineTotals, expense.timelineIndex, breakdown.totalCents);
    for (int index = 0; index < memberCount; ++index) {
      result.shouldPayCents[index] += breakdown.shares[index];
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
    // 转账代表成员实际承担的支付：转出方增加已付，收款方减少已收补偿。
    result.paidCents[transfer.fromIndex] += transfer.amountCents;
    result.paidCents[transfer.toIndex] -= transfer.amountCents;
    // 保持恒等式：剩余净额 = 调整后已支付 - 应承担金额。
    result.remainingNetCents[transfer.fromIndex] =
        result.paidCents[transfer.fromIndex] -
        result.shouldPayCents[transfer.fromIndex];
    result.remainingNetCents[transfer.toIndex] =
        result.paidCents[transfer.toIndex] -
        result.shouldPayCents[transfer.toIndex];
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

long long expenseTotalCentsForSplit(long long amountCents,
                                    int splitMode,
                                    int amountMode,
                                    int participantCount,
                                    long long fixedTotalCents) {
  long long safeAmount = std::max(0LL, amountCents);
  long long safeFixed = std::max(0LL, fixedTotalCents);
  if (splitMode == 2) {
    return safeFixed;
  }
  if (splitMode == 1) {
    return std::max(safeAmount, safeFixed);
  }
  return expenseTotalCents(safeAmount, amountMode, participantCount);
}

long long expensePerPersonCentsForSplit(long long amountCents,
                                        int splitMode,
                                        int amountMode,
                                        int participantCount,
                                        long long fixedTotalCents) {
  if (splitMode == 0) {
    return expensePerPersonCents(amountCents, amountMode, participantCount);
  }
  if (participantCount <= 0) {
    return 0;
  }
  return expenseTotalCentsForSplit(amountCents, splitMode, amountMode, participantCount, fixedTotalCents)
    / static_cast<long long>(participantCount);
}

std::vector<long long> expenseShares(const ExpenseInput& expense, int memberCount) {
  if (memberCount <= 0) {
    return {};
  }
  return computeShares(expense, memberCount).shares;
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

    ShareResult breakdown = computeShares(expense, memberCount);
    for (PairwiseSummary& summary : summaries) {
      int a = summary.memberA;
      int b = summary.memberB;
      if (expense.payerIndex == a && breakdown.shares[b] > 0) {
        summary.sharedExpenseCount++;
        summary.aPaidCents += breakdown.totalCents;
        summary.bOwesA += breakdown.shares[b];
      } else if (expense.payerIndex == b && breakdown.shares[a] > 0) {
        summary.sharedExpenseCount++;
        summary.bPaidCents += breakdown.totalCents;
        summary.aOwesB += breakdown.shares[a];
      } else if (expense.payerIndex != a && expense.payerIndex != b &&
                 breakdown.shares[a] > 0 && breakdown.shares[b] > 0) {
        summary.sharedExpenseCount++;
      }
    }
  }

  for (PairwiseSummary& summary : summaries) {
    long long net = summary.aOwesB - summary.bOwesA;
    for (const CompletedTransferInput& transfer : completedTransfers) {
      if (!validIndex(transfer.fromIndex, memberCount) ||
          !validIndex(transfer.toIndex, memberCount) ||
          transfer.fromIndex == transfer.toIndex ||
          transfer.amountCents <= 0) {
        continue;
      }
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
