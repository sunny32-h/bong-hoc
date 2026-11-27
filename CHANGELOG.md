# Nhật ký thay đổi

## Gấu Bông mới, game mới, ôn kiểu game — 2026-11-28
- **Vẽ lại gấu Bông:** lông có khối (đổ sáng – tối), tai trong hồng, mắt to long lanh hai đốm sáng, mũi bóng, má hồng mờ, lông tơ ở mép đầu, bụng kem, bàn chân có đệm hồng. Giữ đủ 5 biểu cảm, khăn, mũ len, và mọi món ở Tiệm của Bông vẫn vừa.
- **3 game mới cho mọi unit:** Bóng bay (chạm đúng từ trước khi bóng bay mất), Lật thẻ trí nhớ (tìm cặp từ – nghĩa; chỉ tính sai khi đã từng thấy thẻ đó), Đánh vần (xếp chữ cái thành từ, có 2 chữ thừa). Máy bật "Giảm chuyển động" thì bóng đứng yên, không tính giờ.
- **Ôn thẻ kiểu game:** chọn 1 trong 4, có đồng hồ, combo và mật ong. Đúng và nhanh = "Nhớ", đúng nhưng quá 8 giây = "Khó", sai = "Quên"; không bao giờ chấm "Dễ" vì trắc nghiệm dễ hơn tự nhớ. Phương án nhiễu ưu tiên từ đã học, cùng từ loại. Nút "Ôn kiểu game" ở trang chủ và công tắc Lật thẻ / Kiểu game ở màn Ôn thẻ.
- **Trang trí thêm:** dây cờ đuôi nheo dưới thanh trên cùng và ở đầu mỗi cấp, sticker sao/tim ở góc thẻ, ngôi sao nhỏ cạnh tiêu đề, tai gấu trên tab đang chọn, hoa – cây – nấm – mây – dấu chân gấu dọc Lộ trình, Bông đứng chờ ở bài đang mở. Tắt "Lấp lánh" trong Cài đặt thì bớt trang trí.
- Kiểm thử: 112 test qua (thêm 5 test); quét tự động 479 màn hình (3 game mới × mọi unit, ôn kiểu game) không lỗi JavaScript.

## Cấp C2 — 2026-11-28
- **Đề cương C2 mới** (`docs/C2_DE_XUAT.md`): 10 unit mỗi khóa, tập trung vào sắc thái, văn phong, diễn đạt lại và kỹ năng làm bài thi; hướng dẫn bằng ngôn ngữ đích, tiếng Việt nằm sau nút.
- **Đức C2, 10 unit:** tiểu từ tình thái (ja, doch, eben, halt, wohl…), mệnh đề phân từ (Kaum angekommen, …), viết lại văn danh từ ↔ văn động từ, vorausgesetzt / angenommen / infolgedessen / nichtsdestotrotz, thành ngữ, tầng văn phong, cấu trúc nhượng bộ (wenngleich, so … auch, mag … auch), Futur II, hätte … tun müssen, thư bạn đọc.
- **Anh C2, 10 unit:** sắc thái nghĩa và nói giảm, cấu tạo từ (Part 3 CPE), viết lại câu với từ khóa (Part 4 CPE), thành ngữ báo chí, thể sai khiến, tương lai trong quá khứ, thuyết phục, nhượng bộ và bài luận tóm tắt – đánh giá (Writing Part 1), mệnh đề phân từ, viết review (Writing Part 2).
- **Thi thử cuối cấp C2:** Đức theo Goethe-Zertifikat C2 (Schreiben: viết lại Kurzreferat + thư bạn đọc), Anh theo Cambridge C2 Proficiency (bài luận 240–280 từ + review 280–320 từ, Speaking 3 phần). Huy hiệu Đức C2, Anh C2.
- Từ vựng C2 đối chiếu 2 nguồn: 320/320 (toàn bộ A1–C2: 2562/2562). Thay 26 từ chưa đủ nguồn (Đức: unterstellen, vieldeutig, Spannungsbogen, Umformulierung, Gegenposition, abwenden, unverzeihlich; Anh: tarnish, uncharted, far-fetched, double-edged, refurbishment, contractor, entice, perish, venture, ill-fated, counterargument, underpin, admittedly, tenuous, letdown, cliché, understated, overrated, exquisite – vài từ thay hai lần).
- Thành ngữ, nhãn văn phong và mốc lịch sử trong bài được đối chiếu 2 nguồn (xem SOURCES.md); bỏ "sich begeben", "abhauen" vì chưa đủ nguồn.
- Kiểm tra: course.json nay có 6 cấp; trình kiểm tra nội dung yêu cầu giải thích bằng ngôn ngữ đích cho cả C2. 107 test qua; quét tự động 324 màn hình C2 không có lỗi JavaScript.

