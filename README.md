# Bông học · Đức & Anh

App web học **tiếng Đức** và **tiếng Anh** song song, từ cơ bản tới B2. Dùng cá nhân: không tài khoản, không server, không quảng cáo, không theo dõi. Chạy trên điện thoại như một app (PWA) và dùng được khi không có mạng sau lần mở đầu.

> Trạng thái: **đủ A1 → C2 cho cả hai khóa** (Đức 15 + 14 + 15 + 14 + 12 + 10 unit, Anh 13 + 14 + 15 + 14 + 12 + 10 unit), kiểm tra đầu vào, thi thử cuối cấp A1–C2, mô-đun Cầu nối Anh–Đức, chuyên đề Tiếng Anh du lịch, Làm quen đề IELTS (kèm phần nâng cao: Writing Task 1, Speaking Part 3, đề thi thử rút gọn), game Ghép collocation, mục Luyện điểm yếu (24 chủ đề lỗi người Việt, có ngữ điệu câu), huy hiệu. Đề cương C1: `docs/C1_DE_XUAT.md`, C2: `docs/C2_DE_XUAT.md`. Có mật ong, Tiệm của Bông và âm thanh hiệu ứng.

---

## 1. Chạy thử trên máy tính (Mac)

Máy Mac có sẵn Python 3, không cần cài thêm gì.

1. Mở ứng dụng **Terminal**.
2. Đi vào thư mục dự án. Gõ `cd ` (có dấu cách ở cuối), kéo thư mục dự án thả vào cửa sổ Terminal, rồi bấm Enter.
3. Chạy server thử:
   ```bash
   python3 tools/serve.py
   ```
4. Mở trình duyệt, vào **http://localhost:8765**
5. Muốn dừng: quay lại Terminal, bấm `Ctrl + C`.

Khi chạy trên máy (localhost), chế độ offline được tắt để mày sửa file là thấy ngay. Muốn thử offline thì mở `http://localhost:8765/?sw=1`.

**Chạy kiểm thử tự động:** mở **http://localhost:8765/tests.html**. Trang sẽ ghi bao nhiêu test qua, test nào trượt, và các cảnh báo nội dung.

---

### Thử trên điện thoại qua Wi-Fi nhà (không cần GitHub)
Máy Mac và điện thoại phải dùng **cùng một mạng Wi-Fi**.
1. Trong Terminal, ở thư mục dự án, chạy:
```bash
python3 tools/serve.py --lan
```
2. Terminal in ra một dòng `Trên điện thoại (cùng Wi-Fi), mở: http://192.168.…:8765`. Gõ đúng địa chỉ đó vào Safari/Chrome trên điện thoại.
3. Thử xong thì quay lại Terminal bấm **Ctrl + C** để tắt. Khi server đang chạy, máy khác cùng Wi-Fi cũng mở được thư mục dự án, nên chỉ dùng ở mạng nhà.

Giới hạn của cách này: địa chỉ `http://192.168…` không phải HTTPS, nên điện thoại **không** cho chạy offline, không cho "Thêm vào Màn hình chính" như app thật, và thường không cho thu âm. Giao diện, giọng đọc và game thì thử được. Muốn thử đủ (offline, cài app, thu âm) thì cần GitHub Pages (mục 2).

---

## 2. Code trên GitHub

Code đã ở repo **riêng tư** `sunny32-h/bong-hoc`. Mỗi giai đoạn, sau khi commit sẽ đẩy lên bằng `git push`.

Lưu ý: theo tài liệu GitHub, tài khoản miễn phí chỉ bật được GitHub Pages cho repo **công khai**. Repo hiện đang riêng tư, nên muốn có địa chỉ để cài app lên điện thoại thì phải chuyển repo sang công khai (Settings → General → Danger Zone → Change visibility) hoặc dùng gói trả phí. App không chứa dữ liệu cá nhân: tiến độ học chỉ nằm trong trình duyệt trên máy mày. Phần dưới đây là các bước khi mày quyết định bật.

### Đưa lên mạng bằng GitHub Pages

Làm một lần, sau đó mỗi lần cập nhật chỉ cần đẩy code lên.

