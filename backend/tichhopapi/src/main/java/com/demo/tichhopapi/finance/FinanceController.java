package com.demo.tichhopapi.finance;

import java.math.BigDecimal;
import com.demo.tichhopapi.api.ApiContract;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Profile("finance & !academic")
@RequestMapping(value = "/api/finance/tuition", produces = ApiContract.JSON)
public class FinanceController {

  private final FinanceService finance;

  public FinanceController(FinanceService finance) {
    this.finance = finance;
  }

  @GetMapping({"", "/", "/{studentId}"})
  public ApiContract.Lookup<FinanceService.Tuition> find(
      @PathVariable(required = false) String studentId,
      @RequestParam(defaultValue = "0") long delay,
      @RequestParam(defaultValue = "false") boolean unavailable) {
    ApiContract.validateStudentId(studentId);
    ApiContract.simulate(delay, unavailable);
    return new ApiContract.Lookup<>("finance-service", finance.find(studentId));
  }

  @PostMapping({"/{studentId}/pay", "/pay"})
  public PaymentResponse pay(@PathVariable(required = false) String studentId,
      @RequestParam(defaultValue = "0") long delay,
      @RequestParam(defaultValue = "false") boolean unavailable,
      @Valid @RequestBody PaymentRequest payment) {
    ApiContract.validateStudentId(studentId);
    long amount;
    try {
      amount = payment.amount().longValueExact();
    } catch (ArithmeticException exception) {
      throw ApiContract.invalid("Số tiền thanh toán phải là số nguyên dương theo VND.");
    }
    ApiContract.simulate(delay, unavailable);
    FinanceService.Tuition tuition = finance.pay(studentId, amount);
    return new PaymentResponse("success", "Thanh toán học phí thành công",
        new PaymentData(tuition.studentId(), tuition.paidAmount(), tuition.remainingDebt(),
            tuition.paymentStatus()));
  }

  public record PaymentRequest(@NotNull @Positive BigDecimal amount) {

  }

  public record PaymentResponse(String status, String message, PaymentData data) {

  }

  public record PaymentData(String studentId, long paidAmount, long remainingDebt,
                            String paymentStatus) {

  }
}
