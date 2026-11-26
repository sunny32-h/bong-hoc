# Giai đoạn 0 — Đề xuất (chưa code)

> Trạng thái: **chờ mày duyệt**. Chưa có dòng code nào của app. Mọi nguồn tra cứu nằm ở [SOURCES.md](../SOURCES.md).

---

## 1. Mày đã trả lời gì, và tao suy ra gì

| Câu hỏi | Mày chọn | Tao suy ra (giả định) |
|---|---|---|
| Trình độ tiếng Anh | A1–A2, **đã có Aptis B1**, nhưng muốn học từ đầu | Khóa Anh **bắt đầu từ A1 Unit 0**. Unit A1–A2 có chế độ **"Đi nhanh"** (mục 5.0): làm bài kiểm tra unit trước, đạt ≥ 80% thì unit đó xong và từ của nó vào hàng ôn với khoảng cách dài hơn. Tắt được nếu mày muốn học kỹ từng bài. |
| Mục tiêu tiếng Anh | Giao tiếp + du lịch, và **IELTS 6.5** | Theo ielts.org, IELTS 5.5–6.5 tương đương **B2**. 6.5 nằm ở **đầu trên của B2**, nên phải làm chắc B2, không chỉ "chạm" B2. Thêm nhánh IELTS chạy song song từ B1 (mục 10). |
| Thời gian mỗi ngày | Trên 60 phút | **Đã chốt:** 75 phút, gồm Đức 40 phút, nghỉ 5 phút, Anh 30 phút. Chỉnh được. |
| Giọng Anh | US | **Đã chốt:** mặc định `en-US`, IPA theo US. Vẫn đổi sang UK được. |
| Mascot | gấu Bông | **Đã chốt.** |

**Đã xác nhận:**
- Tiếng Đức **bắt đầu từ số 0**: khóa Đức mở từ A1 Unit 0 (phát âm). Kiểm tra đầu vào tiếng Đức vẫn có, nhưng mặc định bỏ qua.
- Tiếng Đức được nhiều phút hơn vì bắt đầu thấp hơn. Mục tiêu là hai khóa tiến cùng nhịp về sau.
- **Vì sao nhắm B2 là hợp lý:** theo Thông tư 04/2024/TT-BVHTTDL (sửa Thông tư 06/2017), để xin **thẻ hướng dẫn viên du lịch quốc tế** cần ngoại ngữ từ **bậc 4 khung 6 bậc Việt Nam, tương đương B2 CEFR** trở lên, hoặc chứng chỉ trong Phụ lục I của thông tư. ⚠️ *Cần kiểm lại:* tao chưa đọc được Phụ lục I (mức điểm IELTS/TOEIC/Goethe cụ thể), và thông tư này đã được sửa tiếp bởi Thông tư 21/2025. Phải tra bản hợp nhất trước khi mày dùng thông tin này để quyết việc thi.

**Kỳ vọng thực tế:** Goethe-Institut ước tính cần **80–200 tiết học (mỗi tiết 45 phút)** để đạt A1, tức khoảng 60–150 giờ. Với 40 phút tiếng Đức mỗi ngày, A1 mất khoảng **3–8 tháng**. App giúp mày học đều và nhớ lâu, nhưng không có lối tắt.

---

## 2. Kiến trúc kỹ thuật

### 2.1. Chọn công nghệ: HTML + CSS + JavaScript thuần, không cần "build"

"Build" là bước dùng công cụ biến mã nguồn thành file chạy được. Tao **bỏ bước đó** vì:
- Đưa lên GitHub Pages chỉ là đẩy thư mục lên, không cần cài gì.
- Mày sửa một file JSON nội dung là thấy ngay, không phải chạy lệnh.
- Không phụ thuộc thư viện ngoài khi chạy. Ít thứ hỏng theo thời gian.

| Phần | Cách làm | Giải thích ngắn |
|---|---|---|
| Khung trang | Một trang duy nhất (`index.html`), chuyển màn hình bằng đường dẫn `#/...` | Gọi là "hash router". Chạy tốt trên GitHub Pages, không cần server. |
| Mã | JavaScript chia thành mô-đun (`import`/`export`) | Mỗi file một việc, dễ đọc. |
| Lưu tiến độ | **IndexedDB** trong trình duyệt | Kho dữ liệu có sẵn trong trình duyệt, chứa được nhiều hơn localStorage. Lịch sử ôn tập sẽ lớn dần. |
| Chạy offline | Service worker | Đoạn mã chạy nền, giữ bản sao app và các unit đã mở. Mở lần đầu có mạng, sau đó không cần mạng. |
| Cài như app | PWA (file `manifest.webmanifest`) | Trên điện thoại bấm "Thêm vào màn hình chính" là có icon như app thật. |
| Icon | **Lucide** (giấy phép ISC, miễn phí), chép file SVG cần dùng vào dự án | Không tải từ mạng, chạy offline. |
| Font | **Baloo 2** (tiêu đề) + **Nunito** (nội dung), giấy phép OFL, lưu sẵn trong dự án | Cả hai có bộ chữ tiếng Việt. Tao sẽ kiểm bằng render thật ở giai đoạn 1 (dấu chồng như "ẫ", "ặ" và ä ö ü ß). |
| Kiểm thử | Trang `tests.html` chạy trong trình duyệt | Máy mày **chưa có Node.js**, nên tao viết test chạy thẳng trong trình duyệt, không bắt mày cài gì. Tao tự chạy bằng trình duyệt tích hợp và báo kết quả thật. |

### 2.2. Bộ máy chung và mô-đun ngôn ngữ