## Lấp lánh, phần thưởng, âm thanh — 2026-11-28
- **Mật ong của Bông:** trả lời đúng được mật, đúng liên tiếp có combo (×2 từ combo 5, ×3 từ combo 10), xong lượt +5, không sai câu nào (≥3 câu) +10. Ôn thẻ nhớ được +1/thẻ, qua unit +20, đạt thi cuối cấp +100, Luyện điểm yếu, Cầu nối, Du lịch, đề IELTS thử cũng có thưởng. Hũ mật ở thanh trên cùng, mật bay vào hũ mỗi lần nhận.
- **Quà mỗi ngày:** 10 hũ, mở ngày liền nhau thì +2 mỗi ngày (tối đa 30), bỏ một ngày quay về 10. Chấm hồng trên hũ mật báo còn quà.
- **Tiệm của Bông** (`#/shop`): 6 món cho Bông (nơ, vòng hoa, kính, tai nghe, mũ tiệc, vương miện), 4 nền trang trí (mây, vườn hoa, trời sao, kẹo ngọt), 3 hiệu ứng khi trả lời đúng (tim, cánh hoa, bong bóng). Đồ chỉ để trang trí, không ảnh hưởng bài học.
- **Hiệu ứng:** sao lấp lánh trên nền, ánh sáng lướt qua nút chính và thanh tiến độ, Bông bay lơ lửng ở trang chủ, nổ lấp lánh khi trả lời đúng, chữ "+mật" và "Combo!" bay lên, thanh combo có lửa, hộp thưởng cuối lượt có tia sáng xoay và mật đếm tăng dần.
- **Âm thanh** tự tạo bằng WebAudio (không file, không mạng): bấm nút, đúng, sai, combo cao dần, lật thẻ, nhận mật, quà, thắng, lên cấp. Cài đặt có công tắc, âm lượng, nút nghe thử; thêm công tắc tắt lấp lánh nền.
- Máy bật "Giảm chuyển động" thì tắt chuyển động; máy yếu tự tắt lớp lấp lánh. Màu chữ mới đều qua kiểm tương phản WCAG (thêm test).
- Kiểm thử: 107 test qua (thêm 12 test phần thưởng + 1 test tương phản); quét 22 màn hình trong trình duyệt, cả chế độ tối, không lỗi JavaScript.

## Ngữ điệu câu — 2026-11-28
- Thêm chủ đề **Ngữ điệu câu** (tiếng Anh) vào Luyện điểm yếu, mở từ Anh A1 U2: 14 câu luyện chọn ngữ điệu cho câu kể, câu hỏi Wh-, câu hỏi Có/Không, câu hỏi lựa chọn (A hay B?) và đuôi câu hỏi (xuống giọng = xác nhận, lên giọng = hỏi thật; câu đuôi mở từ Anh B1 U11).
- Mỗi quy tắc đối chiếu 2 nguồn (Wikipedia, sách mở của Đại học Kansas, British Council TeachingEnglish). Quy tắc "liệt kê: lên giọng từng mục, xuống ở mục cuối" mới có 1 nguồn nên chưa đưa vào.
- Bài không phát giọng mẫu, vì giọng máy đọc ngữ điệu chưa chuẩn: người học tự đọc to rồi chọn.
- Kiểm thử: 94 test qua; chạy thử cả chủ đề trong trình duyệt không lỗi.

