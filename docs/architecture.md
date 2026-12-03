# Kiến trúc VendorFlow

Ứng dụng React và TypeScript chạy cục bộ trong trình duyệt. Cấu trúc chính là
menu phân hệ, màn hình danh sách hay hồ sơ, và panel xem nhanh đồng bộ với
dòng đang chọn.

- `src/App.tsx` quản lý điều hướng, lựa chọn nhà cung cấp, bộ lọc và thao tác lưu.
- `src/workspace/navigation.ts` khai báo thứ tự phân hệ và các màn hình con.
- `src/workspace/model.ts` định nghĩa các giai đoạn, checklist, phát hiện mã số
  thuế trùng, chuyển trạng thái và sự kiện lịch sử.
- `src/workspace/demo.ts` tạo dữ liệu giả lập và đọc bộ hồ sơ localStorage.
  Lần đầu mở phiên bản mới, hồ sơ tự thêm ở bản trước được giữ lại dưới dạng nháp.
- `src/workspace/module-screen.tsx` chứa các lưới nghiệp vụ phụ. Các màn hình
  RFQ, giá và PO là các bảng dữ liệu mẫu chỉ đọc.

Luồng hồ sơ mua hàng là **Đang hoàn thiện → Chờ duyệt → Đang giao dịch**.
Hồ sơ tiềm năng có thể vào đánh giá nguồn cung trước khi chuyển sang hoàn
thiện. Khi duyệt hoặc gửi duyệt, mô hình kiểm tra checklist một lần nữa.
Bước duyệt ngừng giao dịch tách khỏi bước gửi đề nghị.

Điểm SRM lấy 35% giao đúng hạn, 30% chất lượng và 35% tuân thủ. Hệ thống hiển
thị các thành phần điểm. Cảnh báo hết hạn tính theo ngày của kỳ demo để giữ
kịch bản có thể lặp lại.

`supabase/migrations/0001_core.sql` là bản phác thảo backend từ phiên bản
đầu tiên. Trước khi tích hợp cần đồng bộ mô hình trạng thái và tài liệu, bổ sung
kiểm tra quyền ở máy chủ, giao dịch phê duyệt và kiểm thử cách ly dữ liệu theo
tổ chức. Vai trò, chứng từ mẫu và nhật ký trong bản demo hoạt động trên trình
duyệt.
