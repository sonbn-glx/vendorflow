# VendorFlow

VendorFlow là bản demo quản lý nhà cung cấp cho nhóm mua hàng. Màn hình mở vào
**Danh sách nhà cung cấp**, với menu phân hệ bên trái, thanh thao tác và lưới vòng
đời ở giữa, panel xem nhanh bên phải. Bấm tên nhà cung cấp để mở hồ sơ chi tiết.

## Chạy demo

```sh
npm ci
npm run dev
```

Mở [VendorFlow local](http://127.0.0.1:4173/). Ứng dụng chạy trong trình duyệt
và lưu các thay đổi bằng localStorage. Tên công ty, mã số thuế, liên hệ, chứng từ
và số tiền trong dữ liệu mẫu đều giả lập.

## Luồng nghiệp vụ có thể thử

1. Chọn **Thêm NCC** và chọn hồ sơ tiềm năng hoặc hồ sơ mua hàng.
2. Hoàn thiện thông tin pháp lý, người liên hệ, tài liệu đăng ký mẫu và kết quả
   đánh giá thầu. Checklist trên hồ sơ cho biết các mục còn thiếu.
3. Dùng vai trò **Mua hàng** để gửi duyệt. Chuyển sang **Duyệt hồ sơ** để phê
   duyệt hoặc yêu cầu bổ sung. Mở tab **Lịch sử** để xem các bước đã thực hiện.
4. Với NCC đang giao dịch, thử tạo đề nghị ngừng rồi quyết định bằng vai trò
   duyệt.

Tìm kiếm hỗ trợ tên có dấu và không dấu, mã NCC và mã số thuế demo. Xuất CSV
áp dụng theo danh sách đang lọc. Bấm **Cột** để xem mã POS, mã số thuế và
phân khúc. Menu NCC còn có
điểm sức khỏe SRM, điều kiện giao hàng, cờ thuế và cảnh báo tài liệu hết hạn.

RFQ, giá và PO có các màn hình chỉ đọc chứa dữ liệu minh họa. Hai vai trò trên
thanh đầu trang phục vụ việc trình bày luồng, với dữ liệu được lưu ở trình duyệt.
Thư mục Supabase chứa mô hình phác thảo cho giai đoạn backend.

## Kiểm tra

```sh
npm run lint
npm test
npm run build
```

CI trên GitHub chạy cả ba lệnh. Xem [ghi chú kiến trúc](docs/architecture.md)
và [kịch bản demo 5 phút](docs/portfolio-walkthrough.md).

## Ghi công

Khung điều hướng và bài toán nghiệp vụ tham khảo dự án Supplier Management của
anh Hùng. VendorFlow triển khai riêng bằng React và TypeScript, dùng nhận diện
và dữ liệu mẫu riêng. Chi tiết trong [NOTICE.md](NOTICE.md). Mã VendorFlow sử
dụng [giấy phép MIT](LICENSE).