## Cấp C1 — 2026-11-28
- **Đề cương C1 mới** (`docs/C1_DE_XUAT.md`), vì kế hoạch giai đoạn 0 chỉ ghi "C1 làm sau": 12 unit mỗi khóa, hướng dẫn bằng ngôn ngữ đích, không có "Đi nhanh".
- **Đức C1, 12 unit:** Konjunktiv I mọi thì và dẫn nguồn (zufolge/laut/nach), Funktionsverbgefüge mang nghĩa bị động, Partizipialattribute mở rộng và zu + Partizip I, zumal / insofern … als / wohingegen / geschweige denn / es sei denn, bị động với modal ở quá khứ và es gilt zu / bleibt abzuwarten, Vorfeld – Ausklammerung – Thema/Rhema, modal phỏng đoán ở quá khứ, giới từ Genitiv trang trọng (zwecks, mangels, hinsichtlich, ungeachtet), als ob / zu … als dass / ohne dass, cấu tạo từ, văn phong hành chính, mạch văn với từ quy chiếu.
- **Anh C1, 12 unit:** điều kiện nâng cao và đảo ngữ (Had I known, Were it not for, But for), thức giả định, cụm danh từ phức và mệnh đề rút gọn, albeit / notwithstanding / whereby / thereby, động từ tường thuật, đảo nhấn mạnh (Such was…, So … that, Not until…), sắc thái modal (may well, bound to, could hardly), bị động vô nhân xưng trong kinh doanh, tỉnh lược và thay thế, văn phong trang trọng – thân mật, ngôn ngữ miêu tả, diễn đạt lại – tóm tắt – dẫn nguồn.
- **Thi thử cuối cấp C1:** Đức theo Goethe-Zertifikat C1 (Schreiben: bài diễn đàn ~230 từ + email trang trọng; Sprechen: thuyết trình + thảo luận), Anh theo Cambridge C1 Advanced (bài luận 220–260 từ + đề xuất 220–260 từ; Speaking 4 phần).
- Huy hiệu Đức C1, Anh C1; thêm câu C1 cho game Vị trí động từ và Ghép collocation.
- Từ vựng C1 đối chiếu 2 nguồn: 384/384 (toàn bộ A1–C1: 2242/2242). Thay 11 từ chưa đủ nguồn (Weiterbildung → Arbeitsmarkt; variable → factor, quantify → analyze, deforestation → pollution, headline → reporter, timeless → elegant, urbanization → housing, assist → notify, savor → gaze, paraphrase → revise, synthesize → evaluate). Test đuôi -s bắt được và sửa một lỗi do app viết (breakthroughs đọc /z/).
- Kiểm thử: 94 test qua; quét tự động 370 màn hình C1 không có lỗi JavaScript.

## Luyện điểm yếu — 2026-11-28
- **Mục "Luyện điểm yếu" luôn mở** (nút ở trang chủ, theo khóa đang học), đúng danh sách lỗi người Việt trong kế hoạch giai đoạn 0. Bài chỉ dùng từ và ngữ pháp đã học (unit đã qua hoặc đã nắm ở kiểm tra đầu vào); chủ đề chưa đủ nội dung ghi rõ "Mở khi qua …".
  - Đức (11 chủ đề): giống và mạo từ, từ ghép (giống theo từ cuối), Kasus, vị trí động từ, viết hoa danh từ, Sie và du, nguyên âm dài – ngắn, ü/ö/ä, ch (ich-Laut/ach-Laut), r và l, ß hay ss.
  - Anh (12 chủ đề): âm cuối và cụm phụ âm, /θ/ /ð/, /r/ /l/, nguyên âm dài – ngắn, đọc đuôi -s/-es, đọc đuôi -ed, trọng âm từ, thì, a/an/the/không mạo từ, giới từ, phrasal verb, collocation.
  - **Gợi ý cho mày:** chủ đề có nhiều lỗi chưa sửa trong 30 ngày (lấy từ Sổ lỗi) hoặc lần luyện trước dưới 80% được đưa lên đầu.
- Phát âm 32 mục tiếng Đức (20 cặp từ, 12 từ có ß/ss) đối chiếu 2 nguồn bằng script mới `tools/check_ipa_de.py`: de.wiktionary + DWDS, hoặc en.wiktionary khi DWDS không ghi IPA. Bỏ 2 cặp chưa khớp (Bruder/Brüder, Tier/Tür). Quy tắc ß/ss được test đối chiếu với IPA.
- Câu hỏi đuôi -s, -ed và trọng âm tính tự động từ IPA đã kiểm chứng (bỏ từ bất quy tắc và từ khó đếm âm tiết), nên không thêm dữ kiện nào chưa có nguồn.
- **Sửa lỗi nội dung cũ** tìm ra nhờ phần này:
  - "groups" ghi đọc đuôi /z/, đúng là /s/ (A2 U2). Test mới đối chiếu mọi đuôi -s ghi trong bài với IPA.
  - Script chọn nhầm phát âm của từ loại khác với từ đổi trọng âm: refund (danh từ /ˈriːfʌnd/), discount (danh từ /ˈdɪskaʊnt/), increase (danh từ /ˈɪnkriːs/), suspect (động từ /səˈspɛkt/). Script giờ đọc nhãn từ loại trong mục phát âm của Wiktionary; chạy lại cả 912 từ tiếng Anh, chỉ 4 từ này đổi.