```
app/
  core/            ← BỘ MÁY CHUNG, không biết gì về tiếng Đức hay tiếng Anh
    srs.js           lịch ôn lặp lại ngắt quãng
    session.js       dựng "Nhiệm vụ hôm nay", cognate guard
    grading.js       chấm điểm (gọi quy tắc riêng của từng ngôn ngữ)
    unlock.js        mở khóa unit (≥ 80%)
    storage.js       IndexedDB + xuất/nhập file sao lưu
    streak.js        chuỗi ngày, streak freeze
    tts.js, recorder.js   giọng đọc, thu âm
  games/           ← 7 dạng game chung
  lang/            ← MÔ-ĐUN NGÔN NGỮ (cắm vào bộ máy)
    de.js            bàn phím ä ö ü ß, ae→ä, chữ hoa danh từ, game Der-Die-Das…
    en.js            US/UK, IPA, game cặp âm tối thiểu, A/An/The…
  ui/              ← màn hình, mascot, thành phần giao diện
courses/
  de/course.json   ← danh sách cấp, unit, file đề thi
  de/a1/u01.json   ← mỗi unit một file, tải khi cần
  en/course.json
  en/a2/u01.json
bridge/            ← mô-đun Cầu nối Anh–Đức (giai đoạn 4)
tools/validate.js  ← script kiểm tra nội dung
tests.html, tests/ ← kiểm thử tự động
```

Mỗi mô-đun ngôn ngữ cung cấp cùng một bộ "cổng cắm":

| Cổng | Đức (`de`) | Anh (`en`) |
|---|---|---|
| `ttsLocales` | `de-DE` | `en-US` hoặc `en-GB` (chọn trong cài đặt) |
| `specialKeys` | ä ö ü ß Ä Ö Ü | không có |
| `normalizeAnswer` | Chấp nhận ae/oe/ue/ss, nhưng nhắc dạng đúng | Bỏ qua khác biệt US/UK (color/colour) |
| `gradeRules` | Danh từ viết thường = sai một nửa, kèm nhắc | Thiếu -s/-ed = lỗi được đánh dấu riêng |
| `extraGames` | Der-Die-Das Rush, Kasus, Vị trí động từ | Cặp âm tối thiểu, A/An/The Rush, Collocation, Phrasal Verb, Dòng thời gian thì |
| `examSpec` | Goethe-Zertifikat | Cambridge-style theo cấp, kèm IELTS/TOEIC sau |

Thêm ngôn ngữ thứ ba = thêm một file `lang/xx.js` và thư mục `courses/xx/`. Không động vào `core/`.

### 2.3. Ôn lặp lại ngắt quãng: dùng SM-2 có cải tiến

"Ôn lặp lại ngắt quãng" nghĩa là: từ nào mày nhớ tốt thì lâu sau mới hỏi lại, từ nào hay quên thì hỏi lại sớm.

- **Chọn SM-2** (thuật toán Anki dùng nhiều năm), vì nó đơn giản, mỗi thẻ chỉ cần vài con số, dễ kiểm thử.
- Có **FSRS** mới hơn, theo benchmark phía FSRS thì xếp lịch chính xác hơn, nhưng cần lịch sử ôn dài để "học" thói quen của mày và khó hiểu hơn. Tao **lưu đủ lịch sử ôn ngay từ đầu**, để sau này muốn đổi sang FSRS thì đổi được mà không mất dữ liệu.
- Bổ sung: bước học ban đầu (1 phút → 10 phút → 1 ngày), thẻ sai ≥ 4 lần thành **"khó"**, giới hạn thẻ mới mỗi ngày (mặc định **12 mỗi khóa**) và giới hạn thẻ ôn (mặc định **120 mỗi khóa**).
- Chấm 4 mức: *Quên / Khó / Nhớ / Dễ*.

---

## 3. Mô hình dữ liệu

### 3.1. Từ vựng tiếng Đức (ví dụ)

```json
{
  "id": "de-a1-u04-v03",
  "lemma": "Tisch",
  "pos": "noun",
  "gender": "m",
  "article": "der",
  "plural": "die Tische",
  "meaning_vi": "cái bàn",
  "examples": [{ "de": "Der Tisch ist neu.", "vi": "Cái bàn mới." }],
  "tip_vi": "Danh từ luôn viết hoa: der Tisch.",
  "cognate_group": null,
  "status": "verified"
}
```
Động từ có thêm: `"praesens_3sg": "fährt"`, `"perfekt": "ist gefahren"`, `"separable": false`, `"prep": "mit + Dativ"` nếu có.

### 3.2. Từ vựng tiếng Anh (ví dụ)

```json
{
  "id": "en-a2-u05-v07",
  "lemma": "book",
  "pos": ["noun", "verb"],
  "ipa": { "us": "/bʊk/", "uk": "/bʊk/" },
  "meaning_vi": { "noun": "quyển sách", "verb": "đặt (phòng, vé, tour)" },
  "collocations": ["book a room", "book a tour"],
  "irregular": null,
  "examples": [{ "en": "I want to book a tour for Saturday.", "vi": "Tôi muốn đặt một tour vào thứ Bảy." }],
  "cognate_group": "buch-book",
  "status": "verified"
}
```

`status` có ba giá trị: `verified` (đã khớp ≥ 2 nguồn), `draft`, `needs_check` (cần kiểm lại). **App chỉ đưa `verified` vào bài chính thức.** Script kiểm tra sẽ chặn những mục còn lại.

### 3.3. Unit

```json
{
  "id": "de-a1-u04", "course": "de", "level": "A1", "order": 4,
  "title": "Dinge & Wohnung",
  "can_do_vi": ["Tôi có thể gọi tên đồ vật trong nhà kèm der/die/das."],
  "vocab": ["…15–25 mục…"],
  "grammar": {
    "id": "de-g-artikel-nom",
    "explain_vi": "…", "compare_vi": "So với tiếng Việt: …",
    "correct": ["Das ist ein Tisch."], "wrong": [{ "text": "Das ist eine Tisch.", "why_vi": "…" }]
  },
  "listening": { "script": "…", "questions": ["…"] },
  "reading": { "text": "…", "questions": ["…"] },
  "games": [{ "type": "match" }, { "type": "build" }, { "type": "gap" }, { "type": "dictation" },
            { "type": "dialogue" }, { "type": "fix" }, { "type": "der_die_das" }, { "type": "boss" }],
  "test": { "pass": 0.8, "items": ["…"] },
  "review_from": ["de-a1-u02", "de-a1-u03"]
}
```

### 3.4. Tiến độ (lưu trong máy, xuất ra một file `.json` gộp cả hai khóa)

