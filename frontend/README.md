# Student Portal Frontend — FE-01 & FE-02

## Hiện trạng môi trường

- Dự án Frontend đã tồn tại tại `frontend/`; không tạo lại project.
- Công nghệ hiện có: React 19, TypeScript 5.9, Vite 7.
- Môi trường kiểm tra: Node.js 22.22.1, npm 10.9.4.
- Package manager: npm; dependencies đã có trong `package-lock.json`.
- FE-01 chuẩn bị cấu trúc, cấu hình và dữ liệu mẫu. FE-02 bổ sung giao diện tra cứu responsive, hiện dùng dữ liệu mẫu để xem trước.
- FE-03 đã bổ sung validation mã sinh viên; chưa tích hợp API thật (FE-04).

## Phạm vi Frontend theo SRS

- Nhập mã sinh viên, chuẩn hóa và kiểm tra định dạng trước khi gửi yêu cầu.
- Hiển thị độc lập kết quả Academic và Finance.
- Gọi hai API tra cứu, cung cấp loading, kết quả một phần, thông báo lỗi và thử lại.
- Không kết nối trực tiếp cơ sở dữ liệu; không xây dựng chức năng thanh toán POST trên Portal.

## API Contract ghi nhận từ SRS

Contract dưới đây được đối chiếu với `Tài liệu phân tích.docx` và `Ke_Hoach_Task_Decomposition_SV3.docx`. Backend trong workspace hiện mới có Spring Boot application skeleton, chưa có controller/endpoint; do đó chưa thể xác nhận phản hồi thực tế. Cần SV1/SV2 xác nhận contract trước khi tích hợp API thật ở FE-04.

| Dịch vụ | Method và URL | Các trường trong `data` | HTTP status |
|---|---|---|---|
| Academic, port 8001 | `GET /api/academic/students/{studentId}` | `studentId`, `fullName`, `dateOfBirth`, `gender`, `className`, `major`, `academicStatus` | `200`, `400`, `404`, `503` |
| Finance, port 8002 | `GET /api/finance/tuition/{studentId}` | `studentId`, `semester`, `totalFee`, `paidAmount`, `remainingDebt`, `currency`, `dueDate`, `paymentStatus` | `200`, `400`, `404`, `503` |

Base URL mặc định lần lượt là `http://localhost:8001` và `http://localhost:8002`. Response thành công có cấu trúc `{ "status": "success", "service": "...", "data": { ... } }`. Response lỗi theo SRS dùng các key `status`, `errorCode`, `message`: `400 INVALID_INPUT`, `404 STUDENT_NOT_FOUND`, `503 SERVICE_UNAVAILABLE`. Network Error và timeout không phải HTTP status.

SRS đặt quy tắc mã sinh viên `trim()`, `toUpperCase()`, độ dài 10 ký tự và regex `^B\d{2}[A-Z]{4}\d{3}$`. Timeout yêu cầu là 5000ms cho từng request. SRS có chỗ mô tả gọi đồng thời hoặc tuần tự; FR-02 và kế hoạch FE yêu cầu gọi đồng thời, nên ghi nhận gọi đồng thời làm chuẩn triển khai cho FE-04.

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
    ├── styles/
    ├── utils/
    └── vite-env.d.ts
