# VocabDaily — Website Học Từ Vựng Tiếng Anh Theo Ngày

Ứng dụng web học từ vựng tiếng Anh hiện đại, chạy mượt trên cả máy tính và điện thoại.

## Tính năng chính

1. **Thêm & quản lý từ mới theo ngày**
   - Lưu từ **Tiếng Anh**, **Cách phát âm (IPA)**, **Nghĩa Tiếng Việt**, và **Ghi chú**.
   - Hỗ trợ nghe phát âm trực tiếp bằng giọng đọc của trình duyệt (Web Speech API).
   - Lọc nhanh theo ngày đã thêm, tìm kiếm toàn bộ kho từ, sửa/xóa trực tiếp.
2. **Chọn phạm vi học linh hoạt**
   - Học theo **1 ngày** cụ thể.
   - Học theo **nhiều ngày được chọn**.
   - Học theo **khoảng thời gian** (Từ ngày ... đến ngày ..., kèm chọn nhanh 7 ngày / 30 ngày / Tất cả).
3. **2 chiều luyện tập thông minh**
   - **Anh → Việt**: Hiện Tiếng Anh + cách phát âm → Nhập nghĩa Tiếng Việt → Kiểm tra Đúng/Sai → Chỉ khi bấm nút **"Xem nghĩa Tiếng Việt"** mới hiện đáp án.
   - **Việt → Anh**: Hiện nghĩa Tiếng Việt → Nhập từ Tiếng Anh → Kiểm tra Đúng/Sai → Chỉ khi bấm nút **"Xem từ Tiếng Anh"** mới hiện đáp án & phát âm.
   - **Ghi chú ngay trong lúc học**: Thêm/chỉnh sửa ghi chú cho từng từ và tự động lưu lại.
   - Hỗ trợ nhiều nghĩa cách nhau bởi dấu phẩy (ví dụ `hoàn thành, đạt được` → nhập 1 trong 2 nghĩa đều tính đúng).
   - Tổng kết buổi học + nút **Ôn lại các từ sai**.
4. **Truy cập ở mọi thiết bị**
   - Mặc định lưu ngay trên trình duyệt (`localStorage`) + hỗ trợ xuất/nhập file JSON.
   - Tích hợp sẵn **Supabase (miễn phí)** để đồng bộ tự động giữa điện thoại, laptop và máy tính khác.

---

## 1. Chạy dự án trên máy cá nhân

Yêu cầu: đã cài [Node.js](https://nodejs.org/) (phiên bản 18 trở lên).

```bash
npm install
npm run dev
```

Mở trình duyệt tại địa chỉ hiển thị trên terminal (thường là `http://localhost:5173`).

---

## 2. (Khuyên dùng) Bật đồng bộ đa thiết bị miễn phí bằng Supabase

Nếu bạn muốn thêm từ trên máy tính rồi mở điện thoại lên học cùng dữ liệu đó:

1. Đăng ký tài khoản miễn phí tại [https://supabase.com](https://supabase.com) và tạo 1 Project mới.
2. Vào mục **SQL Editor** → **New query**, dán đoạn SQL sau rồi bấm **Run**:

```sql
create table if not exists vocab_words (
  id text primary key,
  date text not null,
  english text not null,
  vietnamese text not null,
  pronunciation text default '',
  note text default '',
  created_at timestamptz default now()
);

alter table vocab_words enable row level security;

create policy "Allow public access"
  on vocab_words
  for all
  using (true)
  with check (true);
```

3. Vào **Project Settings → API**, copy 2 thông số:
   - **Project URL** (`https://xxxxx.supabase.co`)
   - **anon public key**
4. Bạn có thể dùng 1 trong 2 cách:
   - **Cách A (Nhanh nhất trên web)**: Bấm nút **Đồng bộ / Sao lưu** trên thanh menu của web và dán 2 thông số này vào.
   - **Cách B (Tự động cho mọi máy khi deploy)**: Thêm 2 biến môi trường `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` khi deploy lên Vercel/Netlify.

---

## 3. Hướng dẫn Deploy & Có Domain Miễn Phí (Truy cập từ mọi máy)

### Cách 1: Deploy lên Vercel (Khuyên dùng — cực nhanh, miễn phí vĩnh viễn)

1. Tạo tài khoản miễn phí tại [https://github.com](https://github.com) và tạo 1 repository mới (ví dụ `vocab-daily`).
2. Đẩy toàn bộ code dự án lên GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<ten-github-cua-ban>/vocab-daily.git
   git push -u origin main
   ```
3. Truy cập [https://vercel.com](https://vercel.com) → Đăng nhập bằng GitHub.
4. Bấm **Add New... → Project** → Chọn repo `vocab-daily` → **Import**.
5. (Nếu dùng Supabase) Mở mục **Environment Variables** và thêm:
   - `VITE_SUPABASE_URL` = Project URL của bạn
   - `VITE_SUPABASE_ANON_KEY` = anon key của bạn
6. Bấm **Deploy** và chờ ~30 giây.
7. Xong! Bạn sẽ nhận ngay domain miễn phí dạng:
   `https://vocab-daily.vercel.app` (có thể đổi tên subdomain miễn phí trong **Settings → Domains**).

### Cách 2: Deploy lên Netlify (Không cần GitHub, kéo thả trực tiếp)

1. Chạy lệnh build trên máy:
   ```bash
   npm run build
   ```
2. Truy cập [https://app.netlify.com/drop](https://app.netlify.com/drop).
3. Kéo thả thư mục `dist/` vào trang web.
4. Netlify sẽ cấp ngay link miễn phí dạng `https://ten-web-cua-ban.netlify.app`.
