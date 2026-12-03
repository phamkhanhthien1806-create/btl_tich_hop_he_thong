# FE-06 — Request Flow / Sequence Diagram

## Mục tiêu và phạm vi

Sơ đồ mô tả luồng tra cứu từ người dùng qua Student Portal tới hai API độc lập. Portal chỉ xác thực đầu vào, gửi request, nhận kết quả và render hai khu vực Academic/Finance; Portal không truy cập trực tiếp cơ sở dữ liệu. Luồng chỉ dùng hai endpoint `GET` tra cứu, không bao gồm endpoint `POST` thanh toán.

## Source code Mermaid và Sequence Diagram

<!-- mermaid-checked: every participant uses `participant Id as "Label"`, no \n in aliases/messages/notes, every alt/opt/loop closed by end, no `:` inside any alias -->
```mermaid
sequenceDiagram
    participant User as "User"
    participant Portal as "Student Portal"
    participant Academic as "Academic API"
    participant Finance as "Finance API"

    User->>Portal: Enter studentId
    Portal->>Portal: trim(), toUpperCase(), check length 10 and regex
    alt Validation failed
        Portal-->>User: Show validation error; stop without sending requests
    else Validation passed
        Portal-->>User: Show loading state for both result cards
        par Academic lookup
            Portal->>Academic: GET http://localhost:8001/api/academic/students/{studentId}; timeout 5000ms
            alt HTTP 200
                Academic-->>Portal: JSON success; data fields studentId, fullName, dateOfBirth, gender, className, major, academicStatus
            else HTTP 400
                Academic-->>Portal: JSON error; errorCode INVALID_INPUT
            else HTTP 404
                Academic-->>Portal: JSON error; errorCode STUDENT_NOT_FOUND
            else HTTP 503
                Academic-->>Portal: JSON error; errorCode SERVICE_UNAVAILABLE
            else Network Error
                Portal->>Portal: Classify this request as network-error
            else Timeout after 5000ms
                Portal->>Portal: Abort this request and classify as timeout
            end
            Portal->>Portal: Update Academic card state independently
            Portal-->>User: Render Academic card result or error
        and Finance lookup
            Portal->>Finance: GET http://localhost:8002/api/finance/tuition/{studentId}; timeout 5000ms
            alt HTTP 200
                Finance-->>Portal: JSON success; data fields studentId, semester, totalFee, paidAmount, remainingDebt, currency, dueDate, paymentStatus
            else HTTP 400
                Finance-->>Portal: JSON error; errorCode INVALID_INPUT
            else HTTP 404
                Finance-->>Portal: JSON error; errorCode STUDENT_NOT_FOUND
            else HTTP 503
                Finance-->>Portal: JSON error; errorCode SERVICE_UNAVAILABLE
            else Network Error
                Portal->>Portal: Classify this request as network-error
            else Timeout after 5000ms
                Portal->>Portal: Abort this request and classify as timeout
            end
            Portal->>Portal: Update Finance card state independently
            Portal-->>User: Render Finance card result or error
        end
        Portal->>Portal: Promise.allSettled confirms both request handlers settled
        alt Both APIs succeed
            Portal-->>User: Full Success; render Academic and Finance data
        else Exactly one API succeeds
            Portal-->>User: Partial Rendering; show successful data and the other API error
        else Both APIs fail
            Portal-->>User: Show each API error in its own result card
        end
    end
    Note over Portal: Portal renders API responses only and does not access a database
```

### Response envelope

Successful responses use the API contract envelope, with the service-specific fields listed in the diagram:

```json
{
  "status": "success",
  "service": "academic-service or finance-service",
  "data": {}
}
```

Error responses use the contract envelope `{"status":"error","errorCode":"...","message":"..."}`. The expected error codes shown in the diagram are `INVALID_INPUT`, `STUDENT_NOT_FOUND`, and `SERVICE_UNAVAILABLE`.

## Thuyết minh luồng xử lý

1. Người dùng nhập mã sinh viên. Portal gọi validation ở phía trình duyệt: loại bỏ khoảng trắng đầu/cuối bằng `trim()`, chuẩn hóa chữ hoa bằng `toUpperCase()`, kiểm tra độ dài 10 ký tự và regex `^B\d{2}[A-Z]{4}\d{3}$`.
2. Nếu validation thất bại, Portal hiển thị thông báo lỗi và dừng luồng; không gửi request nào. Vì vậy HTTP 400 không phải phản hồi dự kiến cho input sai được gửi từ giao diện bình thường, nhưng vẫn được xử lý nếu API trả 400.
3. Nếu hợp lệ, Portal đặt cả hai thẻ ở trạng thái loading và khởi chạy đồng thời hai HTTP GET: Academic tại `http://localhost:8001/api/academic/students/{studentId}` và Finance tại `http://localhost:8002/api/finance/tuition/{studentId}`.
4. Mỗi request có bộ đếm timeout riêng 5000ms. Với HTTP 200, Portal kiểm tra JSON envelope và dữ liệu, sau đó cập nhật thẻ của dịch vụ tương ứng. HTTP 400, 404, 503 được phân loại theo response; Network Error và Timeout được phân loại riêng ở phía Frontend vì không có HTTP response.
5. `Promise.allSettled()` cho phép xử lý kết quả của từng request độc lập. Nếu cả hai thành công, Portal render đầy đủ hai kết quả; nếu chỉ một thành công, Portal giữ dữ liệu thành công và hiển thị lỗi ở thẻ còn lại; nếu cả hai lỗi, mỗi thẻ hiển thị lỗi tương ứng.

