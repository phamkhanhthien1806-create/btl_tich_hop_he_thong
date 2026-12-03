package com.demo.tichhopapi.api;

import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;

public final class ApiContract {

  public static final String JSON = "application/json;charset=UTF-8";
  private static final Pattern STUDENT_ID = Pattern.compile("^B[0-9]{2}[A-Z]{4}[0-9]{3}$");

  private ApiContract() {
  }

  public static void validateStudentId(String studentId) {
    if (studentId == null || !STUDENT_ID.matcher(studentId).matches()) {
      throw invalid("Mã sinh viên không đúng định dạng quy định.");
    }
  }

  public static void simulate(long delay, boolean unavailable) {
    if (delay < 0 || delay > 10000) {
      throw invalid("Độ trễ phải từ 0 đến 10000 ms.");
    }
    if (unavailable) {
      throw unavailable();
    }
    try {
      Thread.sleep(delay);
    } catch (InterruptedException exception) {
      Thread.currentThread().interrupt();
      throw unavailable();
    }
  }

  public static Failure invalid(String message) {
    return new Failure(HttpStatus.BAD_REQUEST, "INVALID_INPUT", message);
  }

  public static Failure notFound(String studentId) {
    return new Failure(HttpStatus.NOT_FOUND, "STUDENT_NOT_FOUND",
        "Không tìm thấy thông tin cho mã sinh viên " + studentId + ".");
  }

  private static Failure unavailable() {
    return new Failure(HttpStatus.SERVICE_UNAVAILABLE, "SERVICE_UNAVAILABLE",
        "Dịch vụ tạm thời gián đoạn để bảo trì.");
  }

  public record Lookup<T>(String status, String service, T data) {

    public Lookup(String service, T data) {
      this("success", service, data);
    }
  }

  public record Error(String status, String errorCode, String message) {

  }

  public static final class Failure extends RuntimeException {

    private final HttpStatus status;
    private final String errorCode;

    private Failure(HttpStatus status, String errorCode, String message) {
      super(message);
      this.status = status;
      this.errorCode = errorCode;
    }

    public HttpStatus status() {
      return status;
    }

    public String errorCode() {
      return errorCode;
    }
  }
}