- Chưa có: bài luyện ngữ điệu câu (cần giọng đọc thật, giọng máy chưa đủ chuẩn).
- Kiểm thử: 94 test qua; chạy thử cả 23 chủ đề trong trình duyệt không lỗi.

## IELTS phần nâng cao — 2026-11-28
- Mở khi qua hết cấp B1 tiếng Anh (học xong hoặc qua kiểm tra đầu vào), tắt cùng nhánh IELTS trong Cài đặt.
- **Writing Task 1:** Academic (tả biểu đồ cột, có bảng số và mẫu câu tả xu hướng; số liệu tự đặt, có ghi rõ) và General Training (viết thư theo tình huống, 3 gạch đầu dòng). Hiện theo loại đề đã chọn; "Chưa chọn" thì hiện cả hai. Có đồng hồ 20 phút, đếm từ, bài mẫu ≥ 150 từ, checklist tự chấm.
- **Speaking Part 3:** 2 chủ đề nối với thẻ Part 2 (du lịch; học và dạy), cách trả lời 4 bước, mẫu câu thận trọng, thu âm từng câu.
- **Đề thi thử rút gọn:** Nghe 10 câu (2 phần, mỗi bài chỉ nghe 1 lần), Đọc 10 câu (T/F/NG, trắc nghiệm, điền từ; 15 phút), Viết Task 1 + Task 2 (60 phút), Nói Part 1–3. Nghe và Đọc chấm tự động (sai chính tả tính là sai, như đề thật); app không đổi ra band.
- Đề General Training (Reading 3 phần/40 câu/2.150–2.375 từ; Writing Task 1 viết thư ≥ 150 từ, Task 2 ≥ 250 từ) nay đã đối chiếu đủ 2 nguồn (trang chi tiết ielts.org + Cambridge English), bỏ nhãn "cần kiểm lại".
- Kiểm thử: 88 test qua (thêm kiểm tra mở khóa phần nâng cao, dữ liệu đề thi thử, chấm câu tự gõ); chạy thử trọn đề trong trình duyệt không lỗi.

## Cấp B2 — 2026-11-28
- **Đức B2 đủ 14 unit** (Nachrichten → Gesellschaft): Konjunktiv I và lời nói gián tiếp, Konjunktiv II quá khứ, Partizipialattribute, danh từ hóa, các cách thay bị động (sein + zu, sich lassen, -bar) và bị động trạng thái, modal phỏng đoán (muss/dürfte/könnte, soll/will), je … desto / falls / sofern / indem / sodass, Nomen-Verb-Verbindungen, giới từ + Genitiv, TeKaMoLo khi thuyết minh, nguyên mẫu với zu (quá khứ, bị động) trong thư xin việc, nối lập luận, phản bác lịch sự, mô tả số liệu.
- **Anh B2 đủ 14 unit** (Regrets → Heritage tours): câu điều kiện loại 3 và hỗn hợp, wish / if only / I'd rather / it's time, bị động nâng cao và have something done, đảo ngữ, liên từ đối lập, danh từ hóa, rào đón (hedging), tương lai tiếp diễn và hoàn thành, modal quá khứ, collocation và thành ngữ, câu chẻ, thư khiếu nại trang trọng, lập luận và nhượng bộ, mệnh đề phân từ khi thuyết minh di sản.
- **Thi thử cuối cấp B2:** Đức theo 4 mô-đun Goethe-Zertifikat B2 (Schreiben: bài diễn đàn + tin nhắn công việc trang trọng; Sprechen: thuyết trình + thảo luận), Anh theo cấu trúc Cambridge B2 First (bài luận 140–190 từ + bài review; Speaking 4 phần, ảnh thay bằng mô tả chữ).
- **Game mới: Ghép collocation** (Anh, mở từ B2 U9, 20 cặp: make/do/take/pay/have, heavy rain, strong coffee…). Game Dòng thời gian các thì thêm tương lai tiếp diễn và tương lai hoàn thành; game Vị trí động từ thêm câu B2.
- Huy hiệu Đức B2, Anh B2.
- Năm UNESCO trong bài (Huế 1993, Hạ Long 1994, Hội An và Mỹ Sơn 1999, Phong Nha – Kẻ Bàng 2003, Thăng Long 2010) đối chiếu danh sách và bài riêng trên Wikipedia; Tràng An bị bỏ vì hai nguồn ghi khác năm. Số liệu thống kê trong bài là số ví dụ tự đặt, có ghi rõ.
- Từ vựng B2 đối chiếu 2 nguồn: 448/448 (toàn bộ A1–B2: 1858/1858). Thay 11 từ chưa khớp đủ nguồn (annehmen → schätzen, zweifeln → bezweifeln, übernehmen → leisten; despite → spacious, prefer → rate, departure → journey, oversleep → deny, emphasize → stress, genuine → sincere, dissatisfaction → satisfaction, disappointing → terrible). Các từ bị thay vẫn được dùng trong câu, chỉ không thành thẻ ôn.
- Kiểm thử: 88 test qua; quét tự động 234 màn hình B2 không có lỗi JavaScript.

