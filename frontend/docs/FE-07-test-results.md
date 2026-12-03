# FE-07 — Test Result: Student Portal

**Ngày kiểm thử:** 03/12/2026  
**Phạm vi:** Student Portal theo Acceptance Test Plan trong SRS.  
**Kết quả ứng dụng:** `npm test` 7/7; `npm run build` thành công; standalone runtime validation 3/3 assertions thành công.

## Test Result tổng hợp

| Test Case | Kiểu kiểm thử | Kết quả thực tế | Trạng thái |
|---|---|---|---|
| TC-01 | Backend thật + Browser | Academic 200, Finance 200; Nguyễn Văn An, công nợ 5.000.000 VND | Pass |
| TC-02 | Backend thật + Browser | Academic 200, Finance 200; Trần Thị Bình, học phí đã hoàn thành, nợ 0 VND | Pass |
| TC-03 | Backend thật + Browser | Cả hai API 404; Portal không crash và nêu đúng mã B24DCCC999 ở từng thông báo | Pass |
| TC-04 | Backend thật + Browser | Academic 200 hiển thị Phạm Minh Dung; Finance 404 chỉ ảnh hưởng thẻ Finance | Pass |
| TC-05 | Browser validation | Input rỗng và `123@abc` đều hiện lỗi; Network không có request API | Pass |
| TC-06 | Backend thật + Browser | Finance ngừng chạy; Academic vẫn 200; Finance hiện lỗi kết nối | Pass |
| TC-07 | Browser mock + kiểm tra API thật riêng | UI timeout độc lập sau khoảng 5.5 giây; dịch vụ còn lại vẫn hiển thị. Backend thật trả 200 sau 6063 ms với `?delay=6000` | Pass (Mock UI); Browser-to-Backend E2E chưa xác minh |
| TC-08 | Backend thật + Browser | POST trả 200, sau đó Portal GET hiển thị nợ 0 VND / Đã hoàn thành | Pass |

### TC-01 — Tra cứu thành công, còn nợ

1. **Mục tiêu:** Xác minh luồng đầy đủ khi Academic và Finance cùng thành công.
2. **Điều kiện trước:** Portal tại `http://127.0.0.1:5173/`; Academic và Finance backend thật đang nghe lần lượt ở cổng 8001 và 8002; dữ liệu Finance chưa được cập nhật thanh toán.
3. **Dữ liệu đầu vào:** `B24DCCC001`.
4. **Các bước:** Xóa Network log; nhập mã; bấm **Tra cứu**; kiểm tra hai GET và hai status trong Network, đồng thời xem cả hai thẻ.
5. **Kết quả mong đợi:** Hai GET trả 200; hiển thị Nguyễn Văn An và số nợ 5.000.000 VND.
6. **Kết quả thực tế:** Hai GET đúng endpoint đều trả 200; UI hiển thị đúng tên, mã, hồ sơ và công nợ 5.000.000 VND.
7. **Trạng thái:** **Pass — Backend thật.**
8. **Nguyên nhân nếu thất bại:** Không có.
9. **Hướng khắc phục:** Không cần.

### TC-02 — Sinh viên đã đóng đủ học phí

1. **Mục tiêu:** Xác minh trạng thái thanh toán hoàn thành và số nợ bằng 0.
2. **Điều kiện trước:** Hai backend thật đang chạy với dữ liệu mẫu ban đầu.
3. **Dữ liệu đầu vào:** `B24DCCC002`.
4. **Các bước:** Nhập mã; bấm **Tra cứu**; kiểm tra Network và trạng thái trên thẻ Finance.
5. **Kết quả mong đợi:** Hai API trả 200; hiển thị Trần Thị Bình, **Đã hoàn thành**, nợ 0 VND.
6. **Kết quả thực tế:** Hai GET trả 200; các trường hiển thị khớp dữ liệu mẫu và trạng thái **Đã hoàn thành**.
7. **Trạng thái:** **Pass — Backend thật.**
8. **Nguyên nhân nếu thất bại:** Không có.
9. **Hướng khắc phục:** Không cần.

