# Student Portal Frontend — FE-01 đến FE-06

## Hiện trạng môi trường

- Dự án Frontend đã tồn tại tại `frontend/`; không tạo lại project.
- Công nghệ hiện có: React 19, TypeScript 5.9, Vite 7.
- Môi trường kiểm tra: Node.js 22.22.1, npm 10.9.4.
- Package manager: npm; dependencies đã có trong `package-lock.json`.
- FE-01 chuẩn bị cấu trúc và cấu hình. FE-02 bổ sung giao diện responsive; FE-03 thêm validation mã sinh viên.
- FE-04 kết nối hai API thật qua service riêng, timeout độc lập 5000ms và hiển thị kết quả/lỗi tách biệt.

## Phạm vi Frontend theo SRS

- Nhập mã sinh viên, chuẩn hóa và kiểm tra định dạng trước khi gửi yêu cầu.
- Hiển thị độc lập kết quả Academic và Finance.
- Gọi hai API tra cứu, cung cấp loading, kết quả một phần, thông báo lỗi và thử lại.
- Không kết nối trực tiếp cơ sở dữ liệu; không xây dựng chức năng thanh toán POST trên Portal.

## FE-05 — UI state và xử lý lỗi

Academic và Finance giữ state độc lập theo các trạng thái `idle`, `loading`,
`success`, `not-found`, `service-error`, `network-error`, `timeout` và `error`.
Mỗi thẻ chỉ hiển thị retry cho lỗi của chính dịch vụ đó; retry không gọi lại
dịch vụ đã thành công. Thay đổi mã hoặc làm mới sẽ xóa kết quả hiện tại và làm
vô hiệu hóa mọi response thuộc lượt tra cứu cũ, tránh render dữ liệu sai sinh viên.
Timeout vẫn được áp dụng riêng từng request ở mức 5000ms bởi API service.

## FE-06 — Request Flow / Sequence Diagram

Sơ đồ Mermaid, thuyết minh luồng, đối chiếu API Contract/Frontend và bảng nghiệm thu
nằm trong [docs/FE-06-request-flow.md](./docs/FE-06-request-flow.md).

## API Contract ghi nhận từ SRS

Contract dưới đây được đối chiếu với `Tài liệu phân tích.docx`, `Ke_Hoach_Task_Decomposition_SV3.docx` và backend hiện có. Đã khởi động riêng profile `academic` trên cổng 8001 và profile `finance` trên cổng 8002, xác minh cả hai trả HTTP 200 cùng JSON envelope và field camelCase như mô tả.

| Dịch vụ | Method và URL | Các trường trong `data` | HTTP status |
|---|---|---|---|
| Academic, port 8001 | `GET /api/academic/students/{studentId}` | `studentId`, `fullName`, `dateOfBirth`, `gender`, `className`, `major`, `academicStatus` | `200`, `400`, `404`, `503` |
| Finance, port 8002 | `GET /api/finance/tuition/{studentId}` | `studentId`, `semester`, `totalFee`, `paidAmount`, `remainingDebt`, `currency`, `dueDate`, `paymentStatus` | `200`, `400`, `404`, `503` |

Base URL mặc định lần lượt là `http://localhost:8001` và `http://localhost:8002`. Response thành công có cấu trúc `{ "status": "success", "service": "...", "data": { ... } }`. Response lỗi theo SRS dùng các key `status`, `errorCode`, `message`: `400 INVALID_INPUT`, `404 STUDENT_NOT_FOUND`, `503 SERVICE_UNAVAILABLE`. Network Error và timeout không phải HTTP status.

SRS đặt quy tắc mã sinh viên `trim()`, `toUpperCase()`, độ dài 10 ký tự và regex `^B\d{2}[A-Z]{4}\d{3}$`. Timeout là 5000ms cho từng request. SRS có chỗ mô tả gọi đồng thời hoặc tuần tự; FR-02 và kế hoạch FE yêu cầu gọi đồng thời, vì vậy Portal dùng `Promise.allSettled()`.

## Cấu trúc đã chuẩn bị

```text
frontend/
├── .env.example
├── README.md
└── src/
    ├── assets/
    ├── components/
    ├── config/
    │   └── api.ts
    ├── mocks/
    │   ├── academic.json
    │   └── finance.json
    ├── services/
    │   ├── academicService.ts
    │   ├── apiRequest.ts
    │   ├── apiRequest.test.ts
    │   └── financeService.ts
    ├── styles/
    ├── types/
    │   ├── lookup.ts
    │   └── portal.ts
    ├── utils/
    │   ├── formatters.ts
    │   └── studentIdValidation.ts
    └── vite-env.d.ts
```

`components/` chứa SearchBar và hai thẻ kết quả độc lập. `services/` tách Academic, Finance và HTTP/JSON dùng chung; `types/` định nghĩa schema camelCase. `styles/` chứa stylesheet responsive; `utils/` chứa formatter và validation.