```json
{
  "version": 1,
  "settings": { "mode": "parallel", "minutes": { "de": 40, "en": 30 }, "accent": "us", "ipa": true },
  "courses": {
    "de": { "placement": "A1", "units": { "de-a1-u01": { "best": 0.92, "done": true } }, "streak": 5 },
    "en": { "placement": "A2", "units": {}, "streak": 3 }
  },
  "cards": { "de-a1-u04-v03:recog": { "ease": 2.5, "interval": 6, "reps": 3, "lapses": 0, "due": "2026-12-03", "hard": false } },
  "reviewLog": [["de-a1-u04-v03:recog", "2026-11-27T19:02:00", 3]],
  "mistakes": [{ "course": "en", "item": "…", "answer": "…", "date": "…" }],
  "streak": { "shared": 5, "freezes": 1 },
  "calendar": { "goals": { "de": { "days": 6, "minutes": 240 } }, "studied": ["2026-11-26"] }
}
```
Mỗi thẻ có **hai chiều**: `recog` (ngoại ngữ → Việt) và `recall` (Việt → ngoại ngữ, tự gõ). Khóa thẻ có tiền tố `de-`/`en-` nên **hai hàng đợi không bao giờ lẫn nhau**.

### 3.5. Cognate guard (chặn từ đồng gốc đứng cạnh nhau)

Từ đồng gốc là cặp từ Đức–Anh cùng gốc, ví dụ *Haus/house*, *Buch/book*. Chúng dễ "kéo" nhau làm mày lẫn. Quy tắc:
1. Mỗi cặp có chung một mã `cognate_group`.
2. **Không giới thiệu cả hai từ mới trong cùng một ngày.** Từ đến sau bị lùi 1 ngày.
3. Ở chỗ chuyển khối (hết khối Đức, sang khối Anh), 5 thẻ đầu của khối sau không được trùng nhóm với 5 thẻ cuối của khối trước.
4. Có kiểm thử tự động cho cả ba quy tắc.

---

## 4. Lộ trình tiếng Đức (A1 → B2)

Nguồn đối chiếu: danh sách từ và mô tả đề Goethe (Start Deutsch 1, Goethe-Zertifikat A2, B1), DW *Nicos Weg* (A1–B1), Duden/DWDS cho từng từ.
⚠️ **Cần kiểm lại:** cách xếp ngữ pháp vào từng cấp là theo thứ tự phổ biến của giáo trình. *Profile deutsch* (tài liệu chuẩn xếp ngữ pháp theo cấp) không xem miễn phí được. Ở giai đoạn 2–3 tao đối chiếu từng điểm với mô tả đề Goethe và ít nhất một nguồn khác trước khi viết bài.

### Đức A1 — 1 unit phát âm + 14 unit, cuối cấp mô phỏng *Start Deutsch 1*

| # | Chủ đề | Tôi có thể… | Ngữ pháp / trọng tâm |
|---|---|---|---|
| 0 | Aussprache | đánh vần tên mình, đọc đúng ä ö ü, ei/ie, ch, r | Chữ cái, nguyên âm dài/ngắn, ß, viết hoa danh từ |
| 1 | Hallo! | chào hỏi, nói tên và quê | *sein*, *heißen*, *kommen aus*; câu hỏi W- (wie, woher); **du và Sie** |
| 2 | Zahlen & Kontakt | cho số điện thoại, tuổi, email | Số 0–100; *haben*; Präsens động từ có quy tắc; câu hỏi Có/Không (động từ đứng đầu) |
| 3 | Familie | giới thiệu gia đình | Mạo từ sở hữu mein/dein/sein/ihr (Nominativ) |
| 4 | Dinge & Wohnung | gọi tên đồ vật trong nhà | **der/die/das**, ein/eine, *kein*; số nhiều. Bắt đầu game Der-Die-Das |
| 5 | Essen & Einkaufen | mua đồ ăn, hỏi giá | **Akkusativ** (den/einen); *möchte*; *Ich hätte gern …* (dùng như cụm cố định) |
| 6 | Tagesablauf | kể một ngày, nói giờ | Giờ giấc; **động từ tách** (aufstehen); **động từ đứng thứ 2** khi đảo trạng từ lên đầu |
| 7 | Freizeit | nói sở thích | Động từ bất quy tắc Präsens (fahren → fährt, lesen → liest); *gern*; **nicht vs kein** |
| 8 | Termine | hẹn giờ, nói ngày tháng | **Modalverben** können/müssen/wollen; "khung câu" (động từ chính về cuối) |
| 9 | In der Stadt | hỏi đường, hiểu chỉ đường | Imperativ (Sie/du); cụm giới từ cố định (*mit dem Bus*), chưa học Dativ bài bản |
| 10 | Unterwegs | mua vé, hiểu thông báo ga tàu | *dürfen*, *sollen*; đại từ Akkusativ (mich, dich…) |
| 11 | Kleidung & Wetter | mua quần áo, nói thời tiết | Màu sắc; *es regnet*; tính từ đứng sau *sein* |
| 12 | Körper & Gesundheit | đặt lịch khám, kể chỗ đau | Ôn Imperativ (*Nehmen Sie …*); *wehtun* |
| 13 | Arbeit & Beruf | nói nghề nghiệp, ngày xưa làm gì | Nghề nam/nữ (Lehrer/Lehrerin); **Präteritum war/hatte** |
| 14 | Formulare & Nachrichten | điền phiếu, viết tin nhắn ngắn | und/aber/oder/denn (không đổi vị trí động từ); luyện phần Schreiben của đề |

### Đức A2 — 14 unit, cuối cấp mô phỏng *Goethe-Zertifikat A2*