### TC-03 — Không tìm thấy ở cả hai API

1. **Mục tiêu:** Xác minh hai lỗi 404 được render độc lập, không làm crash Portal.
2. **Điều kiện trước:** Hai backend thật đang chạy.
3. **Dữ liệu đầu vào:** `B24DCCC999`.
4. **Các bước:** Nhập mã; bấm **Tra cứu**; kiểm tra hai response 404 và nội dung của hai thẻ.
5. **Kết quả mong đợi:** Hai API trả 404; Portal hiển thị không tìm thấy dữ liệu cho đúng mã đang tra cứu.
6. **Kết quả thực tế:** Hai GET trả 404; hai thẻ hiển thị “Không tìm thấy … cho mã B24DCCC999”; trang không crash, không có lỗi JavaScript.
7. **Trạng thái:** **Pass — Backend thật.**
8. **Nguyên nhân nếu thất bại:** Ban đầu thông báo 404 không nêu mã sinh viên như SRS yêu cầu.
9. **Hướng khắc phục:** Đã sửa AcademicCard và FinanceCard để thông báo 404 bao gồm mã tra cứu hiện tại. Đã kiểm tra lại trên Browser với backend thật.

### TC-04 — Chỉ Academic có dữ liệu

1. **Mục tiêu:** Xác minh Partial Rendering khi một API thành công và API kia trả 404.
2. **Điều kiện trước:** Hai backend thật đang chạy.
3. **Dữ liệu đầu vào:** `B24DCCC004`.
4. **Các bước:** Nhập mã; bấm **Tra cứu**; kiểm tra Academic 200, Finance 404 và nội dung hai thẻ.
5. **Kết quả mong đợi:** Thẻ Academic hiển thị Phạm Minh Dung; thẻ Finance báo không tìm thấy cho mã này.
6. **Kết quả thực tế:** Academic trả 200 và hiển thị hồ sơ; Finance trả 404 và hiển thị thông báo có mã `B24DCCC004`; kết quả Academic không bị mất.
7. **Trạng thái:** **Pass — Backend thật.**
8. **Nguyên nhân nếu thất bại:** Không có.
9. **Hướng khắc phục:** Không cần.

### TC-05 — Input rỗng hoặc sai định dạng

1. **Mục tiêu:** Xác minh validation chặn request tới Backend.
2. **Điều kiện trước:** Portal mở; Backend không bắt buộc. Xóa Network log trước mỗi lượt.
3. **Dữ liệu đầu vào:** Chuỗi rỗng và `123@abc`.
4. **Các bước:** Với từng giá trị, bấm **Tra cứu**; kiểm tra thông báo validation và danh sách Network.
5. **Kết quả mong đợi:** Có thông báo định dạng không hợp lệ; không phát sinh GET tới cổng 8001 hoặc 8002.
6. **Kết quả thực tế:** Cả hai đầu vào hiển thị đúng thông báo; số request API mới bằng 0. Kiểm tra bổ sung ` b24dccc001 ` được trim và chuẩn hóa thành `B24DCCC001` trước khi gọi cả hai GET.
7. **Trạng thái:** **Pass — Browser validation; không dùng Backend giả lập.**
8. **Nguyên nhân nếu thất bại:** Không có.
9. **Hướng khắc phục:** Không cần.

### TC-06 — Finance API ngừng hoạt động

1. **Mục tiêu:** Xác minh lỗi kết nối Finance không làm mất dữ liệu Academic.
2. **Điều kiện trước:** Academic backend thật chạy; đã dừng đúng tiến trình Finance profile trên cổng 8002.
3. **Dữ liệu đầu vào:** `B24DCCC001`.
4. **Các bước:** Xóa Network log; dừng Finance; tra cứu mã; kiểm tra response/failure ở Network, Console và nội dung hai thẻ.
5. **Kết quả mong đợi:** Academic 200 và hiển thị thông tin; Finance báo lỗi kết nối, có nút thử lại.
6. **Kết quả thực tế:** Network ghi Academic 200 và Finance `net::ERR_CONNECTION_REFUSED`; Academic hiển thị Nguyễn Văn An, Finance hiện thông báo kết nối. Không có lỗi JavaScript.
7. **Trạng thái:** **Pass — Backend thật, Finance process đã dừng.**
8. **Nguyên nhân nếu thất bại:** Không có.
9. **Hướng khắc phục:** Không cần. Console có dòng lỗi tài nguyên do kết nối bị từ chối, đây là lỗi được chủ động gây ra; không phải uncaught exception.

