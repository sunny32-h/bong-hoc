# Nhật ký thay đổi

## Giai đoạn 4 — 2026-11-27
- **Cầu nối Anh–Đức** (mở khi qua A1 tiếng Anh và 1 unit tiếng Đức): 43 cặp từ đồng gốc chia theo quy luật đổi âm (t→z, t→ss, p→pf, p→f, k→ch, d→t, th→d), mỗi cặp đối chiếu 2 nguồn bằng `tools/check_bridge.py` (từ nguyên DWDS + en.wiktionary); 12 từ dễ nhầm (Gift, bekommen, also, Handy, Chef, Rat, bald, Rock, eventuell, aktuell, sensibel, fast); 6 bài so sánh cấu trúc câu; bài luyện trộn.
- **Tiếng Anh du lịch** (mở từ A2, tắt được): 8 gói — đón khách sân bay, khách sạn, thuyết minh, ăn uống và dị ứng, trễ chuyến, email đặt tour, xử lý phàn nàn, an toàn và khẩn cấp. Mỗi gói: 10 câu mẫu có thu âm nhại giọng, hội thoại chọn câu, bài mẫu, bài tự luyện nói/viết có checklist.
- **Làm quen đề IELTS** (chọn Academic / General Training / Chưa chọn trong Cài đặt, mặc định Chưa chọn và hiện cả hai; tạm mở khi qua A2 tiếng Anh). Có trang "Academic hay General Training?" (đối chiếu ielts.org + Cambridge); chi tiết Reading/Writing General Training mới có 1 nguồn nên ghi "cần kiểm lại". cấu trúc đề và tiêu chí chấm (đối chiếu ielts.org + Cambridge English), Speaking Part 1 và Part 2 (đồng hồ 1 phút chuẩn bị / 2 phút nói), Reading True/False/Not Given chấm tự động, dàn ý Writing Task 2.
- **Game riêng mới:** Kasus và Vị trí động từ (Đức), Cặp âm tối thiểu (26 cặp, IPA đối chiếu 2 nguồn) và Dòng thời gian các thì (Anh). Mỗi câu chỉ hiện từ unit đã dạy đủ ngữ pháp.
- **Huy hiệu** (13 huy hiệu, tính trực tiếp từ tiến độ thật) ở màn Tiến độ.
- Server chạy thử có `--lan` để mở trên điện thoại cùng Wi-Fi.
- Sửa: kiểm lại số khẩn cấp Việt Nam (113/114/115) bằng 2 nguồn; bảng cặp từ hiển thị gọn trên màn hẹp.
- Kiểm thử: 88 test tự động; quét tự động mọi màn hình và unit không có lỗi.

## Giai đoạn 3 — 2026-11-27
- Mở rộng đều hai khóa lên cấp A2: **Đức A2 đủ 14 unit** (U0 Erinnerungen → U13 Natur & Umwelt) và **Anh A2 đủ 14 unit** (U0 Last weekend → U13 Articles deep-dive), mỗi unit 16 từ, đủ 8 phần và các game.
- Ngữ pháp Đức A2: Perfekt với haben/sein, giới từ hai cách (Wo?/Wohin?), Dativ, giới từ luôn Dativ/Akkusativ, câu phụ weil/dass/wenn/ob, Präteritum của động từ khuyết thiếu, đuôi tính từ (sau der/ein/không mạo từ), so sánh, động từ phản thân, giới từ thời gian, động từ đi với giới từ và da-/wo-.
- Ngữ pháp Anh A2: quá khứ đơn có/không quy tắc (kèm cách đọc -ed), going to, will, đếm được/không đếm được, so sánh, trạng từ tần suất, hiện tại hoàn thành cơ bản, must/have to/should, yêu cầu lịch sự, liên từ, tính từ/trạng từ, quá khứ tiếp diễn, mạo từ.
- Hỗ trợ động từ phản thân tiếng Đức (hiện "sich" trước động từ trên thẻ, trong bài và khi đọc).
- Thi thử cuối cấp A2 cho từng khóa: tiếng Đức theo 4 phần của Goethe-Zertifikat A2, tiếng Anh theo cấu trúc Cambridge A2 Key (2 bài viết: email 25+ từ và kể chuyện theo tranh 35+ từ). Màn thi thử hỗ trợ nhiều bài viết, phần điền phiếu thành tùy chọn.
- Từ vựng A2 đối chiếu 2 nguồn như cấp A1: **448/448 mục khớp** (Đức 224 theo DWDS + de.wiktionary; Anh 224 theo Wiktionary + CMU, gồm cả dạng ngôi 3 và quá khứ của động từ). Toàn bộ A1–A2: 930/930.
- Script đối chiếu: tự chờ và thử lại khi Wikimedia báo gửi quá nhiều yêu cầu; đọc được trợ động từ phụ (passieren: ist passiert), giới từ trên DWDS, âm tùy chọn trong IPA (/wʌn(t)s/). Thay "tidy" bằng "jog" (CMU không có tidies/tidied); Kindheit ghi là không có số nhiều.
- Sửa lỗi: câu trắc nghiệm (bài nghe, bài đọc, bài kiểm tra unit, kiểm tra đầu vào, thi thử) giờ xáo thứ tự lựa chọn; trước đây đáp án đúng nằm cố định ở vị trí trong file.
- Kiểm thử: 78 test tự động.

