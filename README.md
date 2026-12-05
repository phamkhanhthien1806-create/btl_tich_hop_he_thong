# Student Portal – Hệ thống tra cứu thông tin sinh viên và học phí tích hợp

> **Học phần:** Nhập môn Tích hợp Hệ thống  
> **Chủ đề 04:** Tích hợp ứng dụng thông qua REST API và cổng thông tin Portal  
> **Mô hình tích hợp:** Application Interface Integration & Portal/UI-level Integration (Client-side Aggregation)

---

## Mục lục

1. [Tổng quan dự án (Project Overview)](#1-tổng-quan-dự-án-project-overview)
2. [Chức năng chính (Key Features)](#2-chức-năng-chính-key-features)
3. [Kiến trúc hệ thống (System Architecture)](#3-kiến-trúc-hệ-thống-system-architecture)
4. [Công nghệ sử dụng (Technology Stack)](#4-công-nghệ-sử-dụng-technology-stack)
5. [Cấu trúc dự án (Project Structure)](#5-cấu-trúc-dự-án-project-structure)
6. [Tài liệu API & Đối chiếu Contract (API Documentation)](#6-tài-liệu-api--đối-chiếu-contract-api-documentation)
7. [Hướng dẫn cài đặt (Installation & Setup)](#7-hướng-dẫn-cài-đặt-installation--setup)
8. [Hướng dẫn khởi chạy hệ thống (Running the Project)](#8-hướng-dẫn-khởi-chạy-hệ-thống-running-the-project)
9. [Hướng dẫn chạy lại Demo (Demo Reproduction Guide)](#9-hướng-dẫn-chạy-lại-demo-demo-reproduction-guide)
10. [Kiểm thử hệ thống (Testing Documentation)](#10-kiểm-thử-hệ-thống-testing-documentation)
11. [Cơ chế xử lý lỗi (Error Handling)](#11-cơ-chế-xử-lý-lỗi-error-handling)
12. [Hình ảnh minh họa (Screenshots & Demo Evidence)](#12-hình-ảnh-minh-họa-screenshots--demo-evidence)
13. [Phân công thành viên (Team Members & Responsibilities)](#13-phân-công-thành-viên-team-members--responsibilities)
14. [Phạm vi và giới hạn (Project Scope & Limitations)](#14-phạm-vi-và-giới-hạn-project-scope--limitations)
15. [Hướng phát triển trong tương lai (Future Improvements)](#15-hướng-phát-triển-trong-tương-lai-future-improvements)
16. [Xử lý lỗi thường gặp (Troubleshooting)](#16-xử-lý-lỗi-thường-gặp-troubleshooting)
17. [Dừng và khởi chạy lại hệ thống (Shutdown & Restart)](#17-dừng-và-khởi-chạy-lại-hệ-thống-shutdown--restart)

---

## 1. Tổng quan dự án (Project Overview)

### Giới thiệu
**Student Portal** là cổng thông tin web tích hợp cho phép người dùng nhập **Mã sinh viên** để tra cứu đồng thời và hiển thị tổng hợp thông tin từ hai hệ thống dịch vụ độc lập:
- **Academic Service (Dịch vụ Đào tạo):** Quản lý và cung cấp hồ sơ học vụ sinh viên (họ tên, ngày sinh, giới tính, lớp hành chính, ngành học, tình trạng học tập).
- **Finance Service (Dịch vụ Tài chính):** Quản lý và cung cấp thông tin học phí, công nợ (học kỳ, tổng học phí, đã đóng, còn nợ, hạn nộp, trạng thái thanh toán) và hỗ trợ API cập nhật thanh toán học phí.

### Bài toán cần giải quyết & Mục tiêu
Trong thực tế, dữ liệu đào tạo và dữ liệu tài chính thường nằm ở các phân hệ tách biệt. Dự án giải quyết bài toán tích hợp thông tin lên một giao diện duy nhất mà **không truy cập trực tiếp cơ sở dữ liệu nguồn** từ Frontend. Mọi giao tiếp đều thực hiện qua **RESTful API** với định dạng **JSON (UTF-8)**.

### Phạm vi & Đối tượng sử dụng
- **Đối tượng sử dụng:** Sinh viên tra cứu thông tin cá nhân và công nợ học phí; giảng viên / cán bộ đánh giá đồ án môn học; lập trình viên tiếp nhận hoặc mở rộng hệ thống.
- **Phạm vi:** Hệ thống Prototype/Demo phục vụ học phần Nhập môn Tích hợp Hệ thống, sử dụng dữ liệu giả lập trong bộ nhớ (in-memory). Giao diện Student Portal thực hiện luồng tra cứu (`GET`), còn thao tác thanh toán (`POST`) được cung cấp ở tầng API của Finance Service để kiểm thử cập nhật dữ liệu.

---

## 2. Chức năng chính (Key Features)

Các chức năng đã được triển khai thực tế trong mã nguồn:

- **Nhập và chuẩn hóa mã sinh viên:** Tự động `trim()` khoảng trắng đầu/cuối và chuyển chữ in hoa (`toUpperCase()`) trước khi kiểm tra định dạng.
- **Kiểm tra dữ liệu đầu vào (Client & Server Validation):** Áp dụng quy tắc độ dài 10 ký tự và biểu thức chính quy `^B\d{2}[A-Z]{4}\d{3}$`. Nếu không hợp lệ ở giao diện, Frontend hiển thị thông báo lỗi và chặn không gửi request tới Backend.
- **Gọi API đồng thời và độc lập:** Frontend sử dụng `Promise.allSettled()` để gọi song song Academic API (`8001`) và Finance API (`8002`).
- **Tổng hợp và hiển thị dữ liệu thống nhất:** Trình bày hai thẻ kết quả tách biệt (**Thông tin học vụ** và **Thông tin học phí**), định dạng ngày `DD/MM/YYYY` và tiền tệ `VND`.
- **Trạng thái Loading & Khóa submit:** Hiển thị spinner loading độc lập trên từng thẻ và vô hiệu hóa nút bấm khi đang tra cứu; tự động hủy hiệu lực kết quả của lượt tra cứu cũ nếu người dùng nhập mã mới hoặc bấm **Làm mới**.
- **Partial Rendering (Hiển thị từng phần):** Khi một dịch vụ trả `404`, `503`, `Network Error` hoặc `Timeout`, dịch vụ còn lại vẫn hiển thị dữ liệu bình thường.
- **Thử lại độc lập (Per-card Retry):** Mỗi thẻ khi gặp lỗi đều có nút **Thử lại** chỉ gọi lại đúng dịch vụ đang lỗi, không gọi lại dịch vụ đã thành công.
- **Giả lập lỗi và độ trễ ở Backend:** Hỗ trợ query parameter `?unavailable=true` (trả HTTP `503`) và `?delay=<ms>` (trì hoãn `0`–`10000` ms) trên cả hai dịch vụ để phục vụ kiểm thử.
- **Cập nhật thanh toán học phí (Backend API):** Finance Service cung cấp endpoint `POST /api/finance/tuition/{studentId}/pay` cập nhật số tiền đã đóng, số tiền còn nợ và trạng thái thanh toán trong bộ nhớ.

---

## 3. Kiến trúc hệ thống (System Architecture)

### Mô hình tích hợp
Hệ thống áp dụng **Application Interface Integration** kết hợp **Portal/UI-level Integration**:
1. **Student Portal (Frontend – Port `5173`):** Đóng vai trò điều phối tại tầng giao diện (**Client-side Aggregation**). Không kết nối trực tiếp cơ sở dữ liệu; chỉ gửi HTTP `GET` tới hai API, kiểm tra JSON contract và cập nhật state độc lập cho từng thẻ.
2. **Academic Service (Backend – Profile `academic`, Port `8001`):** Tiến trình Spring Boot độc lập chứa dữ liệu giả lập hồ sơ sinh viên trong bộ nhớ.
3. **Finance Service (Backend – Profile `finance`, Port `8002`):** Tiến trình Spring Boot độc lập chứa dữ liệu giả lập học phí trong bộ nhớ (`ConcurrentHashMap`).
4. **REST API & JSON:** Trao đổi dữ liệu qua HTTP/HTTPS với `Content-Type: application/json;charset=UTF-8`, hỗ trợ CORS cho `/api/**`.

### Sơ đồ kiến trúc tổng quan

```mermaid
flowchart LR
    User["Người dùng (Trình duyệt)"] -->|"1. Nhập MSSV & Tra cứu"| Portal["Student Portal\n(React + Vite :5173)"]
    Portal -->|"2a. GET /api/academic/students/{studentId}\n(Timeout 5000ms)"| Academic["Academic Service\n(Spring Boot :8001)"]
    Portal -->|"2b. GET /api/finance/tuition/{studentId}\n(Timeout 5000ms)"| Finance["Finance Service\n(Spring Boot :8002)"]
    Academic -->|"3a. JSON Response (200/400/404/503)"| Portal
    Finance -->|"3b. JSON Response (200/400/404/503)"| Portal
    Portal -->|"4. Tổng hợp & Partial Rendering"| User
    Tester["Postman / curl"] -->|"POST /api/finance/tuition/{studentId}/pay"| Finance
```

### Luồng xử lý tra cứu (Request Flow)

```mermaid
sequenceDiagram
    participant User as "User"
    participant Portal as "Student Portal"
    participant Academic as "Academic API (:8001)"
    participant Finance as "Finance API (:8002)"

    User->>Portal: Nhập mã sinh viên & bấm Tra cứu
    Portal->>Portal: trim(), toUpperCase(), kiểm tra ^B\d{2}[A-Z]{4}\d{3}$
    alt Đầu vào không hợp lệ
        Portal-->>User: Hiện thông báo lỗi validation (không gửi API request)
    else Đầu vào hợp lệ
        Portal-->>User: Hiện trạng thái Loading trên cả 2 thẻ
        par Gọi Academic API
            Portal->>Academic: GET /api/academic/students/{studentId} (timeout 5000ms)
            Academic-->>Portal: 200 JSON / 400 / 404 / 503 / Network Error / Timeout
            Portal-->>User: Cập nhật thẻ Academic độc lập
        and Gọi Finance API
            Portal->>Finance: GET /api/finance/tuition/{studentId} (timeout 5000ms)
            Finance-->>Portal: 200 JSON / 400 / 404 / 503 / Network Error / Timeout
            Portal-->>User: Cập nhật thẻ Finance độc lập
        end
        Portal->>Portal: Promise.allSettled() hoàn tất cả 2 luồng
    end
```

---

## 4. Công nghệ sử dụng (Technology Stack)

| Nhóm | Công nghệ / Thư viện | Phiên bản (xác minh từ cấu hình) | Vai trò |
|---|---|---|---|
| **Frontend** | TypeScript | `~5.9.3` | Ngôn ngữ chính cho mã nguồn Frontend, kiểm tra kiểu tĩnh |
| | React & React DOM | `^19.2.0` | Xây dựng giao diện và quản lý state từng thẻ độc lập |
| | Vite & `@vitejs/plugin-react` | `^7.3.0` / `^5.1.0` | Dev server (`5173`), bundler và nạp biến môi trường `VITE_*` |
| | CSS (`portal.css`) | CSS3 | Giao diện responsive Desktop/Mobile |
| **Backend** | Java (JDK) | `21` | Ngôn ngữ và runtime cho Backend |
| | Spring Boot (`webmvc`, `validation`) | `4.1.2` | Xây dựng RESTful API, validation và tách profile `academic`/`finance` |
| | Lombok | Theo Spring Boot Parent | Hỗ trợ biên dịch Java (`maven-compiler-plugin`) |
| | Maven Wrapper (`mvnw` / `mvnw.cmd`) | Kèm trong repo | Quản lý dependencies, build và chạy Backend không cần cài Maven trước |
| **API & Giao tiếp** | RESTful API (HTTP `GET`, `POST`) | HTTP/1.1 | Giao tiếp giữa Portal, Postman và hai Backend Service |
| | JSON UTF-8 | `application/json;charset=UTF-8` | Định dạng trao đổi dữ liệu |
| | CORS (`WebMvcConfigurer`) | Tích hợp trong Spring Boot | Cho phép `allowedOrigins("*")` với `GET`, `POST` trên `/api/**` |
| | Browser Fetch + `AbortController` | Chuẩn Web API | Gọi API bất đồng bộ và áp đặt timeout 5000ms độc lập |
| **Testing & Tools** | Vitest | `^5.1.2` | Unit test cho `apiRequest` và `lookup` state ở Frontend |
| | JUnit / Spring Boot Test | Theo Spring Boot `4.1.2` | Kiểm thử context load của ứng dụng Backend |
| | Postman | Collection v2.1.0 | Kiểm thử API theo bộ TC-01 đến TC-08 |
| | Git | - | Quản lý phiên bản mã nguồn |

---

## 5. Cấu trúc dự án (Project Structure)

```text
tich-hop-api/
├── README.md                                        # Tài liệu tổng hợp & hướng dẫn bàn giao dự án (file này)
├── .gitignore
├── backend/
│   └── tichhopapi/                                  # Mã nguồn Backend (Spring Boot đa profile)
│       ├── pom.xml                                  # Cấu hình Maven, Java 21, Spring Boot 4.1.2
│       ├── mvnw / mvnw.cmd                          # Maven Wrapper cho Linux/macOS và Windows
│       ├── README.md                                # Hướng dẫn riêng cho Backend
│       ├── StudentPortal.postman_collection.json    # Postman Collection (TC-01 đến TC-08)
│       └── src/
│           ├── main/
│           │   ├── java/com/demo/tichhopapi/
│           │   │   ├── TichhopapiApplication.java           # Entry point Spring Boot
│           │   │   ├── academic/
│           │   │   │   ├── AcademicController.java          # REST Controller profile academic (:8001)
│           │   │   │   └── AcademicService.java             # Dữ liệu giả lập học vụ (4 sinh viên)
│           │   │   ├── finance/
│           │   │   │   ├── FinanceController.java           # REST Controller profile finance (:8002)
│           │   │   │   └── FinanceService.java              # Dữ liệu giả lập học phí & xử lý thanh toán
│           │   │   └── api/
│           │   │       ├── ApiContract.java                 # Validate MSSV, giả lập delay/unavailable, Envelope
│           │   │       ├── ApiCorsConfiguration.java        # Cấu hình CORS cho /api/**
│           │   │       └── ApiErrorHandler.java             # Chuẩn hóa JSON lỗi (400, 404, 503)
│           │   └── resources/
│           │       ├── application.properties               # Profile mặc định (finance)
│           │       ├── application-academic.properties      # Cấu hình cổng 8001 cho Academic Service
│           │       └── application-finance.properties       # Cấu hình cổng 8002 cho Finance Service
│           └── test/java/com/demo/tichhopapi/
│               └── TichhopapiApplicationTests.java          # Test khởi tạo Spring context
├── frontend/                                        # Mã nguồn Frontend (Student Portal)
│   ├── package.json                                 # Scripts (dev, build, preview, test) & dependencies
│   ├── package-lock.json
│   ├── .env.example                                 # Mẫu biến môi trường VITE_ACADEMIC_API_BASE_URL / VITE_FINANCE_API_BASE_URL
│   ├── index.html
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── README.md                                    # Tài liệu chi tiết các task Frontend (FE-01 đến FE-08)
│   ├── docs/
│   │   ├── FE-06-request-flow.md                    # Sơ đồ Sequence Diagram & đối chiếu SRS
│   │   ├── FE-07-test-results.md                    # Báo cáo kết quả kiểm thử Frontend
│   │   ├── FE-08-handover.md                        # Báo cáo bàn giao Frontend
│   │   └── fe08-evidence/                           # Ảnh chụp màn hình minh họa kết quả kiểm thử
│   └── src/
│       ├── App.tsx                                  # Điều phối gọi song song 2 API & quản lý state độc lập
│       ├── main.tsx                                 # Entry point React
│       ├── vite-env.d.ts                            # Khai báo kiểu biến môi trường Vite
│       ├── config/api.ts                            # Quản lý Base URL, Endpoint builder và timeout 5000ms
│       ├── components/
│       │   ├── SearchBar.tsx                        # Form nhập mã sinh viên, validation và nút Làm mới
│       │   ├── AcademicCard.tsx                     # Hiển thị thông tin học vụ & lỗi/retry độc lập
│       │   └── FinanceCard.tsx                      # Hiển thị thông tin học phí & lỗi/retry độc lập
│       ├── services/
│       │   ├── apiRequest.ts                        # HTTP GET wrapper, AbortController timeout, phân loại lỗi
│       │   ├── apiRequest.test.ts                   # Unit test cho apiRequest
│       │   ├── academicService.ts                   # Gọi Academic API và kiểm tra schema
│       │   └── financeService.ts                    # Gọi Finance API và kiểm tra schema
│       ├── types/
│       │   ├── portal.ts                            # Interface AcademicStudent & FinanceTuition
│       │   ├── lookup.ts                            # LookupState & ánh xạ lỗi sang UI state
│       │   └── lookup.test.ts                       # Unit test cho lookup state
│       ├── utils/
│       │   ├── studentIdValidation.ts               # Hàm trim, toUpperCase và kiểm tra regex MSSV
│       │   └── formatters.ts                        # Format ngày DD/MM/YYYY và tiền tệ VND
│       ├── mocks/
│       │   ├── academic.json                        # Fixture JSON mẫu Academic (dùng cho test)
│       │   └── finance.json                         # Fixture JSON mẫu Finance (dùng cho test)
│       └── styles/portal.css                        # Stylesheet responsive
└── Tài liệu phân tích .docx / Phan_Cong_Cong_Viec_Chu_De_04.docx / Ke_Hoach_Task_Decomposition_SV3.docx
```

---

## 6. Tài liệu API & Đối chiếu Contract (API Documentation)

### Quy tắc Mã sinh viên
- Chuẩn hóa: `trim()` và `toUpperCase()`.
- Độ dài: `10` ký tự.
- Biểu thức chính quy (Regex): `^B\d{2}[A-Z]{4}\d{3}$` (ví dụ: `B24DCCC001`).

### Tham số giả lập (Query Parameters – dùng chung cho các endpoint Backend)
- `delay` (mặc định `0`, hợp lệ `0`–`10000` ms): Trì hoãn phản hồi để kiểm thử timeout. Nếu ngoài khoảng `0`–`10000`, trả HTTP `400 INVALID_INPUT`.
- `unavailable` (mặc định `false`): Nếu `true`, trả ngay HTTP `503 SERVICE_UNAVAILABLE`.

---

### 6.1. Academic Service (`http://localhost:8001`)

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/academic/students/{studentId}` | Lấy thông tin hồ sơ học vụ theo mã sinh viên |

- **Path Parameter:** `studentId` (bắt buộc; nếu thiếu như `/api/academic/students/` vẫn được Controller map để trả `400 INVALID_INPUT`).
- **Response `200 OK`:**
```json
{
  "status": "success",
  "service": "academic-service",
  "data": {
    "studentId": "B24DCCC001",
    "fullName": "Nguyễn Văn An",
    "dateOfBirth": "2006-05-14",
    "gender": "Nam",
    "className": "D24CQCC01-B",
    "major": "Công nghệ thông tin",
    "academicStatus": "Đang học"
  }
}
```

---

### 6.2. Finance Service (`http://localhost:8002`)

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/finance/tuition/{studentId}` | Lấy thông tin học phí và công nợ theo mã sinh viên |
| `POST` | `/api/finance/tuition/{studentId}/pay` | Cập nhật thanh toán học phí cho sinh viên |

#### Chi tiết `GET /api/finance/tuition/{studentId}`
- **Response `200 OK`:**
```json
{
  "status": "success",
  "service": "finance-service",
  "data": {
    "studentId": "B24DCCC001",
    "semester": "2026-1",
    "totalFee": 15000000,
    "paidAmount": 10000000,
    "remainingDebt": 5000000,
    "currency": "VND",
    "dueDate": "2026-12-30",
    "paymentStatus": "Còn nợ"
  }
}
```

#### Chi tiết `POST /api/finance/tuition/{studentId}/pay`
- **Request Body (`application/json`):**
```json
{
  "amount": 5000000
}
```
  - Ràng buộc: `amount` phải là số nguyên dương (`> 0`, kiểu `long`, đơn vị VND) và không vượt quá `remainingDebt`.
- **Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Thanh toán học phí thành công",
  "data": {
    "studentId": "B24DCCC001",
    "paidAmount": 15000000,
    "remainingDebt": 0,
    "paymentStatus": "Đã hoàn thành"
  }
}
```

---

### 6.3. Cấu trúc Response Lỗi (Error Responses)

| HTTP Status | `errorCode` | Ý nghĩa | Ví dụ `message` |
|---|---|---|---|
| `400 Bad Request` | `INVALID_INPUT` | Mã sinh viên sai định dạng, `amount` không hợp lệ hoặc vượt quá công nợ, `delay` ngoài khoảng `0..10000` | `"Mã sinh viên không đúng định dạng quy định."` |
| `404 Not Found` | `STUDENT_NOT_FOUND` | Không tìm thấy mã sinh viên trong dịch vụ tương ứng | `"Không tìm thấy thông tin cho mã sinh viên B24DCCC999."` |
| `503 Service Unavailable` | `SERVICE_UNAVAILABLE` | Dịch vụ tạm thời gián đoạn (khi truyền `?unavailable=true`) | `"Dịch vụ tạm thời gián đoạn để bảo trì."` |

```json
{
  "status": "error",
  "errorCode": "STUDENT_NOT_FOUND",
  "message": "Không tìm thấy thông tin cho mã sinh viên B24DCCC999."
}
```

### 6.4. Ghi nhận đối chiếu giữa SRS, Backend và Frontend
- **Thứ tự gọi API:** Tài liệu SRS có chỗ đề cập gọi đồng thời hoặc tuần tự; theo FR-02 và thiết kế Frontend, Portal sử dụng `Promise.allSettled()` để gọi **đồng thời** cả hai API.
- **Chức năng thanh toán:** Portal Frontend chỉ gọi hai API `GET` theo đúng phạm vi SRS; endpoint `POST /api/finance/tuition/{studentId}/pay` được triển khai ở Finance Service để kiểm thử cập nhật công nợ từ Postman/curl.
- **Dữ liệu giả lập hiện có trong Backend:**
  - **Academic Service (`8001`):** Có 4 sinh viên (`B24DCCC001`, `B24DCCC002`, `B24DCCC003`, `B24DCCC004`).
  - **Finance Service (`8002`):** Có 4 sinh viên (`B24DCCC001`, `B24DCCC002`, `B24DCCC003`, `B24DCCC005`).
  - *Lưu ý:* `B24DCCC004` chỉ có ở Academic (Finance trả `404`), `B24DCCC005` chỉ có ở Finance (Academic trả `404`), `B24DCCC999` không có ở cả hai dịch vụ.

---

## 7. Hướng dẫn cài đặt (Installation & Setup)

### A. Yêu cầu môi trường (Prerequisites)

| Thành phần | Yêu cầu | Ghi chú |
|---|---|---|
| Hệ điều hành | Windows / macOS / Linux | Các lệnh mẫu bên dưới dùng PowerShell trên Windows |
| Java JDK | **JDK 21** | Bắt buộc theo `pom.xml` (`<java.version>21</java.version>`) |
| Maven | Không bắt buộc cài riêng | Dự án có sẵn Maven Wrapper (`.\mvnw.cmd` / `./mvnw`) |
| Node.js & npm | **Node.js 22.x** / **npm 10.x** | Đã xác minh trên Node.js `22.22.1`, npm `10.9.4` |
| Công cụ kiểm thử API | **Postman** (khuyến nghị) hoặc `curl` | Dùng để import `StudentPortal.postman_collection.json` |

Kiểm tra nhanh phiên bản trên máy:
```powershell
java -version
node -v
npm -v
```

### B. Clone Repository

```powershell
git clone https://github.com/HoangHuyDiet/tich-hop-api.git
cd tich-hop-api
```

### C. Cài đặt Dependencies

1. **Backend (Academic Service & Finance Service):**
   Hai dịch vụ dùng chung project Maven tại `backend\tichhopapi`. Tải dependencies và kiểm tra build/test:
   ```powershell
   cd backend\tichhopapi
   .\mvnw.cmd test package
   cd ..\..
   ```

2. **Frontend (Student Portal):**
   Cài đặt các gói npm theo `package-lock.json`:
   ```powershell
   cd frontend
   npm ci
   cd ..
   ```

### D. Cấu hình biến môi trường (Environment Configuration)

- **Backend:** Không cần tạo file `.env`. Cổng và tên ứng dụng đã được cấu hình sẵn trong:
  - `backend\tichhopapi\src\main\resources\application-academic.properties` (`server.port=8001`)
  - `backend\tichhopapi\src\main\resources\application-finance.properties` (`server.port=8002`)
- **Frontend:** Mặc định `frontend\src\config\api.ts` trỏ tới `http://localhost:8001` và `http://localhost:8002`. Nếu cần thay đổi URL Backend, sao chép file `.env.example` thành `.env.local` trong thư mục `frontend`:
  ```powershell
  cd frontend
  Copy-Item .env.example .env.local
  ```

| Biến môi trường | Mô tả | Giá trị mặc định |
|---|---|---|
| `VITE_ACADEMIC_API_BASE_URL` | Base URL của Academic Service | `http://localhost:8001` |
| `VITE_FINANCE_API_BASE_URL` | Base URL của Finance Service | `http://localhost:8002` |

> **Lưu ý bảo mật:** File `.env.local` đã được Git bỏ qua (`.gitignore`). Không lưu API key, mật khẩu hoặc token vào các biến `VITE_*` vì giá trị của chúng được đóng gói vào mã JavaScript phía trình duyệt.

---

## 8. Hướng dẫn khởi chạy hệ thống (Running the Project)

Hệ thống gồm **3 tiến trình chạy song song**, do đó cần mở **3 cửa sổ Terminal (PowerShell) riêng biệt**.

### Bước 1: Khởi chạy Academic Service (Terminal 1)
Tại thư mục gốc dự án (`tich-hop-api`):
```powershell
cd backend\tichhopapi
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=academic
```
*(Hoặc nếu đã build JAR bằng `.\mvnw.cmd package`: `java -jar .\target\tichhopapi-0.0.1-SNAPSHOT.jar --spring.profiles.active=academic`)*

- **Cổng hoạt động:** `8001`
- **Kiểm tra nhanh:** Mở trình duyệt hoặc chạy PowerShell `Invoke-RestMethod http://localhost:8001/api/academic/students/B24DCCC001` → Trả về JSON với `"service": "academic-service"`.

### Bước 2: Khởi chạy Finance Service (Terminal 2)
Mở Terminal thứ 2 tại thư mục gốc dự án:
```powershell
cd backend\tichhopapi
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=finance
```
*(Hoặc chạy JAR: `java -jar .\target\tichhopapi-0.0.1-SNAPSHOT.jar --spring.profiles.active=finance`)*

- **Cổng hoạt động:** `8002`
- **Kiểm tra nhanh:** `Invoke-RestMethod http://localhost:8002/api/finance/tuition/B24DCCC001` → Trả về JSON với `"service": "finance-service"`.

### Bước 3: Khởi chạy Student Portal Frontend (Terminal 3)
Mở Terminal thứ 3 tại thư mục gốc dự án:
```powershell
cd frontend
npm run dev
```
- **Cổng hoạt động:** `5173`
- **URL truy cập:** `http://localhost:5173` (hoặc `http://127.0.0.1:5173`)

### Bước 4: Kiểm tra kết nối toàn bộ hệ thống
1. Mở `http://localhost:5173` trên trình duyệt (Chrome/Edge).
2. Mở DevTools (**F12**) → tab **Network** và **Console**.
3. Nhập `B24DCCC001` và bấm **Tra cứu**.
4. Xác nhận:
   - Tab Network xuất hiện 2 request `GET` tới `localhost:8001` và `localhost:8002` đều trả về `200 OK` (không lỗi CORS).
   - Giao diện hiển thị đầy đủ thông tin **Nguyễn Văn An** (Academic) và **Còn nợ 5.000.000 VND** (Finance).

---

## 9. Hướng dẫn chạy lại Demo (Demo Reproduction Guide)

Đảm bảo cả 3 tiến trình (Academic `:8001`, Finance `:8002`, Frontend `:5173`) đang chạy trước khi thực hiện.

### Demo 1 – Tra cứu thành công (Còn nợ học phí)
- **Mục đích:** Xác minh Portal gọi đồng thời hai API và tổng hợp dữ liệu thành công.
- **Đầu vào:** `B24DCCC001` (hoặc thử nhập ` b24dccc001 ` để kiểm tra chuẩn hóa trim + uppercase).
- **Thao tác:** Nhập mã vào ô tìm kiếm → bấm **Tra cứu**.
- **Kết quả mong đợi:**
  - Academic API trả `200`, Finance API trả `200`.
  - Thẻ Academic hiển thị: `Nguyễn Văn An`, ngày sinh `14/05/2006`, lớp `D24CQCC01-B`, ngành `Công nghệ thông tin`, trạng thái `Đang học`.
  - Thẻ Finance hiển thị: Học kỳ `2026-1`, Tổng học phí `15.000.000 VND`, Đã thanh toán `10.000.000 VND`, Số tiền còn nợ `5.000.000 VND`, Hạn nộp `30/12/2026`, trạng thái `Còn nợ`.

### Demo 2 – Sinh viên đã hoàn thành học phí
- **Mục đích:** Kiểm tra trạng thái thanh toán đã hoàn thành và số nợ bằng `0`.
- **Đầu vào:** `B24DCCC002`.
- **Thao tác:** Nhập `B24DCCC002` → bấm **Tra cứu**.
- **Kết quả mong đợi:**
  - Hai API trả `200`.
  - Thẻ Academic hiển thị `Trần Thị Bình`.
  - Thẻ Finance hiển thị Số tiền còn nợ `0 VND`, badge trạng thái màu xanh **`Đã hoàn thành`**.

### Demo 3 – Không tìm thấy dữ liệu ở cả hai dịch vụ
- **Mục đích:** Xác minh xử lý lỗi HTTP `404` đồng thời mà không làm crash giao diện.
- **Đầu vào:** `B24DCCC999`.
- **Thao tác:** Nhập `B24DCCC999` → bấm **Tra cứu**.
- **Kết quả mong đợi:**
  - Cả hai API trả HTTP `404` (`STUDENT_NOT_FOUND`).
  - Thẻ Academic báo: *"Không tìm thấy thông tin học vụ cho mã B24DCCC999."*
  - Thẻ Finance báo: *"Không tìm thấy thông tin học phí cho mã B24DCCC999."*
  - Mỗi thẻ đều có nút **Thử lại** riêng.

### Demo 4 – Partial Rendering (Dữ liệu lệch giữa hai dịch vụ)
- **Mục đích:** Chứng minh một dịch vụ trả `404` không làm mất dữ liệu của dịch vụ thành công.
- **Đầu vào:** `B24DCCC004` (chỉ có trong Academic Service).
- **Thao tác:** Nhập `B24DCCC004` → bấm **Tra cứu**.
- **Kết quả mong đợi:**
  - Academic API trả `200`: Thẻ Academic hiển thị bình thường thông tin **Phạm Minh Dung**.
  - Finance API trả `404`: Thẻ Finance báo *"Không tìm thấy thông tin học phí cho mã B24DCCC004."* kèm nút **Thử lại**.
  - *(Có thể thử thêm mã `B24DCCC005` để thấy chiều ngược lại: Academic `404`, Finance `200` hiển thị công nợ `1.000.000 VND`.)*

### Demo 5 – Input Validation (Chặn dữ liệu sai tại Frontend)
- **Mục đích:** Xác minh dữ liệu không hợp lệ bị chặn trước khi gọi Backend.
- **Đầu vào:** Chuỗi rỗng `""`, sau đó là `123@abc`.
- **Thao tác:** Xóa Log trong tab **Network** (DevTools) → để trống ô nhập và bấm **Tra cứu** → nhập `123@abc` và bấm **Tra cứu**.
- **Kết quả mong đợi:**
  - Giao diện hiển thị thông báo: *"Mã sinh viên không hợp lệ. Vui lòng nhập đúng định dạng (VD: B24DCCC001)."*
  - Tab **Network** ghi nhận **0 request** gửi tới cổng `8001` hoặc `8002`.

### Demo 6 – Backend Service Error (Ngắt một dịch vụ hoặc giả lập `503`)
- **Mục đích:** Chứng minh tính độc lập khi một Backend ngừng hoạt động hoặc trả `503`.
- **Cách 1 – Tắt tiến trình Finance Service (kiểm thử trên Portal):**
  1. Tại Terminal 2 (Finance Service), nhấn `Ctrl + C` để dừng dịch vụ.
  2. Trên Portal, nhập `B24DCCC001` và bấm **Tra cứu**.
  3. **Kết quả mong đợi:** Thẻ Academic vẫn hiển thị **Nguyễn Văn An** (`200 OK`); thẻ Finance báo *"Không thể kết nối tới dịch vụ Tài chính. Kiểm tra Backend và CORS."* (`ERR_CONNECTION_REFUSED`) kèm nút **Thử lại**.
  4. Khởi động lại Finance Service ở Terminal 2, sau đó bấm nút **Thử lại** ngay trên thẻ Finance → thẻ Finance tải lại thành công dữ liệu mà không cần tải lại thẻ Academic.
- **Cách 2 – Giả lập HTTP `503` qua API (Postman / `curl`):**
  ```powershell
  curl.exe "http://localhost:8002/api/finance/tuition/B24DCCC001?unavailable=true"
  ```
  - **Kết quả mong đợi:** Trả HTTP `503` với `"errorCode": "SERVICE_UNAVAILABLE"`.

### Demo 7 – Timeout (Độ trễ lớn hơn 5000ms)
- **Mục đích:** Kiểm tra khả năng chịu lỗi khi API phản hồi chậm hơn ngưỡng `5000ms` của Portal.
- **Lưu ý triển khai:** Portal gọi endpoint cố định `/api/academic/students/{studentId}` (không tự gắn `?delay=6000`). Do đó:
  1. **Kiểm tra độ trễ Backend thật (Postman / `curl`):**
     ```powershell
     curl.exe -w "\nTime: %{time_total}s\n" "http://localhost:8001/api/academic/students/B24DCCC001?delay=6000"
     ```
     - **Kết quả mong đợi:** Academic Service giữ kết nối khoảng 6 giây (`> 5000ms`) rồi trả HTTP `200`.
  2. **Kiểm tra Timeout trên giao diện Portal:** Có thể dùng tính năng **Request Blocking / Network Throttling** hoặc **Local Overrides / Mock Proxy** trên trình duyệt để trì hoãn request `:8001` quá `5000ms` (hoặc tham khảo kết quả kiểm thử Mock UI trong `frontend/docs/FE-07-test-results.md`).
  - **Kết quả mong đợi trên UI:** Sau ~5000ms, `AbortController` ngắt request đang chờ; thẻ bị chậm hiển thị *"Dịch vụ Đào tạo không phản hồi trong thời gian chờ 5000ms."* và giao diện không bị treo, thẻ còn lại vẫn hiển thị bình thường.

### Demo 8 – Cập nhật thanh toán học phí (`POST`) & Tra cứu lại trên Portal
- **Mục đích:** Kiểm tra đồng bộ dữ liệu sau khi cập nhật thanh toán trên Finance Service.
- **Điều kiện chuẩn bị:** Finance Service đang chạy với dữ liệu gốc (`B24DCCC001` còn nợ `5.000.000 VND`).
- **Các bước thực hiện:**
  1. Gửi `POST` thanh toán `5.000.000 VND` (qua Postman hoặc PowerShell):
     ```powershell
     Invoke-RestMethod -Method Post `
       -Uri "http://localhost:8002/api/finance/tuition/B24DCCC001/pay" `
       -ContentType "application/json" `
       -Body '{"amount": 5000000}'
     ```
  2. Kiểm tra Response trả về HTTP `200`: `paidAmount: 15000000`, `remainingDebt: 0`, `paymentStatus: "Đã hoàn thành"`.
  3. Kiểm tra lại bằng `GET` hoặc quay lại **Student Portal** (`http://localhost:5173`), nhập `B24DCCC001` và bấm **Tra cứu**.
- **Kết quả mong đợi:** Thẻ Finance trên Portal cập nhật hiển thị Đã thanh toán `15.000.000 VND`, Số tiền còn nợ `0 VND` và trạng thái **`Đã hoàn thành`**.
- *(Để đặt lại dữ liệu ban đầu của `B24DCCC001` cho lần demo sau, chỉ cần dừng và khởi động lại Finance Service.)*

---

## 10. Kiểm thử hệ thống (Testing Documentation)

### 10.1. Kiểm thử API bằng Postman
Repository cung cấp sẵn Postman Collection tại `backend/tichhopapi/StudentPortal.postman_collection.json`:
1. Mở Postman → chọn **Import** → chọn file `backend/tichhopapi/StudentPortal.postman_collection.json`.
2. Collection đã khai báo sẵn 2 biến mặc định:
   - `academicUrl`: `http://localhost:8001`
   - `financeUrl`: `http://localhost:8002`
3. Khởi động cả Academic Service và Finance Service, sau đó chạy các thư mục từ **TC-01** đến **TC-08** theo thứ tự:
   - **TC-01 · Còn nợ:** `B24DCCC001` (`200`, `remainingDebt = 5000000`)
   - **TC-02 · Đã đóng đủ:** `B24DCCC002` (`200`, `remainingDebt = 0`)
   - **TC-03 · Không tìm thấy:** `B24DCCC999` (`404`, `STUDENT_NOT_FOUND`)
   - **TC-04 · Dữ liệu lệch:** `B24DCCC004` (`200` / `404`) và `B24DCCC005` (`404` / `200`)
   - **TC-05 · Đầu vào sai:** `123%40abc`, rỗng, hoặc `POST` với `{"amount":0}` (`400`, `INVALID_INPUT`)
   - **TC-06 · Giả lập Finance gián đoạn:** `?unavailable=true` (`503`, `SERVICE_UNAVAILABLE`)
   - **TC-07 · Giả lập Academic chậm:** `?delay=6000` (`200`, thời gian phản hồi `>= 6000ms`)
   - **TC-08 · Cập nhật thanh toán:** `POST` `5000000` (`200`, `remainingDebt = 0`) và `GET` xác nhận lại.

### 10.2. Unit Test & Build Verification
- **Frontend (`frontend/`):**
  ```powershell
  cd frontend
  npm test        # Chạy Vitest (apiRequest.test.ts, lookup.test.ts)
  npm run build   # Kiểm tra TypeScript (tsc --noEmit) và build Vite
  ```
- **Backend (`backend/tichhopapi/`):**
  ```powershell
  cd backend\tichhopapi
  .\mvnw.cmd test
  ```
- Tài liệu kết quả kiểm thử chi tiết của nhóm Frontend được lưu tại [frontend/docs/FE-07-test-results.md](frontend/docs/FE-07-test-results.md) và [frontend/docs/FE-08-handover.md](frontend/docs/FE-08-handover.md). Lưu ý rằng trong báo cáo FE-07/FE-08, kịch bản timeout trên trình duyệt (`TC-07`) mới được xác minh UI bằng mock và độ trễ API thật được đo riêng; kết nối Browser-to-Backend E2E cho `?delay=6000` qua proxy chưa được thực hiện.

---

## 11. Cơ chế xử lý lỗi (Error Handling)

| Loại lỗi | Điều kiện kích hoạt | Cách Student Portal xử lý & hiển thị |
|---|---|---|
| **Validation Error** | Input rỗng hoặc không khớp `^B\d{2}[A-Z]{4}\d{3}$` | Chặn tại `SearchBar.tsx`, hiện thông báo ngay dưới ô nhập, không gửi API request |
| **HTTP `400`** | API trả `400 INVALID_INPUT` (khi gọi trực tiếp/ngoài UI) | Ánh xạ vào state `error` trên thẻ tương ứng |
| **HTTP `404`** | API trả `404 STUDENT_NOT_FOUND` | Ánh xạ vào state `not-found`, thông báo không tìm thấy kèm đúng mã sinh viên |
| **HTTP `503`** | API trả `503 SERVICE_UNAVAILABLE` | Ánh xạ vào state `service-error`, thông báo dịch vụ tạm thời không phản hồi |
| **Network Error** | Server tắt, sai cổng hoặc lỗi CORS (`fetch` reject) | `apiRequest.ts` phân loại `kind: 'network'`, state `network-error`, nhắc kiểm tra Backend & CORS |
| **Timeout (`> 5000ms`)** | `AbortController` hủy request sau `5000ms` | `apiRequest.ts` phân loại `kind: 'timeout'`, state `timeout`, thông báo quá thời gian chờ |
| **Invalid Response** | JSON sai envelope hoặc thiếu trường theo contract | `unwrapLookupData` ném lỗi `invalid-response`, ngăn crash UI khi render |

Mọi lỗi đều được cô lập trong `AcademicCard` hoặc `FinanceCard` thông qua `Promise.allSettled()`, đảm bảo **Partial Rendering** và cho phép bấm **Thử lại** riêng cho từng dịch vụ.

---

## 12. Hình ảnh minh họa (Screenshots & Demo Evidence)

Các ảnh chụp giao diện thực tế khi kết nối với hai Backend đang lưu tại `frontend/docs/fe08-evidence/`:

| Kịch bản | Mô tả | Hình ảnh |
|---|---|---|
| **TC-01: Tra cứu thành công** | Academic & Finance trả `200` (`B24DCCC001`) | ![TC-01 Success](frontend/docs/fe08-evidence/TC-01-real-api-success.png) |
| **TC-03: Không tìm thấy** | Cả hai API trả `404` (`B24DCCC999`) | ![TC-03 Not Found](frontend/docs/fe08-evidence/TC-03-real-api-not-found.png) |
| **TC-04: Partial Rendering** | Academic `200`, Finance `404` (`B24DCCC004`) | ![TC-04 Partial](frontend/docs/fe08-evidence/TC-04-real-api-partial.png) |
| **TC-05: Validation Error** | Nhập `123@abc`, chặn gửi request | ![TC-05 Invalid Input](frontend/docs/fe08-evidence/TC-05-invalid-input.png) |
| **TC-06: Finance Unavailable** | Ngắt Finance Service, Academic vẫn hiển thị | ![TC-06 Finance Unavailable](frontend/docs/fe08-evidence/TC-06-real-api-finance-unavailable.png) |

---

## 13. Phân công thành viên (Team Members & Responsibilities)

| Thành viên | Vai trò | Trách nhiệm chính |
|---|---|---|
| **SV1** | BA & QA | Phân tích yêu cầu (SRS), thiết kế API Contract, lập kế hoạch & thực hiện kiểm thử, tổng hợp báo cáo |
| **SV2** | Backend Developer | Xây dựng Academic Service (`8001`), Finance Service (`8002`), dữ liệu giả lập, giả lập lỗi/độ trễ và Postman Collection |
| **SV3** | Frontend Developer | Xây dựng Student Portal (React + TypeScript + Vite), Validation, Request Flow (`Promise.allSettled`, Timeout 5000ms), xử lý lỗi độc lập & tài liệu FE |

*(Thông tin họ tên và MSSV cụ thể của từng thành viên chưa được cung cấp trong mã nguồn.)*

---

## 14. Phạm vi và giới hạn (Project Scope & Limitations)

- Đây là **hệ thống Prototype/Demo** phục vụ môn học Nhập môn Tích hợp Hệ thống.
- Dữ liệu sinh viên và học phí là **dữ liệu giả lập trong bộ nhớ** (in-memory), không kết nối cơ sở dữ liệu vật lý và không sử dụng dữ liệu cá nhân thật.
- Mọi thay đổi thanh toán qua `POST /api/finance/tuition/{studentId}/pay` chỉ tồn tại trong bộ nhớ của tiến trình Finance Service và sẽ trở về trạng thái ban đầu khi khởi động lại dịch vụ.
- Giao diện Student Portal không tích hợp nút thanh toán trực tiếp theo đúng giới hạn phạm vi SRS.

---

## 15. Hướng phát triển trong tương lai (Future Improvements)

Các tính năng dưới đây **chưa được triển khai** và có thể mở rộng ở các giai đoạn tiếp theo:

- **Tích hợp cơ sở dữ liệu thực tế:** Thay thế dữ liệu in-memory bằng PostgreSQL / MySQL riêng biệt cho từng dịch vụ (Database-per-Service).
- **API Gateway & Service Discovery:** Bổ sung tầng API Gateway (ví dụ Spring Cloud Gateway) làm điểm truy cập thống nhất thay vì gọi trực tiếp hai cổng `8001` và `8002` từ trình duyệt.
- **Xác thực & Phân quyền (Authentication/Authorization):** Áp dụng JWT / OAuth2 để sinh viên chỉ tra cứu được hồ sơ của chính mình.
- **Thanh toán trực tuyến trên Portal:** Bổ sung giao diện thanh toán học phí trên Frontend kết nối với `POST /api/finance/tuition/{studentId}/pay` và cổng thanh toán giả lập.
- **Containerization:** Đóng gói bằng Docker và `docker-compose.yml` để khởi chạy đồng bộ toàn bộ 3 thành phần chỉ với một lệnh.

---

## 16. Xử lý lỗi thường gặp (Troubleshooting)

| Lỗi | Nguyên nhân có thể | Cách kiểm tra và khắc phục |
|---|---|---|
| **Port already in use (`8001`, `8002`, `5173`)** | Cổng đang bị tiến trình cũ chiếm giữ | Trên Windows kiểm tra bằng `netstat -ano \| findstr :8001` (hoặc `:8002`, `:5173`) và dừng tiến trình cũ bằng `taskkill /PID <PID> /F` |
| **Network Error trên Portal** | Backend chưa chạy hoặc sai cổng/URL | Kiểm tra lại 2 terminal Backend đang chạy đúng profile `academic` (`8001`) và `finance` (`8002`); kiểm tra biến trong `.env.local` nếu có |
| **CORS Error trên trình duyệt** | Gọi sai URL không bắt đầu bằng `/api/**` hoặc cấu hình proxy chặn | Xác nhận endpoint bắt đầu bằng `/api/academic/...` hoặc `/api/finance/...` (đã cấu hình `allowedOrigins("*")` trong `ApiCorsConfiguration.java`) |
| **Timeout (`5000ms`)** | Gọi qua proxy có `?delay > 5000` hoặc máy quá tải | Kiểm tra thời gian phản hồi thực tế ở tab Network; tăng/kiểm tra tài nguyên máy nếu chạy lần đầu |
| **Lỗi `EPERM` khi chạy `npm ci` trên Windows** | Tiến trình Vite/Node đang chạy giữ khóa file `esbuild.exe` | Dừng hoàn toàn dev server Vite (`Ctrl + C`) trước khi chạy lại `npm ci` |
| **Lỗi `mvn` / `java` không nhận diện lệnh** | Chưa cài JDK 21 hoặc chưa thêm vào `PATH` | Cài đặt JDK 21, dùng `.\mvnw.cmd` thay cho `mvn` và chạy trong đúng thư mục `backend\tichhopapi` |
| **Frontend không hiển thị dữ liệu dù API trả `200`** | Phản hồi không khớp `status: "success"`, `service` hoặc các trường camelCase | Kiểm tra tab Console (log `[Student Portal API]`) và đối chiếu với `academicService.ts` / `financeService.ts` |

---

## 17. Dừng và khởi chạy lại hệ thống (Shutdown & Restart)

### Dừng hệ thống
Tại mỗi cửa sổ Terminal đang chạy dịch vụ tương ứng, nhấn **`Ctrl + C`** (nếu PowerShell hỏi `Terminate batch job (Y/N)?`, nhập `Y` rồi nhấn `Enter`):
1. Terminal 1: Dừng **Academic Service** (`8001`).
2. Terminal 2: Dừng **Finance Service** (`8002`).
3. Terminal 3: Dừng **Student Portal Frontend** (`5173`).

### Khởi chạy lại (không cần cài đặt lại dependencies)
Mở lại 3 Terminal tại thư mục gốc `tich-hop-api` và chạy:
- **Terminal 1 (Academic):** `cd backend\tichhopapi; .\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=academic`
- **Terminal 2 (Finance):** `cd backend\tichhopapi; .\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=finance`
- **Terminal 3 (Frontend):** `cd frontend; npm run dev`

> **Mẹo khi chạy lại Demo 8:** Để reset công nợ của `B24DCCC001` về `5.000.000 VND`, chỉ cần dừng riêng **Finance Service** (Terminal 2) bằng `Ctrl + C` và chạy lại lệnh khởi động Finance Service. Sau khi khởi động lại, truy cập `http://localhost:5173` và tra cứu `B24DCCC001` để xác nhận hệ thống hoạt động bình thường.