### TC-07 — Academic phản hồi quá 5 giây

1. **Mục tiêu:** Xác minh timeout 5000ms riêng cho từng request và Partial Rendering.
2. **Điều kiện trước:** Hai Backend có sẵn; UI timeout được kiểm tra bằng Browser route mock delay 6000ms. Kiểm tra độc lập trên API thật qua `GET /api/academic/students/B24DCCC001?delay=6000`.
3. **Dữ liệu đầu vào:** `B24DCCC001`; delay 6000ms cho từng lượt kiểm tra.
4. **Các bước:** Lần lượt mock delay Academic rồi Finance; mỗi lần tra cứu và theo dõi thời điểm thẻ lỗi, thẻ còn lại, Network và Console. Gọi endpoint delay thật riêng để kiểm tra hỗ trợ của Backend.
5. **Kết quả mong đợi:** Request bị timeout xấp xỉ 5 giây; thẻ API còn lại vẫn hiển thị dữ liệu.
6. **Kết quả thực tế:** Browser mock: Academic timeout sau 5522ms, Finance còn hiển thị; Finance timeout sau 5513ms, Academic còn hiển thị. Endpoint Academic thật trả HTTP 200 sau 6063ms. Không có lỗi JavaScript. Lượt UI dùng delay mock, chưa xác minh được một request trình duyệt được chuyển tiếp tới endpoint thật có query `delay=6000`.
7. **Trạng thái:** **Pass cho UI bằng Mock; Browser-to-Backend E2E: Chưa xác minh.**
8. **Nguyên nhân nếu thất bại:** Không có lỗi ứng dụng được quan sát. Giới hạn còn lại là chưa có bằng chứng request bị delay trong Browser được chuyển tiếp đến Backend thật.
9. **Hướng khắc phục:** Để nghiệm thu E2E đầy đủ, dùng test proxy/rewrite do nhóm QA/SV2 quản lý để thêm `delay=6000` cho đúng request, rồi chụp Network/Console. Không thay endpoint hay API Contract trong môi trường Portal.

### TC-08 — Cập nhật thanh toán rồi tra cứu lại

1. **Mục tiêu:** Xác minh Portal nhận dữ liệu Finance mới sau cập nhật Backend.
2. **Điều kiện trước:** Finance backend thật chạy; dữ liệu ban đầu của `B24DCCC001` có nợ 5.000.000 VND. Portal chỉ dùng GET; POST được gửi trực tiếp tới API theo phạm vi SRS.
3. **Dữ liệu đầu vào:** `POST /api/finance/tuition/B24DCCC001/pay`, body `{"amount":5000000}`; sau đó tra cứu `B24DCCC001` trên Portal.
4. **Các bước:** Gửi POST; xác nhận status/body; quay lại Portal, tra cứu mã và kiểm tra GET Finance cùng thẻ học phí.
5. **Kết quả mong đợi:** POST 200; GET sau đó có `remainingDebt=0`, `paymentStatus="Đã hoàn thành"`.
6. **Kết quả thực tế:** POST 200 trả `remainingDebt: 0`; hai GET trên Portal sau cập nhật trả 200; Finance hiển thị 0 VND và **Đã hoàn thành**.
7. **Trạng thái:** **Pass — Backend thật + Browser.**
8. **Nguyên nhân nếu thất bại:** Không có.
9. **Hướng khắc phục:** Không cần. Portal không bổ sung nút POST/thanh toán.

## Kiểm tra bổ sung

