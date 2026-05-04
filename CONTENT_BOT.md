# Auto lấy bài thuế theo công thức SEO

## Công thức đúng

1. Lấy nguồn công khai từ các website chuyên về thuế/pháp luật.
2. Không copy nguyên văn nội dung bài gốc.
3. Tạo bản nháp mới theo cấu trúc:
   - Tóm tắt nhanh cho hộ kinh doanh.
   - Các điểm cần chú ý khi áp dụng.
   - Checklist thực hiện.
   - FAQ SEO.
   - Link nguồn tham khảo.
4. Biên tập viên kiểm tra tính đúng/sai, bổ sung ví dụ, số liệu, biểu mẫu hoặc CTA dịch vụ.
5. Đổi `status` từ `draft` sang `published` trong `data/articles.json` nếu muốn Google index trang bài viết.

## Lệnh chạy

```powershell
node scripts\tax-content-bot.mjs
```

Chạy lại toàn bộ nguồn:

```powershell
node scripts\tax-content-bot.mjs --refresh
```

Nếu máy có npm:

```powershell
npm run content:tax
npm run content:tax:refresh
```

## File quan trọng

- `content-sources.json`: cấu hình nguồn lấy bài và từ khóa lọc.
- `scripts/tax-content-bot.mjs`: bot lấy bài, tạo bản nháp SEO và trang chi tiết.
- `data/articles.json`: dữ liệu bài viết mới nhất để trang chủ tự hiển thị.
- `articles/*.html`: trang chi tiết bài viết.

## Lưu ý bản quyền

Bot chỉ dùng tiêu đề, mô tả, URL nguồn và thông tin khái quát để tạo bản nháp có thêm giá trị. Không nên dùng bot để sao chép hoặc paraphrase toàn bộ bài gốc.
