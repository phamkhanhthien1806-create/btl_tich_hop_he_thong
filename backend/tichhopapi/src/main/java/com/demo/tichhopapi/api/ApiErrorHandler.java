package com.demo.tichhopapi.api;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class ApiErrorHandler {

  @ExceptionHandler(ApiContract.Failure.class)
  public ResponseEntity<ApiContract.Error> handleFailure(ApiContract.Failure failure) {
    return ResponseEntity.status(failure.status())
        .contentType(MediaType.parseMediaType(ApiContract.JSON))
        .body(new ApiContract.Error("error", failure.errorCode(), failure.getMessage()));
  }

  @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentNotValidException.class})
  public ResponseEntity<ApiContract.Error> invalidBody() {
    return handleFailure(
        ApiContract.invalid("Số tiền thanh toán phải là số nguyên dương theo VND."));
  }

  @ExceptionHandler(MethodArgumentTypeMismatchException.class)
  public ResponseEntity<ApiContract.Error> invalidParameter(
      MethodArgumentTypeMismatchException exception) {
    return handleFailure(ApiContract.invalid("Tham số không hợp lệ: " + exception.getName() + "."));
  }
}