- **Dữ liệu cũ:** Sau khi hiển thị `B24DCCC001`, nhập mã khác làm cả hai thẻ trở về trạng thái trống ngay trước khi gửi request. Đã kiểm tra tiếp `B24DCCC999`/`B24DCCC004`; không thấy tên hoặc công nợ của mã trước.
- **Console/Network:** Các request thành công đúng hai GET endpoint. TC-03/04 có Console resource errors tương ứng HTTP 404; TC-06 có `ERR_CONNECTION_REFUSED`. Không ghi nhận `pageerror`/uncaught JavaScript exception. Validation không tạo request.
- **Build và unit test:** `npm test`: 2 files, 7 tests passed. `npm run build`: TypeScript check và Vite build thành công.
- **Standalone runtime validation:** 3/3 assertions passed: production build, tests và HTTP 200 trang chủ.

## Lỗi đã sửa / còn tồn tại

| Phân loại | Nội dung | Hành động |
|---|---|---|
| Đã sửa | Thông báo HTTP 404 không chứa mã sinh viên, chưa khớp FR-04 SRS | Truyền `studentId` vào hai card và hiển thị mã trong thông báo; xác minh lại TC-03/04 |
| Chưa sửa — kiểm thử | Chưa chứng minh đầy đủ Browser-to-Backend E2E cho delay 6000ms; UI timeout đã được xác minh bằng mock và API delay thật được kiểm tra độc lập | QA/SV2 chạy lại với test proxy/rewrite và lưu bằng chứng |
| Môi trường, đã xử lý | `npm ci` ban đầu vướng `EPERM` do Vite đang giữ `esbuild.exe`; dependency bị thiếu nên Vitest không chạy được ở lần đầu | Dừng đúng Vite process, chạy lại `npm ci`; unit test, build và runtime validation đều qua |

## Hướng dẫn chụp ảnh bằng chứng

1. Mở `http://127.0.0.1:5173/` trên Chrome/Edge. Bấm **F12**; mở **Network**, bật **Preserve log**, bật **Disable cache**, rồi xóa log trước mỗi Test Case. Mở thêm **Console** để ghi nhận lỗi.
2. Chụp ảnh bằng **Win+Shift+S** hoặc công cụ chụp màn hình. Để bằng chứng dễ nghiệm thu, ảnh nên thấy mã đầu vào, hai thẻ kết quả và các dòng request/status liên quan. Tạo `frontend/docs/fe07-evidence/` nếu cần lưu ảnh trong repo, rồi đặt tên `TC-01.png` … `TC-08.png`. Ảnh chưa được lưu vào workspace trong lượt kiểm thử này.
3. Với TC-01/02: chụp hai thẻ dữ liệu và Network có đủ hai GET 200.
4. Với TC-03: chụp hai thông báo 404 có `B24DCCC999` và Network có hai response 404.
5. Với TC-04: chụp thông tin Academic của Dung cùng lỗi Finance có `B24DCCC004`; Network cho thấy 200/404.
6. Với TC-05: chụp riêng input rỗng và `123@abc`, thông báo validation, cùng Network trống sau khi xóa log. Không dùng request 400 trực tiếp để thay cho kiểm tra Portal không gửi request.
7. Với TC-06: giữ Academic chạy, dừng Finance; chụp thẻ Academic thành công, lỗi Finance và Network có 8001 200/8002 failed. Có thể chụp thêm Console để ghi lại `ERR_CONNECTION_REFUSED`.
8. Với TC-07: chụp thẻ dịch vụ timeout và thẻ còn lại thành công; ghi rõ đây là Mock UI. Chụp riêng kết quả gọi endpoint thật `?delay=6000` để đối chiếu thời gian Backend, không gộp hai bằng chứng thành một E2E.
9. Với TC-08: chụp response POST 200 trong Postman/Network và ảnh Portal sau tra cứu lại có nợ 0 VND. Không chụp dữ liệu cá nhân ngoài bộ dữ liệu mẫu của bài.

## Thay đổi mã nguồn

- `src/App.tsx`: truyền mã tra cứu hiện tại vào từng card.
- `src/components/AcademicCard.tsx`: thêm mã sinh viên vào thông báo 404 Academic.
- `src/components/FinanceCard.tsx`: thêm mã sinh viên vào thông báo 404 Finance.