## Giai đoạn 2 — 2026-11-27
- Hoàn thiện cấp khởi điểm của cả hai khóa: **Đức A1 đủ 15 unit** (U0 Phát âm → U14 Điền phiếu, viết tin nhắn) và **Anh A1 đủ 13 unit** (U0 Âm tiếng Anh → U12 Đi lại).
- Script đối chiếu 2 nguồn `tools/check_sources.py`: tiếng Đức so DWDS với de.wiktionary (giống, số nhiều, ngôi 3, Perfekt), tiếng Anh so Wiktionary với từ điển phát âm CMU (IPA giọng Mỹ). Từ nào chưa khớp 2 nguồn thì không vào bài chính thức.
- Script dựng unit `tools/build_units.py`: viết nội dung gọn trong `content/`, tự dựng ra `courses/`.
- Kiểm tra đầu vào cho từng khóa (2 câu mỗi unit), đánh dấu "Gợi ý: Đi nhanh" trên Lộ trình.
- Thi thử cuối cấp A1 cho từng khóa: Nghe, Đọc, điền phiếu (chấm tự động), Viết và Nói (thu âm, tự chấm theo checklist). Tiếng Đức mô phỏng cấu trúc Start Deutsch 1.
- Game Der-Die-Das dùng chung bộ quy tắc giống (-ung, -e, -in, -chen, từ ghép…, có ghi ngoại lệ). Game riêng tự ẩn khi unit thiếu dữ liệu. Game Bắt lỗi hỗ trợ câu có từ thừa.
- Font Baloo 2 và Nunito lưu trong dự án, không gọi Google Fonts.
- Repo riêng tư trên GitHub.

## Giai đoạn 1 — 2026-11-27
- Khung app PWA (HTML/CSS/JS thuần, không cần build), chạy offline bằng service worker, cài được lên màn hình chính.
- Bộ máy chung: ôn lặp lại SM-2 (bước học, thẻ "khó", giới hạn thẻ mới/thẻ ôn), chấm điểm theo mô-đun ngôn ngữ, mở khóa unit ở 80%, chuỗi ngày chung + riêng từng khóa + đóng băng, cognate guard, kế hoạch hôm nay theo 3 chế độ, "Hôm nay bận", Sổ lỗi, sao lưu/khôi phục, xuất lịch .ics.
- Mô-đun ngôn ngữ: Đức (bàn phím ä ö ü ß, chấp nhận ae/oe/ue/ss có nhắc, chấm chữ hoa danh từ), Anh (US/UK, IPA, nhắc thiếu -s/-ed, a/an).
- 9 dạng game: Ghép cặp, Xây câu (chạm hoặc kéo thả), Điền chỗ trống, Nghe – chép, Tình huống, Bắt lỗi, Boss (thanh máu), Der-Die-Das Rush, A/An Rush.
- Màn hình: Hôm nay, Lộ trình, Unit (8 phần), Ôn thẻ lật 3D, Tiến độ, Lịch, Cài đặt, Sổ lỗi. Chế độ tối "lavender đêm". Mascot gấu Bông (5 biểu cảm, phụ kiện theo khóa).
- Nội dung: lộ trình A1–B2 của cả hai khóa (course.json); unit hoàn chỉnh Đức A1 U4 "Dinge & Wohnung" và Anh A1 U4 "Things".
- Kiểm thử: 68 test tự động (SRS, chấm điểm, mở khóa, tách hàng đợi, cognate guard, chuỗi ngày, sao lưu, lịch, nội dung, tương phản màu).

## Giai đoạn 0 — 2026-11-27
- Nghiên cứu nguồn cho cả hai ngôn ngữ, ghi vào `SOURCES.md`.
- Đề xuất kiến trúc, lộ trình unit, mô hình dữ liệu, kế hoạch học hằng ngày, kế hoạch giao diện: `docs/GIAI_DOAN_0_DE_XUAT.md`.
- Chốt theo trả lời của người học: tiếng Anh học từ A1 kèm chế độ "Đi nhanh" (đã có Aptis B1), mục tiêu IELTS 6.5 với nhánh IELTS mở từ B1, giọng US, chia giờ 40/5/30, tiếng Đức từ số 0, mascot gấu Bông.