## Đối chiếu với SRS, API Contract và Frontend

| Hạng mục | Yêu cầu SRS / API Contract | Đối chiếu với Frontend | Kết quả |
|---|---|---|---|
| Thành phần | User, Student Portal, Academic API, Finance API | Đủ bốn participant, không có participant cơ sở dữ liệu | Khớp |
| Validation | `trim()`, `toUpperCase()`, 10 ký tự, regex `^B\d{2}[A-Z]{4}\d{3}$`; sai thì không gọi API | [studentIdValidation.ts](../src/utils/studentIdValidation.ts) và [SearchBar.tsx](../src/components/SearchBar.tsx) chuẩn hóa/kiểm tra trước khi gọi `onSearch` | Khớp |
| Academic GET | `GET http://localhost:8001/api/academic/students/{studentId}`; các trường `studentId`, `fullName`, `dateOfBirth`, `gender`, `className`, `major`, `academicStatus` | [api.ts](../src/config/api.ts), [academicService.ts](../src/services/academicService.ts), [portal.ts](../src/types/portal.ts) | Khớp |
| Finance GET | `GET http://localhost:8002/api/finance/tuition/{studentId}`; các trường `studentId`, `semester`, `totalFee`, `paidAmount`, `remainingDebt`, `currency`, `dueDate`, `paymentStatus` | [api.ts](../src/config/api.ts), [financeService.ts](../src/services/financeService.ts), [portal.ts](../src/types/portal.ts) | Khớp |
| Gọi độc lập và đồng thời | Hai GET được gửi đồng thời; kết quả một dịch vụ không phụ thuộc dịch vụ còn lại | [App.tsx](../src/App.tsx) gọi hai `loadService` trong `Promise.allSettled()` và cập nhật state từng thẻ riêng | Khớp |
| Timeout | 5000ms cho từng request | [apiRequest.ts](../src/services/apiRequest.ts) tạo `AbortController` và timer riêng trong mỗi lần gọi `getJson`; [api.ts](../src/config/api.ts) đặt `API_REQUEST_TIMEOUT_MS = 5000` | Khớp |
| Mã HTTP và lỗi kết nối | Xử lý 400, 404, 503, Network Error và Timeout | [apiRequest.ts](../src/services/apiRequest.ts) phân loại HTTP/network/timeout; [lookup.ts](../src/types/lookup.ts) ánh xạ 404, 503, network và timeout thành state độc lập | Khớp |
| Kết quả hiển thị | Full Success và Partial Rendering | [App.tsx](../src/App.tsx) lưu state Academic/Finance riêng; thẻ còn lại vẫn được cập nhật khi request kia lỗi | Khớp |
| Truy cập dữ liệu | Portal gọi API, không truy cập trực tiếp cơ sở dữ liệu | Frontend chỉ gọi hai endpoint qua service; sơ đồ không có luồng truy cập DB | Khớp |

**Lưu ý về 400:** validation phía Portal ngăn mã sai định dạng đi tới Backend theo luồng UI bình thường. Nhánh HTTP 400 trong sơ đồ thể hiện xử lý phòng vệ khi API trả lỗi đó (ví dụ request bị gọi ngoài luồng UI hoặc contract validation ở server từ chối).

## Bảng nghiệm thu FE-06

| STT | Tiêu chí | Kết quả kiểm tra | Trạng thái |
|---:|---|---|---|
| 1 | Sơ đồ có User, Student Portal, Academic API và Finance API | Khai báo đủ bốn participant | Đạt |
| 2 | Có bước nhập, chuẩn hóa và validation; validation thất bại không gọi API | Có nhánh validation fail dừng request và báo lỗi | Đạt |
| 3 | Hai GET đúng endpoint, field và được gửi đồng thời | Có hai nhánh `par`; URL và các trường response khớp API Contract/Frontend | Đạt |
| 4 | Thể hiện HTTP 200, 400, 404 và 503 cho cả hai API | Mỗi nhánh API đều có các response/status tương ứng | Đạt |
| 5 | Thể hiện Network Error và timeout riêng 5000ms cho từng API | Mỗi nhánh có Network Error và timeout/abort 5000ms | Đạt |
| 6 | Thể hiện Full Success, Partial Rendering và xử lý khi cả hai lỗi | Có ba kết quả tổng hợp riêng sau `Promise.allSettled()` | Đạt |
| 7 | Không mô tả Portal truy cập trực tiếp cơ sở dữ liệu | Có ghi chú Portal chỉ render API response; không có participant DB | Đạt |
| 8 | Sơ đồ đối chiếu được với code Frontend và API Contract | Bảng đối chiếu trỏ tới validation, API config/services, state và request handler hiện có | Đạt |
| 9 | Cú pháp Mermaid có participant alias hợp lệ và các block được đóng | Kiểm tra cấu trúc tĩnh: đủ 4 participant, block `alt`/`par` cân bằng, không thiếu `end` | Đạt |

## Files and validation evidence

- Tài liệu FE-06: `frontend/docs/FE-06-request-flow.md`.
- Luồng và contract đối chiếu trong Frontend: `frontend/src/App.tsx`, `frontend/src/components/SearchBar.tsx`, `frontend/src/config/api.ts`, `frontend/src/services/`, `frontend/src/types/`, `frontend/src/utils/studentIdValidation.ts`.
- Nguồn API Contract: `Ke_Hoach_Task_Decomposition_SV3.docx`, `Phan_Cong_Cong_Viec_Chu_De_04.docx`, `Tài liệu phân tích .docx`; endpoint và response model đã đối chiếu thêm với các service/controller Backend hiện có.