## Cấu hình API

- `src/config/api.ts`: base URL, endpoint builder và timeout chung 5000ms.
- `.env.example`: biến `VITE_ACADEMIC_API_BASE_URL` và `VITE_FINANCE_API_BASE_URL`. Khi không khai báo, dùng localhost port 8001/8002.
- `src/vite-env.d.ts`: khai báo kiểu cho các biến môi trường Vite.
- `src/services/apiRequest.ts`: GET JSON, timeout bằng AbortController, kiểm tra HTTP status, phân biệt HTTP/Network/Timeout/JSON contract errors và ghi log chẩn đoán trong môi trường phát triển.
- `src/services/academicService.ts` và `src/services/financeService.ts`: gọi endpoint tương ứng, xác nhận envelope, service name và field/type response theo contract.
- `src/App.tsx`: gửi hai request đồng thời bằng `Promise.allSettled()`, xóa dữ liệu cũ trước lookup và cập nhật trạng thái từng card độc lập.

Khi chạy `npm run dev`, mở DevTools → Console rồi tra cứu để xem log `[Student Portal API]`. `Request started` xác nhận frontend bắt đầu gửi request; `Response received` xác nhận nhận được HTTP response (kể cả lỗi HTTP); `Request failed` hiển thị Network Error hoặc Timeout. HTTP 4xx/5xx vẫn có nghĩa là đã kết nối tới server; nếu trình duyệt báo Network Error, kiểm tra backend, cổng và cấu hình CORS. Log che `studentId` và không được bật trong production.

## Mock JSON

- `src/mocks/academic.json`: response Academic 200 theo envelope và field trong SRS.
- `src/mocks/finance.json`: response Finance 200 theo envelope và field trong SRS.
- Hai file được giữ làm fixture kiểm thử; UI mặc định hiện kết quả từ API, không dùng mock làm fallback im lặng.
- Ví dụ sử dụng mã `B24DCCC001` (Nguyễn Văn An); không hardcode dữ liệu mock vào UI.

## Checklist yêu cầu kỹ thuật cho các task tiếp theo

- [x] Tạo ô mã sinh viên, nút Tra cứu/Làm mới và hai khu vực kết quả độc lập.
- [x] Có trạng thái ban đầu trống, hướng dẫn cho người dùng và bố cục responsive desktop/mobile.
- [x] Dùng mock data để xác minh hiển thị cả hai thẻ.
- [x] Validation: trim, uppercase, không rỗng, 10 ký tự và regex; input sai không tiếp tục luồng tra cứu.
- [x] Dùng đúng GET endpoint, response envelope và JSON camelCase; đã kiểm tra backend thực tế.
- [x] Gọi Academic và Finance đồng thời; kết quả một dịch vụ không mất khi dịch vụ kia lỗi.
- [x] Timeout 5000ms riêng cho mỗi request; phân biệt HTTP 400/404/503, Network Error và Timeout.
- [x] Hiển thị loading, success, partial/not-found và service/timeout errors độc lập; mỗi thẻ có nút retry riêng.
- [x] Không giữ dữ liệu sinh viên trước đó khi tra cứu mã mới; lỗi API không làm crash giao diện.
- [x] Hiển thị ngày theo `DD/MM/YYYY`, tiền theo định dạng VND và trạng thái theo SRS.
- [x] Backend bật CORS; đã xác nhận request từ Vite và hai profile API chạy độc lập.
- [x] Đã kiểm thử success, 404 partial, invalid input và Network Error với API thật; các kịch bản 400/503 và timeout bằng mock được ghi riêng trong [FE-07 test results](./docs/FE-07-test-results.md).

## Hướng dẫn chạy Frontend

Mở PowerShell tại thư mục repository:

```powershell
cd frontend
npm ci
npm run dev
```

Yêu cầu môi trường đã kiểm tra: Node.js 22.22.1 và npm 10.9.4. Vite mặc định phục vụ tại `http://localhost:5173`. Nếu cần URL khác cho backend, sao chép `.env.example` thành `.env.local` bằng `Copy-Item .env.example .env.local`, chỉnh hai biến base URL rồi khởi động lại Vite. `.env.local` được bỏ qua bởi Git; không đưa thông tin bí mật vào biến `VITE_*` vì các giá trị này được đóng gói vào mã phía trình duyệt. Cấu hình URL không làm cho API hoạt động nếu backend chưa chạy.

## Chạy các dịch vụ local

Từ thư mục repository, build và kiểm thử Backend (cần JDK 21):

```powershell
cd backend\tichhopapi
.\mvnw.cmd test package
```

Mở hai terminal PowerShell riêng tại `backend\tichhopapi`, chạy mỗi lệnh trong terminal riêng:

```powershell
java -jar .\target\tichhopapi-0.0.1-SNAPSHOT.jar --spring.profiles.active=academic
```

```powershell
java -jar .\target\tichhopapi-0.0.1-SNAPSHOT.jar --spring.profiles.active=finance
```

