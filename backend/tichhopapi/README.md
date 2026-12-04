# Student Portal Backend

Java 21, Maven Wrapper và Spring Boot. Mở `backend/tichhopapi/pom.xml` dưới dạng Maven project nếu dùng IntelliJ.

## Build và chạy

Từ `backend/tichhopapi`, kiểm tra JDK và build:

```powershell
java -version
.\mvnw.cmd test package
```

Mở hai terminal PowerShell trong thư mục đó. Chạy một lệnh ở mỗi terminal:

Chạy trực tiếp bằng Maven Wrapper (không cần build JAR trước):

```powershell
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=academic
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=finance
```

Hoặc dùng Maven đã cài trên máy bằng `mvn` thay cho `.\mvnw.cmd`. Lệnh cần chạy từ thư mục `backend/tichhopapi`; `mvm` không phải lệnh Maven.

Nếu đã build JAR, tiếp tục dùng:

```powershell
java -jar .\target\tichhopapi-0.0.1-SNAPSHOT.jar --spring.profiles.active=academic
java -jar .\target\tichhopapi-0.0.1-SNAPSHOT.jar --spring.profiles.active=finance
```

| Dịch vụ | Cổng | API |
|---|---:|---|
| Academic | 8001 | GET /api/academic/students/{studentId} |
| Finance | 8002 | GET /api/finance/tuition/{studentId} |
| Finance | 8002 | POST /api/finance/tuition/{studentId}/pay |

Hai tiến trình dùng hai kho dữ liệu giả lập riêng trong bộ nhớ. Academic chỉ phục vụ hồ sơ học vụ. Finance cập nhật học phí trong tiến trình của mình. Portal gọi trực tiếp hai API bằng HTTP và tổng hợp JSON ở giao diện. Dừng từng tiến trình bằng Ctrl+C.

## Kiểm thử

Import `StudentPortal.postman_collection.json` vào Postman. Chạy TC-01 đến TC-08 theo thứ tự sau khi khởi động hai dịch vụ. TC-08 thay đổi dữ liệu trong Finance. Khởi động lại riêng Finance để đặt lại dữ liệu trước lần chạy tiếp theo.

- TC-06 dùng `?unavailable=true` để nhận 503 theo hợp đồng. Để kiểm thử mất kết nối, dừng riêng Finance rồi gọi lại cả hai API. Academic vẫn trả 200 và Finance sẽ báo lỗi kết nối ở client.
- TC-07 dùng `?delay=6000` ở Academic. Collection kiểm tra độ trễ. Để kiểm tra Portal ngắt chờ, đặt timeout client ở 5000 ms hoặc gọi API với URL có query này trong lúc demo.
- Số tiền thanh toán là số nguyên dương theo VND. Khoản vượt công nợ bị từ chối với 400. Mỗi POST hợp lệ ghi nhận một khoản thanh toán mới.
- Các phản hồi API dùng JSON UTF-8. Trình duyệt gửi Origin sẽ nhận CORS wildcard.