| # | Chủ đề | Ngữ pháp |
|---|---|---|
| 1 | Erinnerungen | **Perfekt** với *haben* |
| 2 | Reisen & Urlaub | Perfekt với *sein*, Partizip bất quy tắc |
| 3 | Wohnen | **Giới từ hai cách** (Wo? → Dativ / Wohin? → Akkusativ), stellen/stehen, legen/liegen |
| 4 | Geschenke & Feste | **Dativ** (mạo từ, mir/dir), động từ đi với Dativ (gefallen, helfen, schenken) |
| 5 | In der Stadt unterwegs | Giới từ + Dativ (aus, bei, mit, nach, seit, von, zu); + Akkusativ (durch, für, gegen, ohne, um) |
| 6 | Gesundheit & Gefühle | Câu phụ **weil** (động từ về cuối); *deshalb* |
| 7 | Arbeit & Bewerbung | Câu phụ **dass**; **Präteritum Modalverben** (konnte, musste…) |
| 8 | Mode & Einkaufen | **Đuôi tính từ** sau mạo từ xác định; welch-/dies- |
| 9 | Vergleiche | So sánh hơn/nhất (als, wie, am …sten; gut – besser – am besten) |
| 10 | Alltag | **Động từ phản thân** (sich freuen, sich interessieren für) |
| 11 | Medien | Câu phụ **wenn**; câu hỏi gián tiếp với *ob* và từ W- |
| 12 | Essen gehen | Đuôi tính từ sau mạo từ không xác định / không mạo từ |
| 13 | Pläne & Termine | Giới từ thời gian (vor, nach, seit, bis, ab); nói tương lai bằng Präsens + thời gian |
| 14 | Natur & Umwelt | Động từ đi với giới từ (warten auf, denken an); *worauf/darauf* ⚠️ ranh giới A2/B1, kiểm lại |

### Đức B1 — 15 unit, cuối cấp mô phỏng *Goethe-Zertifikat B1* (4 mô-đun: Lesen, Hören, Schreiben, Sprechen)

| # | Chủ đề | Ngữ pháp |
|---|---|---|
| 1 | Lebenswege | **Präteritum đầy đủ**; Plusquamperfekt |
| 2 | Wünsche & Träume | **Konjunktiv II** (würde, wäre, hätte, könnte) |
| 3 | Ratschläge | Konjunktiv II để khuyên và nói lịch sự (*Du solltest …*) |
| 4 | Menschen beschreiben | **Câu quan hệ** (Nom/Akk/Dat) |
| 5 | Arbeitswelt | **Passiv** hiện tại, Passiv với Modalverb |
| 6 | Geschichte & Orte | Passiv quá khứ (*wurde gebaut*), đọc năm. *Rất hợp nghề hướng dẫn viên* |
| 7 | Zukunft | **Futur I** (werden + Infinitiv), phỏng đoán |
| 8 | Konsum | **Genitiv**; wegen, trotz, während |
| 9 | Beziehungen | Liên từ hai phần (sowohl … als auch, weder … noch, nicht nur … sondern auch) |
| 10 | Lernen | *zu* + Infinitiv; um … zu / damit |
| 11 | Reiseprobleme | obwohl / trotzdem; viết thư phàn nàn |
| 12 | Kultur & Freizeit | Câu phụ thời gian: als, wenn, nachdem, bevor, während, seit |
| 13 | Gesundheit & Umwelt | n-Deklination; đuôi tính từ đầy đủ (Dativ, Genitiv) |
| 14 | Briefe & E-Mails | Email trang trọng và thân mật (phần Schreiben của đề B1) |
| 15 | Präsentieren & Diskutieren | Nêu ý kiến, thuyết trình ngắn (phần Sprechen của đề B1) |

### Đức B2 — 14 unit, cuối cấp mô phỏng *Goethe-Zertifikat B2*

| # | Chủ đề | Ngữ pháp / kỹ năng |
|---|---|---|
| 1 | Nachrichten | **Konjunktiv I**, lời nói gián tiếp |
| 2 | Hätte, wäre… | Konjunktiv II quá khứ (hätte gemacht, wäre gegangen) |
| 3 | Beschreiben | **Partizipialattribute** (*der lachende Mann*, *das renovierte Schloss*) |
| 4 | Fachtexte | **Danh từ hóa** (Verbalstil ↔ Nominalstil) |
| 5 | Prozesse | Thay thế Passiv (sein + zu, lassen sich, -bar); Zustandspassiv |
| 6 | Vermutungen | Modalverben chủ quan (*Er dürfte … sein*) |
| 7 | Zusammenhänge | je … desto, falls, sofern, indem, sodass |
| 8 | Feste Wendungen | Nomen-Verb-Verbindungen (*zur Verfügung stellen*) |
| 9 | Behördensprache | Giới từ + Genitiv (aufgrund, angesichts, innerhalb) |
| 10 | Tourismus & Kulturerbe | Dẫn tour bằng tiếng Đức, văn phong trình bày |
| 11 | Berufsleben | Thư xin việc, họp, thư trang trọng |
| 12 | Stellung nehmen | Viết bài lập luận (phần Schreiben của đề B2) |
| 13 | Diskussion | Phản biện, đồng ý/phản đối lịch sự |
| 14 | Gesellschaft | Tổng hợp, mô tả số liệu, hedging |

**Bài riêng cho lỗi người Việt (tiếng Đức):** rải vào các unit trên, cộng một mục "Luyện điểm yếu" luôn mở:
giống và mạo từ · các cách (Kasus) · vị trí động từ (thứ 2 / cuối câu phụ) · viết hoa danh từ · từ ghép (*Bahnhof* = Bahn + Hof, giống theo từ cuối) · ü/ö/ä · ch (ich/ach) · r · ß · nguyên âm dài/ngắn (*Miete/Mitte*) · Sie và du.

---

## 5. Lộ trình tiếng Anh (A1 → B2, C1 làm sau)

Nguồn đối chiếu: English Vocabulary Profile (Cambridge, xếp từng nghĩa của từ theo cấp), Oxford 3000 (A1–B2) và Oxford 5000 (thêm B2–C1), British Council LearnEnglish (chia ngữ pháp A1–A2 / B1–B2 / C1).
⚠️ **Cần kiểm lại:** ngữ pháp từng unit sẽ đối chiếu với *English Grammar Profile* (Cambridge) ở giai đoạn 2–3.

### 5.0. Chế độ "Đi nhanh" cho A1–A2 (vì mày đã có Aptis B1)

