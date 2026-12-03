# FE-08 — Student Portal handover

**Ngày xác minh:** 04/12/2026  
**Trạng thái:** Gói bàn giao Frontend đã chuẩn bị; nghiệm thu cuối còn chờ SV1/SV2.

## Tài liệu và cấu hình bàn giao

| Hạng mục | Vị trí | Ghi chú |
|---|---|---|
| Mã nguồn Student Portal | `frontend/src/` | React, TypeScript, Vite; hai API service độc lập |
| Cài đặt, cấu hình và chạy demo | [README.md](../README.md) | Dùng `npm ci`; hướng dẫn Backend tham chiếu README của SV2 |
| Biến môi trường mẫu | [`../.env.example`](../.env.example) | Base URL Academic/Finance, không chứa secret |
| Request Flow / Sequence Diagram | [FE-06-request-flow.md](./FE-06-request-flow.md) | Endpoint và API Contract giữ nguyên |
| Test result FE-07 | [FE-07-test-results.md](./FE-07-test-results.md) | Bao gồm test mock và giới hạn timeout E2E |
| Ảnh bằng chứng UI | [`fe08-evidence/`](./fe08-evidence/) | Chụp từ browser; các mã sinh viên là dữ liệu mẫu |
| Postman Collection Backend | [StudentPortal.postman_collection.json](../../backend/tichhopapi/StudentPortal.postman_collection.json) | Thuộc gói Backend do SV2 cung cấp |

Hai URL mặc định được quản lý trong `src/config/api.ts` và có thể cấu hình qua
`VITE_ACADEMIC_API_BASE_URL` / `VITE_FINANCE_API_BASE_URL`. Biến Vite được đưa
vào bundle trình duyệt, vì vậy không dùng chúng để chứa thông tin bí mật.
`.env.local` bị Git bỏ qua. Các file `src/mocks/*.json` chỉ được dùng làm fixture
cho unit test; ứng dụng không dùng mock làm dữ liệu fallback.

## Contract alignment

Không thay đổi endpoint, tên trường JSON hoặc response contract. Tài liệu SRS có
chỗ mô tả thứ tự gọi API chưa thống nhất (gọi đồng thời hoặc tuần tự); FR-02 và
kế hoạch FE yêu cầu gọi đồng thời, nên Portal dùng `Promise.allSettled()` để giữ
kết quả độc lập. Nếu nhóm muốn đổi quy tắc này, cần SV1/SV2 xác nhận và cập nhật
đặc tả chung trước khi sửa code.

## Kết quả xác minh FE-08

### Cài đặt, build và unit test

Chạy standalone validation từ `frontend/`: `npm ci` thành công,
`npm run build` thành công, `npm test` thành công với 2 test files / 7 tests,
và Vite trả HTTP 200 cho trang chủ. Môi trường đã kiểm tra là Node.js 22.22.1,
npm 10.9.4.

### Browser với hai Backend API thật

Hai profile Spring Boot được chạy độc lập ở cổng 8001/8002. Browser truy cập
Portal trên `127.0.0.1:5173`; CORS cho phép Portal gọi cả hai API. Trạng thái
HTTP dưới đây được quan sát trong browser khi thực hiện từng lượt tra cứu.

| Test Case | Kết quả thực tế | Bằng chứng |
|---|---|---|
| TC-01 — Success | Academic 200 và Finance 200; hiển thị Nguyễn Văn An, công nợ 5.000.000 VND | [Ảnh TC-01](./fe08-evidence/TC-01-real-api-success.png) |
| TC-03 — Not found | Academic 404 và Finance 404; hai thẻ báo không tìm thấy mã `B24DCCC999` | [Ảnh TC-03](./fe08-evidence/TC-03-real-api-not-found.png) |
| TC-04 — Partial rendering | Academic 200 hiển thị Phạm Minh Dung; Finance 404; dữ liệu Academic vẫn được giữ | [Ảnh TC-04](./fe08-evidence/TC-04-real-api-partial.png) |
| TC-05 — Invalid input | `123@abc` hiển thị lỗi validation; ghi nhận 0 request tới hai API | [Ảnh TC-05](./fe08-evidence/TC-05-invalid-input.png) |
| TC-06 — Network error | Finance dừng; Academic 200 vẫn hiển thị; Finance `ERR_CONNECTION_REFUSED` và có nút thử lại | [Ảnh TC-06](./fe08-evidence/TC-06-real-api-finance-unavailable.png) |

Ảnh chụp thể hiện UI sau từng kịch bản; chúng không chứa Network panel. Mã HTTP,
số request và lỗi kết nối được ghi nhận trong bảng trên từ lần chạy browser
tương ứng. Các kiểm thử 400/503 và timeout mock trước đây được ghi riêng trong
[FE-07](./FE-07-test-results.md), không tính là kiểm thử các phản hồi lỗi đó từ
Backend thật trong lượt FE-08 này.

## Bảng nghiệm thu

| STT | Tiêu chí | Kết quả kiểm tra | Trạng thái |
|---:|---|---|---|
| 1 | Source code được rà soát; không có debug marker hoặc mock trong luồng UI | Không tìm thấy `console.log/debug/info`, `debugger`, TODO/FIXME; mock chỉ được import trong unit test | Đạt |
| 2 | URL API và môi trường được hướng dẫn, không bàn giao secret | Có URL mặc định, `.env.example`, `.env.local` được ignore và cảnh báo không đưa secret vào `VITE_*` | Đạt |
| 3 | Thành viên khác cài đặt và khởi chạy Frontend theo README | `npm ci`, build, 7 unit tests và HTTP 200 đều qua | Đạt |
| 4 | Hướng dẫn chạy lại hai Backend và demo tích hợp | Có lệnh chạy hai profile độc lập và liên kết README Backend; đã xác minh hai GET 200 | Đạt |
| 5 | Request Flow/Sequence Diagram được bàn giao | Có sơ đồ và đối chiếu code trong FE-06 | Đạt |
| 6 | Có bảng test và ảnh cho success, not-found, invalid input, service error | Có kết quả thực tế và 5 ảnh UI trong `fe08-evidence/` | Đạt |
| 7 | Timeout 5000ms được xác minh Browser-to-Backend | FE-07 mới xác minh timeout UI bằng mock và API delay riêng; chưa có bằng chứng E2E nối liền | Chưa đạt |
| 8 | SV2 xác nhận API Contract/Collection cuối và SV1 xác nhận nghiệm thu | Tài liệu hiện có trong repo; chưa có xác nhận bàn giao cuối từ SV1/SV2 | Chờ xác nhận |

## Việc còn lại / phối hợp

- **SV2:** hỗ trợ kịch bản Browser-to-Backend timeout với `?delay=6000` qua test
  proxy/rewrite hoặc cách kiểm thử được nhóm thống nhất; xác nhận Endpoint/API
  Contract và Postman Collection là bản cuối.
- **SV1:** rà soát bảng kết quả và ảnh bằng chứng, sau đó xác nhận nghiệm thu.
- Không thay đổi endpoint hay API Contract để phục vụ timeout test. Cho tới khi
  hai việc trên được xác nhận, FE-08 được bàn giao ở trạng thái **chưa nghiệm thu
  cuối**, không coi toàn bộ DoD là hoàn tất.