## Cấp B1 — 2026-11-28
- **Đức B1 đủ 15 unit** (Lebenswege → Präsentieren & Diskutieren): Präteritum, Plusquamperfekt, Konjunktiv II, câu quan hệ, Passiv hiện tại và quá khứ, Futur I, Genitiv, liên từ hai phần, zu + Infinitiv / um … zu / damit, obwohl / trotzdem, câu phụ thời gian, n-Deklination và đuôi tính từ đầy đủ, email trang trọng, nêu ý kiến và thuyết trình.
- **Anh B1 đủ 15 unit** (Life so far → Tour talk): present perfect và past simple, present perfect continuous, câu điều kiện 0/1/2, bị động, câu tường thuật, mệnh đề quan hệ, used to, -ing / to + V, phrasal verbs, modal phỏng đoán, câu hỏi gián tiếp và câu hỏi đuôi, email đặt tour, past perfect, nêu ý kiến.
- **Từ B1, hướng dẫn bằng ngôn ngữ đích** (đúng yêu cầu gốc): mục tiêu và giải thích ngữ pháp viết bằng tiếng Đức/Anh đơn giản; tiếng Việt nằm trong nút "Giải thích tiếng Việt". Script kiểm tra nội dung bắt buộc điều này cho mọi unit từ B1.
- **Thi thử cuối cấp B1:** Đức theo 4 mô-đun của Goethe-Zertifikat B1 (3 bài viết: email cá nhân, ý kiến diễn đàn, email trang trọng; Sprechen 3 phần), Anh theo cấu trúc Cambridge B1 Preliminary (email và truyện khoảng 100 từ; Speaking 4 phần, phần tả ảnh thay bằng mô tả chữ).
- Nhánh IELTS mở đúng mốc kế hoạch: xong Unit 5 của Anh B1. Có lựa chọn Academic / General Training / Chưa chọn.
- Các mốc lịch sử trong bài (Văn Miếu 1070, Quốc Tử Giám 1076, cầu Long Biên 1899–1902 do Daydé & Pillé thiết kế, chùa Một Cột 1049 và bị phá năm 1954, Bức tường Berlin 1961–1989) đều đối chiếu 2 nguồn.
- Thêm huy hiệu Đức B1, Anh B1.
- Game Vị trí động từ và Dòng thời gian các thì có thêm câu B1 (bị động, câu quan hệ, Futur, present perfect continuous, past perfect).
- Từ vựng B1 đối chiếu 2 nguồn: 480/480 (toàn bộ A1–B1: 1410/1410). Thay 4 từ chưa khớp đủ nguồn (renovate → repair, tired → sleepy, superpower → dream, eventually → meanwhile). Script đọc thêm dạng mẫu Wiktionary có mỏ neo (reserve#Verb).
- Kiểm thử: 88 test qua; quét tự động 164 màn hình B1 không lỗi.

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