- Vào unit, app hỏi: **"Học đầy đủ"** hay **"Kiểm tra trước"**.
- Chọn "Kiểm tra trước": làm luôn bài kiểm tra cuối unit. Đạt ≥ 80% thì unit xong. Từ vựng vào hàng ôn nhưng bắt đầu ở khoảng cách 4 ngày, không phải 1 phút, để mày không ôn lại cái đã biết quá nhiều.
- Câu nào sai trong bài kiểm tra thì tự vào **Sổ lỗi**, và phần ngữ pháp liên quan được đánh dấu "nên xem lại".
- **Unit phát âm (Unit 0) và các bài lỗi người Việt (âm cuối, -s/-ed, a/the) không cho đi nhanh**, vì đây là chỗ người đã có B1 vẫn hay sai và ảnh hưởng thẳng tới điểm Speaking IELTS.
- Từ B1 trở đi tắt "Đi nhanh", học đầy đủ.

### Anh A1 — 1 unit âm + 12 unit (có "Đi nhanh")

| # | Chủ đề | Ngữ pháp / trọng tâm |
|---|---|---|
| 0 | Sounds of English | Đánh vần, **âm cuối**, /θ/ /ð/, bật/tắt IPA |
| 1 | Hello | **to be** (am/is/are), đại từ, quốc gia/quốc tịch |
| 2 | Personal info | Số, đánh vần tên, my/your/his/her, câu hỏi Wh- với *be* |
| 3 | Family | 's sở hữu; *have got* (UK) / *have* (US) |
| 4 | Things | **a/an**, **số nhiều** (-s/-es/-ies, bất quy tắc), this/that/these/those |
| 5 | Home & town | **there is/are**, giới từ nơi chốn |
| 6 | Daily routine | **Present simple** (I/you/we/they), nói giờ |
| 7 | His/her day | **-s/-es ngôi thứ ba** (đọc /s/ /z/ /ɪz/), do/does |
| 8 | Food & drink | *would like*, gọi món |
| 9 | Dates | **in/on/at** chỉ thời gian, tháng, số thứ tự |
| 10 | Abilities | **can/can't** |
| 11 | Right now | **Present continuous**, so với present simple |
| 12 | Getting around | Câu mệnh lệnh, chỉ đường; *was/were* |

### Anh A2 — 14 unit, cuối cấp mô phỏng *Cambridge A2 Key* · chuyên đề du lịch mở từ đây

| # | Chủ đề | Ngữ pháp |
|---|---|---|
| 1 | Last weekend | **Past simple** có quy tắc; đọc **-ed** /t/ /d/ /ɪd/ |
| 2 | Travel stories | Past simple bất quy tắc, câu hỏi, phủ định |
| 3 | Plans | **going to** |
| 4 | Predictions & offers | **will** vs going to |
| 5 | Shopping | **Đếm được/không đếm được**, some/any, much/many |
| 6 | Comparing places | **So sánh hơn và nhất** (so sánh điểm đến Việt Nam) |
| 7 | Habits | **Trạng từ tần suất** và vị trí |
| 8 | Experiences | **Present perfect** cơ bản (ever/never) |
| 9 | Rules & advice | **should, must, have to**; mustn't ≠ don't have to |
| 10 | At the hotel | Yêu cầu lịch sự: can/could, would like |
| 11 | Telling a story | **Liên từ** and/but/so/because, then/after that |
| 12 | Describing | Tính từ và trạng từ (-ly) |
| 13 | What happened? | Past continuous + when/while |
| 14 | Articles deep-dive | **a/an/the/không mạo từ** (điểm khó của người Việt) |

### Anh B1 — 15 unit, cuối cấp mô phỏng *Cambridge B1 Preliminary*

