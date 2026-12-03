package com.demo.tichhopapi.finance;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import com.demo.tichhopapi.api.ApiContract;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;

@Service
@Profile("finance & !academic")
public class FinanceService {

  private final Map<String, Tuition> records = new ConcurrentHashMap<>(Map.of(
      "B24DCCC001", tuition("B24DCCC001", 15_000_000, 10_000_000),
      "B24DCCC002", tuition("B24DCCC002", 15_000_000, 15_000_000),
      "B24DCCC003", tuition("B24DCCC003", 12_500_000, 10_000_000),
      "B24DCCC005", tuition("B24DCCC005", 11_000_000, 10_000_000)));

  private static Tuition tuition(String id, long total, long paid) {
    long debt = total - paid;
    return new Tuition(id, "2026-1", total, paid, debt, "VND", "2026-12-30",
        debt == 0 ? "Đã hoàn thành" : "Còn nợ");
  }

  public Tuition find(String studentId) {
    Tuition tuition = records.get(studentId);
    if (tuition == null) {
      throw ApiContract.notFound(studentId);
    }
    return tuition;
  }

  public Tuition pay(String studentId, long amount) {
    return records.compute(studentId, (id, current) -> {
      if (current == null) {
        throw ApiContract.notFound(id);
      }
      if (amount > current.remainingDebt()) {
        throw ApiContract.invalid("Số tiền thanh toán vượt quá công nợ.");
      }
      return tuition(id, current.totalFee(), current.paidAmount() + amount);
    });
  }

  public record Tuition(String studentId, String semester, long totalFee, long paidAmount,
                        long remainingDebt, String currency, String dueDate, String paymentStatus) {

  }
}