Hai profile lần lượt nghe tại cổng 8001 và 8002. Sau đó mở terminal khác tại thư mục repository để chạy Frontend:

```powershell
cd frontend
npm run dev
```

Nhập `B24DCCC001` để thấy cả hai kết quả; `B24DCCC004` minh họa Academic thành công trong khi Finance trả 404. API backend bật CORS cho `/api/**`. Nếu không thể kết nối, kiểm tra hai process/port và cấu hình CORS; Portal hiển thị lỗi dịch vụ ở đúng thẻ, không thay bằng mock. Xem thêm hướng dẫn Backend trong [backend README](../backend/tichhopapi/README.md).

Kiểm tra build:

```powershell
npm run build
npm test
```

## Bảng nghiệm thu FE-01

| STT | Tiêu chí | Kết quả kiểm tra | Trạng thái |
|---:|---|---|---|
| 1 | Kiểm tra dự án và giữ nguyên công nghệ hiện có | React 19 + TypeScript 5.9 + Vite 7 đã tồn tại; không tạo lại project | Đạt |
| 2 | Chuẩn bị cấu trúc thư mục | Có `components/`, `services/`, `utils/`, `assets/`, `styles/`, `config/`, `mocks/` | Đạt |
| 3 | Quản lý URL API tập trung | Có base URL mặc định, endpoint builder và cấu hình qua biến môi trường | Đạt |
| 4 | Mock theo JSON schema SRS | Hai mock dùng envelope `status/service/data` và đầy đủ key camelCase | Đạt |
| 5 | Có checklist, hướng dẫn chạy và ghi nhận contract | Nội dung trong README này | Đạt |
| 6 | Frontend build được trên môi trường hiện tại | `npm run build` hoàn tất: TypeScript check và Vite production build thành công | Đạt |
| 7 | Frontend phục vụ được trên local | Vite trả HTTP 200 tại `http://127.0.0.1:5173/`; React entry được phục vụ | Đạt |
| 8 | Kết nối API thật tại port 8001/8002 | Đã xác minh GET Academic và Finance trả HTTP 200 theo schema SRS | Đạt (xác nhận sau ở FE-04) |

## Bảng nghiệm thu FE-04

| STT | Tiêu chí | Kết quả kiểm tra | Trạng thái |
|---:|---|---|---|
| 1 | Service riêng, URL tập trung, GET đúng endpoint | Hai service gọi qua `API_ENDPOINTS`; đã thấy đúng URL ở browser network | Đạt |
| 2 | Gửi studentId đã validation/chuẩn hóa | Nhập ` b24dccc001 ` gửi `B24DCCC001` tới cả hai API | Đạt |
| 3 | Hai API được gọi đồng thời, timeout độc lập 5000ms | Cả hai request phát cùng lượt; mô phỏng Academic chậm cho thấy lỗi timeout sau khoảng 5.5 giây, Finance vẫn thành công | Đạt |
| 4 | Parse response và map dữ liệu | Backend trả HTTP 200, envelope và field đúng; tên, công nợ hiển thị đúng | Đạt |
| 5 | Phân biệt HTTP/Network/Timeout và partial rendering | Backend thật: 404 và Network Error; Browser mock: 400, 503 và timeout; thẻ còn lại vẫn giữ dữ liệu | Đạt |
| 6 | CORS và API chạy local | Đã truy cập hai API từ Vite ở `localhost:5173`; backend cho phép CORS `*` | Đạt |
| 7 | Kiểm thử service và UI state Frontend | `npm test`: 2 files, 7 tests passed (xác nhận lại ở FE-08) | Đạt |
| 8 | FE build và Backend test | `npm run build`, `.\mvnw.cmd test` thành công | Đạt |

## Kiểm tra FE-05

`npm test` kiểm tra phân loại UI state và API error. Browser mock đã xác minh initial,
validation không gọi API, full success, partial 404, retry độc lập, 400/503,
Network Error, timeout 5000ms, khóa submit khi loading và loại bỏ response cũ.
FE-08 đã chạy lại với hai Backend profile thật cho success, not-found, partial
rendering, validation và Finance connection failure. Xem [FE-08 handover report](./docs/FE-08-handover.md);
Browser-to-Backend E2E cho delay/timeout và xác nhận nghiệm thu cuối của SV1 vẫn còn chờ.

## FE-08 — Đóng gói và bàn giao

- Hướng dẫn cài đặt/chạy, cấu hình API, Request Flow và kết quả kiểm thử được liên kết tại [docs/FE-08-handover.md](./docs/FE-08-handover.md).
- Ảnh chụp UI cho các luồng real-API success, not-found, partial, invalid input và service unavailable nằm trong `docs/fe08-evidence/`.
- FE-08 chưa được đánh dấu nghiệm thu cuối: còn chờ kiểm thử Browser-to-Backend cho timeout và xác nhận của SV1/SV2.