```

`components/` chứa SearchBar và hai thẻ kết quả độc lập. `styles/` chứa stylesheet responsive; `utils/` chứa format ngày/tiền. `services/` và `assets/` hiện để dành cho task tiếp theo.

## Cấu hình API

- `src/config/api.ts`: base URL, endpoint builder và timeout chung 5000ms.
- `.env.example`: biến `VITE_ACADEMIC_API_BASE_URL` và `VITE_FINANCE_API_BASE_URL`. Khi không khai báo, dùng localhost port 8001/8002.
- `src/vite-env.d.ts`: khai báo kiểu cho các biến môi trường Vite.

## Mock JSON

- `src/mocks/academic.json`: response Academic 200 theo envelope và field trong SRS.
- `src/mocks/finance.json`: response Finance 200 theo envelope và field trong SRS.
- Ví dụ sử dụng mã `B24DCCC001` (Nguyễn Văn An); đây là dữ liệu mẫu, không được hardcode vào UI.

## Checklist yêu cầu kỹ thuật cho các task tiếp theo

- [x] Tạo ô mã sinh viên, nút Tra cứu/Làm mới và hai khu vực kết quả độc lập.
- [x] Có trạng thái ban đầu trống, hướng dẫn cho người dùng và bố cục responsive desktop/mobile.
- [x] Dùng mock data để xác minh hiển thị cả hai thẻ.
- [x] Validation: trim, uppercase, không rỗng, 10 ký tự và regex; input sai không tiếp tục luồng tra cứu.
- [ ] Dùng đúng URL, HTTP method và JSON camelCase trong API Contract đã được SV1/SV2 xác nhận.
- [ ] Gọi Academic và Finance đồng thời; kết quả một dịch vụ không bị mất khi dịch vụ kia lỗi.
- [ ] Timeout 5000ms riêng cho mỗi request; phân biệt 400, 404, 503, Network Error và Timeout.
- [ ] Có loading, success, partial/not-found, service error, timeout và retry phù hợp theo từng khu vực.
- [ ] Không giữ dữ liệu sinh viên trước đó khi tra cứu mã mới; không làm giao diện crash khi API lỗi.
- [ ] Hiển thị ngày theo `DD/MM/YYYY`, tiền theo định dạng VND và trạng thái theo SRS.
- [ ] Backend bật CORS cho Vite dev server; xác nhận hai API có thể chạy độc lập.
- [ ] Viết kiểm thử các tình huống thành công, validation, 404, partial response, lỗi dịch vụ và timeout.

## Hướng dẫn chạy Frontend

Mở PowerShell tại thư mục repository:

```powershell
cd frontend
npm install
npm run dev
```

Vite mặc định phục vụ tại `http://localhost:5173`. Nếu cần URL khác cho backend, sao chép `.env.example` thành `.env.local`, chỉnh hai biến base URL rồi khởi động lại Vite. Cấu hình URL không làm cho API hoạt động nếu backend chưa chạy.

Trong FE-02, nút Tra cứu hiển thị mock `B24DCCC001`; nút Làm mới xóa nội dung và đưa hai thẻ về trạng thái trống. FE-03 chuẩn hóa và kiểm tra mã trước khi bật luồng mock. Chưa có request tới backend.

Kiểm tra build:

```powershell
npm run build
```

## Bảng nghiệm thu FE-01

| STT | Tiêu chí | Kết quả kiểm tra | Trạng thái |
|---:|---|---|---|
| 1 | Kiểm tra dự án và giữ nguyên công nghệ hiện có | React 19 + TypeScript 5.9 + Vite 7 đã tồn tại; không tạo lại project | Đạt |
| 2 | Chuẩn bị cấu trúc thư mục | Có `components/`, `services/`, `utils/`, `assets/`, `styles/`, `config/`, `mocks/` | Đạt |
| 3 | Quản lý URL API tập trung | Có base URL mặc định, endpoint builder và cấu hình qua biến môi trường | Đạt |
| 4 | Mock theo JSON schema SRS | Hai mock dùng envelope `status/service/data` và đầy đủ key camelCase | Đạt |
| 5 | Có checklist, hướng dẫn chạy và ghi nhận contract | Nội dung trong README này; ghi rõ API chưa thể kiểm tra runtime | Đạt |
| 6 | Frontend build được trên môi trường hiện tại | `npm run build` hoàn tất: TypeScript check và Vite production build thành công | Đạt |
| 7 | Frontend phục vụ được trên local | Vite trả HTTP 200 tại `http://127.0.0.1:5173/`; React entry được phục vụ | Đạt |
| 8 | Kết nối API thật tại port 8001/8002 | Chưa có endpoint Backend trong source hiện tại | Chưa thể nghiệm thu; phụ thuộc SV2 |

FE-01 không bao gồm FE-02 (xây dựng giao diện). Chưa chuyển sang task tiếp theo.