### Bước 1: Tạo repo trên GitHub
1. Đăng nhập [github.com](https://github.com).
2. Bấm dấu **+** góc trên bên phải → **New repository**.
3. Đặt tên, ví dụ `bong-hoc`. Chọn **Public** (GitHub Pages miễn phí cần repo công khai, trừ khi mày có gói trả phí). Không tick thêm README.
4. Bấm **Create repository**. GitHub sẽ hiện một địa chỉ dạng `https://github.com/TEN-CUA-MAY/bong-hoc.git`. Chép địa chỉ này.

### Bước 2: Đẩy code lên (trong Terminal, đang ở thư mục dự án)
```bash
git remote add origin https://github.com/TEN-CUA-MAY/bong-hoc.git
```
```bash
git push -u origin main
```
Lần đầu GitHub sẽ hỏi đăng nhập. Nếu nó đòi "password", GitHub không nhận mật khẩu thường nữa. Cách dễ nhất là cài [GitHub Desktop](https://desktop.github.com) rồi bấm **Publish repository**, khỏi phải gõ lệnh.

### Bước 3: Bật GitHub Pages
1. Trong repo, vào **Settings** → **Pages** (menu bên trái).
2. Ở **Source**, chọn **Deploy from a branch**.
3. Ở **Branch**, chọn `main` và thư mục `/ (root)` → **Save**.
4. Đợi 1–2 phút, tải lại trang. GitHub hiện địa chỉ dạng `https://TEN-CUA-MAY.github.io/bong-hoc/`.

### Bước 4: Cài lên điện thoại
- **iPhone (Safari):** mở địa chỉ trên → nút Chia sẻ → **Thêm vào Màn hình chính**.
- **Android (Chrome):** mở địa chỉ → menu ⋮ → **Thêm vào màn hình chính** (hoặc **Cài đặt ứng dụng**).

### Cập nhật app sau này
Sau khi sửa code: tăng số `VERSION` trong `sw.js` (để điện thoại tải bản mới), rồi:
```bash
git add -A
```
```bash
git commit -m "Mô tả thay đổi"
```
```bash
git push
```

---

## 3. Sao lưu tiến độ (quan trọng)

Tiến độ **chỉ nằm trong trình duyệt của máy đang dùng**. Xóa dữ liệu trình duyệt, đổi máy hoặc gỡ app là mất.

- **Sao lưu:** Cài đặt (bánh răng góc trên) → **Xuất file sao lưu**. App tạo một file `.json` gộp cả hai khóa. Cất file vào Google Drive, iCloud hoặc gửi email cho chính mày.
- **Khôi phục:** Cài đặt → **Nhập file sao lưu** → chọn file. Tiến độ hiện tại sẽ bị thay bằng nội dung file.
- Nên sao lưu mỗi tuần một lần.

Tiến độ trên máy tính và trên điện thoại là hai bản riêng. Muốn chuyển, xuất file ở máy này rồi nhập ở máy kia.

---

## 4. Giọng đọc

App dùng giọng đọc có sẵn trong máy (Web Speech API), không dùng file âm thanh có bản quyền.
Máy chưa có giọng tiếng Đức/tiếng Anh thì vào **Cài đặt → Giọng đọc và phát âm** để xem hướng dẫn cài. Trên iPhone: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói.

---

## 5. Cấu trúc thư mục

```
index.html, manifest.webmanifest, sw.js   khung trang, cài như app, chạy offline
assets/css/app.css                        giao diện, bảng màu (biến CSS)
app/core/      bộ máy chung: ôn lặp lại (srs.js), chấm điểm, mở khóa, chuỗi ngày, cognate guard (session.js)…
app/lang/      mô-đun ngôn ngữ: de.js, en.js (thêm ngôn ngữ thứ 3: thêm file ở đây)
app/games/     16 dạng game (10 chung, gồm Bóng bay, Lật thẻ trí nhớ, Đánh vần; Der-Die-Das, Kasus, Vị trí động từ, A/An, Cặp âm tối thiểu, Dòng thời gian các thì) + Boss
app/screens/   các màn hình
app/ui/        thành phần giao diện, mascot gấu Bông, icon, âm thanh (sound.js), hiệu ứng phần thưởng (reward.js)
courses/de/, courses/en/   nội dung: course.json (lộ trình) + mỗi unit một file JSON + drills.json (bài luyện riêng)
courses/en/travel.json     8 gói Tiếng Anh du lịch
courses/en/ielts.json      Làm quen đề IELTS
bridge/bridge.json         Cầu nối Anh–Đức (từ đồng gốc, từ dễ nhầm, so sánh câu)
content/de/, content/en/   nội dung viết gọn (nguồn), dựng ra courses/ bằng tools/build_units.py
tools/check_sources.py     đối chiếu từ vựng với 2 nguồn (cần file cmudict.dict)
tools/check_bridge.py      đối chiếu cặp từ đồng gốc với 2 nguồn (DWDS + en.wiktionary)
tools/validate.js          script kiểm tra nội dung
tools/serve.py             server chạy thử (thêm --lan để mở trên điện thoại cùng Wi-Fi)
tests/, tests.html         kiểm thử tự động
docs/                      tài liệu từng giai đoạn
SOURCES.md, CHANGELOG.md
```

---

## 6. Ghi chú

- Nội dung được viết dựa trên nguồn tham khảo (ghi trong `SOURCES.md`). Chỗ chưa kiểm chứng đủ 2 nguồn sẽ hiện ở mục "Cảnh báo nội dung" trên trang kiểm thử.
- Âm thanh hiệu ứng do app tự tạo bằng WebAudio (không có file âm thanh, không tải gì từ mạng). Tắt/chỉnh âm lượng trong Cài đặt.
- Mật ong của Bông chỉ để vui trong app (đổi đồ cho Bông, nền, hiệu ứng), không mua bằng tiền thật.
- Font chữ (Baloo 2, Nunito) được lưu sẵn trong `assets/fonts/` (giấy phép SIL Open Font License), app không gọi tới Google Fonts.

## 7. Thêm hoặc sửa nội dung (cho người viết)

1. Sửa file trong `content/<khóa>/<cấp>/uXX.json` (từ vựng viết gọn, xem hướng dẫn đầu file `tools/build_units.py`).
2. Dựng lại: `python3 tools/build_units.py`
3. Đối chiếu 2 nguồn (cần mạng và file từ điển CMU `cmudict.dict` tải từ GitHub cmusphinx/cmudict): `python3 tools/check_sources.py đường-dẫn/cmudict.dict`
4. Mở `tests.html` xem mọi test có qua không.