| # | Chủ đề | Ngữ pháp |
|---|---|---|
| 1 | Life so far | **Present perfect vs past simple**, for/since |
| 2 | Recent activities | Present perfect continuous |
| 3 | If… | **Điều kiện loại 0 và 1**, unless |
| 4 | Imagine | **Điều kiện loại 2** |
| 5 | Made in… | **Bị động** hiện tại/quá khứ (*It was built in 1802*) |
| 6 | He said… | **Câu tường thuật** |
| 7 | People & places | **Mệnh đề quan hệ** (xác định / không xác định) |
| 8 | The old days | **used to** |
| 9 | Likes & plans | **Gerund vs infinitive** |
| 10 | Getting on | **Phrasal verbs** (du lịch, sinh hoạt) |
| 11 | Must be… | Modal phỏng đoán (must/might/can't) |
| 12 | Polite questions | Câu hỏi gián tiếp, câu hỏi đuôi |
| 13 | Booking emails | Email trang trọng/thân mật (đặt tour) |
| 14 | Before that… | Past perfect, các thì kể chuyện |
| 15 | Tour talk | Nêu ý kiến, thuyết minh ngắn |

### Anh B2 — 14 unit, cuối cấp mô phỏng *Cambridge B2 First*

| # | Chủ đề | Ngữ pháp / kỹ năng |
|---|---|---|
| 1 | Regrets | **Điều kiện loại 3 và hỗn hợp** |
| 2 | Wishes | **wish / if only / I'd rather** |
| 3 | It is said… | Bị động nâng cao, *have something done* |
| 4 | Never have I… | **Đảo ngữ** |
| 5 | However… | **Liên kết nâng cao** (whereas, despite, nevertheless) |
| 6 | Formal style | **Danh từ hóa** |
| 7 | Being careful | **Hedging** (seem to, tend to, it could be argued) |
| 8 | By 2030… | Future continuous / future perfect |
| 9 | Should have… | Modal quá khứ |
| 10 | Natural English | Collocation, thành ngữ |
| 11 | What I mean is… | Câu chẻ (cleft sentences) |
| 12 | Complaints | Viết trang trọng, xử lý phàn nàn của khách |
| 13 | Debate | Thảo luận và lập luận |
| 14 | Heritage tours | Thuyết minh di sản bằng tiếng Anh |

**Bài riêng cho lỗi người Việt (tiếng Anh):** âm cuối và cụm phụ âm · /θ/ /ð/ · /r/ và /l/ · nguyên âm dài/ngắn (*ship/sheep*) · trọng âm từ và câu · ngữ điệu · -s/-es · -ed · thì · a/the · giới từ · collocation · phrasal verb.
Nghiên cứu về người Việt học tiếng Anh cho thấy lý do gốc: tiếng Việt không có cụm phụ âm, cuối âm tiết chỉ có khoảng 8 phụ âm (tiếng Anh khoảng 20), và p/t/k cuối không bật hơi. Người học hay bỏ âm cuối, rút gọn cụm phụ âm hoặc chêm thêm một âm "ơ". App sẽ có game cặp âm tối thiểu và bài shadowing tập trung vào đúng những lỗi này.

### Chuyên đề Tiếng Anh du lịch (mở từ A2, bật/tắt được), 8 gói

Đón khách ở sân bay · nhận phòng và giải quyết sự cố khách sạn · thuyết minh tại điểm tham quan · ăn uống và dị ứng · di chuyển, trễ chuyến · email đặt tour và xác nhận · xử lý phàn nàn · an toàn và tình huống khẩn cấp.

---

## 6. Cầu nối Anh–Đức (giai đoạn 4, mở khi Anh ≥ A2 và Đức ≥ A1)

Ví dụ từ dễ nhầm **đã kiểm chứng ở ≥ 2 nguồn**:

| Đức | Nghĩa thật | Bẫy tiếng Anh | Nguồn |
|---|---|---|---|
| das Gift | chất độc | *gift* = quà (tiếng Đức: Geschenk) | Wahrig Herkunftswörterbuch, Studyflix, sách học tiếng Đức |
| bekommen | nhận được | *become* = werden | Transparent Language, sách học tiếng Đức |
| also | vậy thì, cho nên | *also* = auch | Transparent Language, sách học tiếng Đức |
| das Handy | điện thoại di động | từ "giả tiếng Anh", người Anh không dùng | FluentU/Migaku, bài viết khác |
| der Chef | sếp | *chef* = đầu bếp (tiếng Đức: Koch/Chefkoch) | Transparent Language, sách học tiếng Đức |
| der Rat | lời khuyên; hội đồng | *rat* = con chuột (tiếng Đức: Ratte) | Duden, Wahrig |

⚠️ Các nguồn trên phần lớn là blog học ngoại ngữ. Trước khi đưa vào bài, tao tra lại từng từ ở **Duden hoặc DWDS** và một từ điển Anh (Oxford/Cambridge).

---

## 7. Kế hoạch học hằng ngày

### 7.1. Chế độ học (chọn trong Cài đặt)
- **(a) Song song mỗi ngày**, mặc định: khối Đức 40 phút, **nghỉ 5 phút** (có đồng hồ đếm), khối Anh 30 phút.
- **(b) Luân phiên ngày:** ngày chẵn Đức, ngày lẻ Anh. Vẫn có 5 phút ôn thẻ đến hạn của khóa kia để không bị dồn.
- **(c) Tập trung một khóa** trong N tuần. Khóa kia chạy "chế độ duy trì": chỉ ôn thẻ đến hạn, tối đa 10 phút.

### 7.2. Một khối học gồm gì (ví dụ khối Đức 40 phút)
1. **Ôn thẻ đến hạn**, khoảng 15 phút. Nếu quá nhiều, app cắt bớt và để phần dư sang hôm sau.
2. **Bài mới**, khoảng 15 phút: từ mới (tối đa 12 thẻ mới) + ngữ pháp + nghe/đọc.
3. **Một game**, khoảng 8 phút.
4. **Sổ lỗi**, 2 phút: luyện lại câu sai gần đây.

### 7.3. Ngày bận
Nút "Hôm nay bận": 5 phút mỗi khóa, chỉ ôn thẻ khó và thẻ đến hạn. **Vẫn giữ chuỗi.**

### 7.4. Chuỗi ngày, không gây áp lực
- Chuỗi chung (học ít nhất 1 khối) + chuỗi riêng từng khóa.
- **Streak freeze:** cứ 7 ngày liền được 1 lần "đóng băng", giữ tối đa 2. Mất chuỗi thì mascot chỉ nói "Không sao, mình học lại nhé", không hiện số ngày đã mất cho to.
- Không đếm ngược, không mất trái tim, không thông báo dồn dập. Nhắc 1 lần/ngày vào giờ mày chọn, chỉ trong app.
- Một khóa bị bỏ ≥ 3 ngày → thẻ gợi ý trên trang chủ: "Hôm nay ôn nhẹ tiếng Đức 10 phút nhé".

---

## 8. Kế hoạch giao diện

### 8.1. Bảng màu: **đã tính độ tương phản bằng code** (chuẩn WCAG AA cần ≥ 4.5:1)

| Cặp chữ / nền | Tỉ lệ | Kết quả |
|---|---|---|
| Chữ chính #3A3550 / kem #FFF9F0 | 11.11 | Đạt |
| Chữ phụ #6E6A85 / kem #FFF9F0 | 4.94 | Đạt |
| Chữ phụ #6E6A85 / lavender nhạt #E6DEFA | **3.99** | **Trượt** → dùng #5E5A75 (5.07) khi chữ phụ đặt trên lavender |
| Chữ trắng / nút lavender #7B66C9 | 4.58 | Đạt, nhưng sát ngưỡng |
| Lavender #7B66C9 **làm màu chữ** trên kem | **4.37** | **Trượt** → chữ màu tím dùng #6A55B8 (5.57) |
| Chữ chính / hồng #F7B6CF | 6.95 | Đạt |
| Chữ chính / sky #BFE0F5 | 8.42 | Đạt |
| Chế độ tối: chữ #EDE8FF / nền đêm #1E1A2E | 14.16 | Đạt |

**Hai khóa:** nhãn **DE** nghiêng lavender, nhãn **EN** nghiêng sky blue. Cùng một bộ màu chung, chỉ khác tông nhấn ở header, nhãn và khăn của mascot.

**Màu giống từ tiếng Đức**: tránh lavender (màu khóa Đức), sky (màu "đúng" và màu khóa Anh), hồng (điểm nhấn):

| Giống | Màu | Tỉ lệ |
|---|---|---|
| **der** | xanh bạc hà: chữ #1F5C46 / nền #CDEFE0 | 6.36 |
| **die** | đào: chữ #8F3A1F / nền #FFDCCB | 5.85 |
| **das** | vàng bơ: chữ #6B4F00 / nền #FFF0B3 | 6.69 |

Luôn hiện chữ *der/die/das* kèm màu, **không dùng màu làm tín hiệu duy nhất**, để người khó phân biệt màu vẫn dùng được.

**Phản hồi đúng/sai:** đúng = sky blue + dấu tích (5.43). Chưa đúng = **xám tím dịu** #ECE7F3 + biểu tượng "thử lại" + rung nhẹ (7.05). **Không dùng đỏ.**

### 8.2. Hình khối và chuyển động
Card bo 24px, nút bo 16px hoặc dạng viên thuốc, bóng `0 8px 24px rgba(123,102,201,0.12)`. Gradient chỉ ở nền, header, thanh tiến độ. Kính mờ chỉ ở thanh điều hướng/modal; máy không hỗ trợ thì dùng nền đặc 95%. Chuyển trang 250ms. Confetti pastel khi xong bài. Bật "giảm chuyển động" trong máy → tắt hết hiệu ứng.

### 8.3. Mascot: gấu **Bông**
- Gấu nhỏ tròn, lông **màu caramel sữa**, tai trong và má **hồng phấn** (điểm hồng nhỏ, đúng giới hạn 10–15%), mắt hạt đậu, vẽ bằng SVG để đổi biểu cảm.
- Tên "Bông" vì "gấu bông" quen với người Việt, ngắn, dễ thương.
- **Khóa Đức:** khăn len lavender + mũ len nhỏ. **Khóa Anh:** khăn sky blue + ba lô du lịch nhỏ (gợi nghề hướng dẫn viên).
- 5 trạng thái: vui · cổ vũ · ăn mừng · buồn nhẹ (khi sai) · ngủ gật (lâu không học).
- Thỉnh thoảng nói một câu ngắn kèm nghĩa: *"Super gemacht!"* (Làm tốt lắm!), *"Weiter so!"* (Cứ thế tiếp nhé!), *"Well done!"*, *"Keep going!"*.
- Kích thước nhỏ ở góc, không che nội dung học.

### 8.4. Điều hướng: thanh dưới 5 mục + nút chuyển DE/EN ở đầu màn hình

| Tab | Màn hình | Hành động chính |
|---|---|---|
| Hôm nay | Trang chủ: hero mềm, 2 thẻ khóa, nhiệm vụ hôm nay | "Bắt đầu học" |
| Lộ trình | Bản đồ unit dạng đường đi: khóa / mở / xong khác biệt rõ | "Vào unit" |
| Ôn thẻ | Flashcard lật 3D, nút nghe, 4 nút chấm | "Lật thẻ" |
| Tiến độ | Dashboard: vòng tiến độ, chuỗi ngày, từ đã vững, độ chính xác theo kỹ năng, thời gian tuần | (xem) |
| Lịch | Mục tiêu tuần, ngày đã học, giờ nhắc, xuất .ics | "Đặt mục tiêu" |

Mini game mở từ trong unit hoặc từ thẻ "Nhiệm vụ hôm nay". Cài đặt và sao lưu nằm ở biểu tượng bánh răng trên header. Mọi nút ≥ 44px, đặt ở nửa dưới màn hình để bấm bằng ngón cái.

---

## 9. Nghe – nói: giới hạn thực tế trên điện thoại

- **Giọng đọc (Web Speech API):** danh sách giọng **khác nhau theo máy và phiên bản hệ điều hành**. Có báo cáo trên iOS 18 là Safari mất một số giọng chất lượng cao. Trên iPhone mọi trình duyệt đều dùng chung lõi Safari. App sẽ: tự dò giọng `de-DE`/`en-US`/`en-GB`; không có thì hiện hướng dẫn cài giọng (iPhone: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói; Android: Cài đặt → Chuyển văn bản thành giọng nói). Trên iPhone phải bấm nút mới phát được tiếng, nên mọi chỗ đọc đều có nút loa.
- **Thu âm (MediaRecorder):** Safari iOS hỗ trợ từ 14.3. Có lỗi đã báo trên iOS 26: bản ghi dài bị cắt sau 20–30 giây. App giới hạn mỗi lần thu **≤ 15 giây** (đủ cho shadowing một câu) và chỉ giữ bản ghi trong phiên, không lưu vĩnh viễn.
- **Nhận dạng giọng nói:** không ổn định trên iPhone → **chỉ là tính năng thử nghiệm tùy chọn**, chưa làm ở giai đoạn 1.

---

## 10. Kiểm tra và thi

| Loại | Cách làm |
|---|---|
| Kiểm tra đầu vào | Riêng từng ngôn ngữ, câu hỏi tăng dần độ khó. Trả lời sai nhiều ở một cấp thì dừng. Cho nhảy cóc đến unit tương ứng. |
| Cuối unit | Trộn từ vựng, ngữ pháp, nghe, đọc. **Đạt ≥ 80%** để mở unit sau. Làm lại không giới hạn. |
| Cuối cấp Đức | Mô phỏng Goethe: A1 *Start Deutsch 1* (Hören ~20′, Lesen ~25′, Schreiben, Sprechen theo nhóm) · A2 (Lesen, Hören ~30′, Schreiben, Sprechen theo cặp ~15′) · B1 (4 mô-đun: Lesen 65′, Hören ~40′, Schreiben 60′, Sprechen ~15′) · B2 (4 mô-đun). ⚠️ Các trang goethe.de ghi thời lượng không thống nhất ở vài phần. Giai đoạn 2 tao lấy theo đề mẫu chính thức. |
| Cuối cấp Anh | Mô phỏng Cambridge theo cấp: A2 Key, B1 Preliminary, B2 First. Lý do: mỗi đề gắn với một cấp CEFR. IELTS và TOEIC là một đề cho mọi cấp, không hợp để kiểm tra từng cấp. |
| Luyện thi | **Đã chốt: IELTS, mục tiêu 6.5.** Bỏ TOEIC. Xem nhánh IELTS ngay dưới bảng. |
| Chấm | Nghe/đọc chấm tự động. Viết chấm theo checklist tự đánh giá. Nói luyện theo kịch bản + thu âm tự nghe lại. |

### 10.1. Nhánh IELTS (mục tiêu 6.5)

Đề IELTS: Listening 30′, Reading 60′, Writing 60′ (Task 1 khoảng 20′, Task 2 khoảng 40′), Speaking 11–14′. Speaking và Listening giống nhau ở bản Academic và General Training. Reading và Writing khác nhau.

Nhánh IELTS là một **nhánh phụ chạy song song**, không thay khóa chính:

| Khi nào mở | Nội dung |
|---|---|
| Xong B1 Unit 5 | **Làm quen đề:** dạng câu hỏi từng phần, cách chấm theo 4 tiêu chí, Speaking Part 1 (câu hỏi đời thường). |
| Trong B1 | Speaking Part 2 (nói 1–2 phút theo thẻ đề), Writing Task 2 dạng ngắn, các dạng Reading như True/False/Not Given. |
| Trong B2 | Writing Task 1, Writing Task 2 đầy đủ, Speaking Part 3, Listening đủ 4 phần, Reading đủ dài. |
| Cuối B2 | **Đề mô phỏng đầy đủ**, có bấm giờ. Nghe/đọc quy ra band. Viết/nói tự chấm theo checklist dựa trên bảng mô tả band công khai của IELTS. |

**Nói thẳng về giới hạn:** app chấm tự động được Listening và Reading. **Writing và Speaking thì app không chấm ra band chính xác được.** Checklist tự chấm giúp mày tiến bộ, nhưng muốn biết thật mình đang 6.0 hay 6.5 thì nên nhờ giáo viên chấm vài bài trước khi đi thi.

Thời gian: nhánh IELTS lấy **10 trong 30 phút tiếng Anh mỗi ngày**, chỉ từ khi nó mở. Gần ngày thi thì chuyển sang chế độ (c) "Tập trung một khóa" cho tiếng Anh.

⚠️ *Cần kiểm lại:* ielts.org nói rõ band IELTS **không khớp hoàn toàn** với các mốc CEFR, nên "xong B2 của app = 6.5" chỉ là ước lượng.

---

## 11. Chất lượng và kiểm thử

- **Kiểm thử tự động:** lịch SM-2 (khoảng cách ôn tăng/giảm đúng), chấm điểm (ae→ä, chữ hoa danh từ, -s/-ed), mở khóa unit ở 80%, hai hàng đợi không lẫn, cognate guard, xuất/nhập sao lưu không mất dữ liệu.
- **Script kiểm tra nội dung:** đủ trường, không trùng từ, câu ví dụ chứa từ đích, danh từ Đức có mạo từ và số nhiều, từ Anh có từ loại, chỉ mục `verified` mới vào bài.
- **Kiểm tra giao diện:** khung 375px, tương phản (script như trên), render dấu tiếng Việt và ä ö ü ß.
- Mỗi giai đoạn: chạy toàn bộ test, báo kết quả thật, kể cả phần trượt.

---

## 12. Kế hoạch giai đoạn 1 (sau khi mày duyệt)

Khung app + giao diện + bộ máy chung + **1 unit hoàn chỉnh mỗi khóa**: **Đức A1 Unit 4 "Dinge & Wohnung"** (thể hiện được Der-Die-Das, số nhiều, kein) và **Anh A1 Unit 4 "Things"** (a/an, số nhiều -s/-es/-ies, this/that; thể hiện được game A/An/The Rush và chế độ "Đi nhanh"). Tao chọn unit A1 vì khóa Anh giờ bắt đầu từ A1, nên unit này dùng tiếp được ở giai đoạn 2. Đủ 7 dạng game chung + mỗi khóa ít nhất 1 game riêng, ôn thẻ, kiểm tra cuối unit, dashboard, lịch, chuyển khóa, xuất/nhập sao lưu, offline, README tiếng Việt.

⚠️ **Chưa có ở giai đoạn 1** (đã ghi để không bị quên): kiểm tra đầu vào đầy đủ (chỉ có bản rút gọn), toàn bộ unit khác, Cầu nối Anh–Đức, chuyên đề du lịch, luyện thi, nhận dạng giọng nói.

---

## 13. Chỗ chưa chắc (tổng hợp)

1. Mức điểm cụ thể trong Phụ lục I Thông tư 04/2024 và nội dung sửa đổi ở Thông tư 21/2025.
2. Cấp chính xác của từng điểm ngữ pháp (Profile deutsch, English Grammar Profile).
3. Thời lượng một số phần thi Goethe (các trang goethe.de ghi khác nhau).
4. Danh sách từ Goethe A2: không tìm thấy bản trên goethe.de, chỉ thấy bản chép lại từ sách Hueber. Chỉ dùng làm tham chiếu.
5. Giọng đọc tiếng Đức có sẵn trên điện thoại của mày hay không: kiểm ở giai đoạn 1.
6. Cách xếp unit ở trên là bản nháp có lý do, sẽ chốt từng cấp trước khi viết nội dung cấp đó.

## 14. Việc mày cần quyết

**Đã chốt (2026-11-27):** thời gian 40 / 5 / 30 · giọng US · IELTS 6.5 · Đức từ số 0 · gấu Bông · tiếng Anh học từ A1, có "Đi nhanh".

**Còn lại:**
1. **Duyệt** kiến trúc (JS thuần, không build, test chạy trong trình duyệt) và lộ trình, để sang giai đoạn 1.
2. **IELTS Academic hay General Training:** chưa gấp, quyết trước khi làm Reading/Writing của nhánh IELTS. Đi du học hoặc học lên thường cần Academic. Đi làm hoặc định cư thường dùng General. Nếu chưa rõ thì tao mặc định Academic, vì nó được chấp nhận rộng hơn.
3. **Thư mục dự án:** hiện tài liệu nằm trong thư mục tạm của phiên này. Trước giai đoạn 1 nên chuyển sang một thư mục thật (và tạo repo GitHub) để commit từng giai đoạn.
