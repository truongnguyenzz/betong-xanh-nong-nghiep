# Mầm Đá — Bê tông tái chế cho nông nghiệp

Trang web giao diện tĩnh đa trang (không 3D, không hoạt ảnh cầu kỳ) với 3 mục điều hướng chính:
- **Giới thiệu**: `/` (và `/gioi-thieu`)
- **Sản phẩm**: `/san-pham`
- **Dịch vụ**: `/dich-vu`

## Triển khai công khai lên Vercel (lấy domain `.vercel.app`)

### Cách 1: Dùng Vercel CLI
Mở Terminal tại thư mục dự án và chạy:

```bash
npx vercel --prod
```

Đăng nhập tài khoản Vercel (nếu lần đầu), chọn cấu hình mặc định, Vercel sẽ tự động tạo đường dẫn công khai dạng `https://<ten-du-an>.vercel.app`.

### Cách 2: Kết nối GitHub + Vercel
1. Đẩy thư mục dự án lên một repository GitHub.
2. Truy cập [vercel.com/new](https://vercel.com/new), chọn repository vừa tạo.
3. Giữ nguyên cấu hình mặc định (Framework Preset: `Other`, Output Directory: `.`) và bấm **Deploy**.
