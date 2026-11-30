# 📘 Trắc nghiệm DevOps & Middleware — Technical Leader

Trang tĩnh (static site) để luyện trắc nghiệm phỏng vấn vị trí **Technical Leader** trong mảng DevOps / Middleware.

Mỗi lần tải lại trang (F5) hoặc bấm **Lượt thi mới**, hệ thống rút ngẫu nhiên **20 câu** từ ngân hàng **120 câu** đã biên soạn, trộn lẫn 3 mức độ (cơ bản / nâng cao / chuyên sâu) trên 9 chủ đề. Sau khi trả lời, trang hiển thị **đáp án đúng kèm giải thích chi tiết** và tài liệu tham khảo.

> **Không cần build, không cần mạng.** Toàn bộ HTML/CSS/JS nằm trong repo, không dùng thư viện CDN — chạy được offline, trong intranet, hay mở trực tiếp bằng `file://`.

---

## 📑 Mục lục

- [Tính năng](#-tính-năng)
- [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [Chạy local](#-chạy-local)
- [Deploy](#-deploy)
- [Ngân hàng câu hỏi](#-ngân-hàng-câu-hỏi)
- [Thêm / sửa câu hỏi](#-thêm--sửa-câu-hỏi)
- [Tuỳ biến giao diện](#-tuỳ-biến-giao-diện)
- [Kiểm thử](#-kiểm-thử)
- [License](#-license)

---

## ✨ Tính năng

| Tính năng | Mô tả |
|---|---|
| **Random mỗi lượt** | 20 câu ngẫu nhiên từ 120 câu, mỗi lần F5 là một bộ mới |
| **Trộn đáp án** | Vị trí đáp án đúng được xáo trộn ngẫu nhiên (phân bố đều ~25% mỗi vị trí A/B/C/D) |
| **2 chế độ** | 📝 *Làm bài* (ẩn đáp án tới khi nộp) và 📚 *Học từng câu* (hiện đáp án ngay) |
| **Giải thích chi tiết** | Markdown + code block + bảng + link tài liệu chính thức cho mỗi câu |
| **Phân tích theo chủ đề** | Biểu đồ điểm theo từng chủ đề để thấy điểm yếu |
| **Bấm giờ** | 20 phút/lượt, tự nộp bài khi hết giờ |
| **Điều hướng linh hoạt** | Lưới điều hướng 1–20, phím tắt `1`–`6` chọn đáp án, `←` `→` chuyển câu |
| **Responsive** | Tương thích desktop / tablet / mobile |
| **In được** | CSS `@media print` cho phép in đề + giải thích ra PDF |

---

## 📂 Cấu trúc thư mục

```
.
├── index.html                  # Trang chính (khung giao diện)
├── assets/
│   ├── css/
│   │   └── style.css           # Toàn bộ style (dark theme, responsive, print)
│   └── js/
│       ├── markdown.js         # Mini markdown renderer (tự viết, không CDN)
│       ├── data.js             # ⭐ Ngân hàng 120 câu hỏi + giải thích
│       ├── quiz.js             # Engine: random, chấm điểm, thống kê (thuần logic)
│       └── app.js              # UI layer: render, navigate, timer, kết quả
├── .github/
│   └── workflows/
│       └── deploy.yml          # Tự động publish lên GitHub Pages
├── README.md
└── LICENSE
```

**Nguyên tắc phân tách:**

- `data.js` — **chỉ chứa dữ liệu**. Muốn thêm câu hỏi chỉ cần sửa file này.
- `quiz.js` — **logic thuần**, không đụng DOM → test được bằng Node.js, tái sử dụng được.
- `app.js` — **chỉ lo render & tương tác**.
- `markdown.js` — **render markdown → HTML** (escape trước khi render để chống XSS).

---

## 🚀 Chạy local

Không cần cài gì cả:

```bash
# Cách 1: mở trực tiếp
open index.html          # macOS
xdg-open index.html      # Linux
start index.html         # Windows

# Cách 2: chạy web server (khuyến nghị để test đúng như production)
python3 -m http.server 8080
npx serve .
```

Rồi mở `http://localhost:8080`.

---

## 🚀 Deploy

### 1. GitHub Pages (đã cấu hình sẵn)

File `.github/workflows/deploy.yml` tự động publish lên GitHub Pages mỗi khi push lên nhánh `main`.

```bash
# Bật Pages cho repo
# GitHub → Settings → Pages → Source: "GitHub Actions"

git add .
git commit -m "feat: trang trắc nghiệm DevOps cho Technical Leader"
git push origin main
```

Sau khi workflow chạy xong, trang sẽ ở địa chỉ:
`https://<your-user>.github.io/<repo-name>/`

> **Lưu ý:** các đường dẫn trong `index.html` đều là **tương đối** (`assets/css/...`), nên trang chạy được cả khi nằm trong sub-path của GitHub Pages.

### 2. Netlify / Vercel / Cloudflare Pages

Không cần cấu hình gì — chỉ cần:

| Nền tảng | Build command | Publish directory |
|---|---|---|
| Netlify | *(để trống)* | `.` |
| Vercel | *(để trống)* | `.` |
| Cloudflare Pages | *(để trống)* | `.` |

### 3. Nginx / Apache (self-host)

```nginx
server {
    listen 80;
    server_name quiz.example.com;
    root /var/www/quiz;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache asset có version hash
    location ~* \.(css|js)$ {
        expires 7d;
        add_header Cache-Control "public";
    }
}
```

### 4. Docker

```dockerfile
FROM nginx:alpine
COPY . /usr/share/nginx/html
EXPOSE 80
```

```bash
docker build -t quiz-devops .
docker run -d -p 8080:80 quiz-devops
```

---

## 🗂️ Ngân hàng câu hỏi

**120 câu** phân bố theo 9 chủ đề:

| # | Chủ đề | Số câu | Level | Nội dung chính |
|---|---|---|---|---|
| 1 | **Jenkins** | 13 | basic→expert | controller/agent, Jenkinsfile, `stash`/`unstash`, credentials, Shared Library, shell injection, JCasC, webhook vs polling |
| 2 | **Docker** | 13 | basic→expert | image vs container, multi-stage build, `COPY` vs `ADD`, layer cache, volume/bind/tmpfs, `system prune`, PID 1 / signal, host network, healthcheck |
| 3 | **SonarQube** | 13 | basic→expert | quality gate, new code / reference branch, coverage (JaCoCo), technical debt, mapping explosion, Server vs Cloud vs Community |
| 4 | **Apache mod_rewrite** | 13 | basic→expert | `RewriteRule`/`RewriteCond`, cờ `[L][R][NC][QSA]`, rewrite loop, `.htaccess` vs vhost, HTTPS redirect, `ProxyPassReverse`, SPA fallback |
| 5 | **Apache HTTPD** | 13 | basic→expert | prefork/worker/event MPM, VirtualHost, `Require all denied`, `.htaccess` trade-off, `mod_proxy_balancer`, `mod_ssl` vs reverse proxy, tuning, `ServerTokens` |
| 6 | **Tomcat** | 13 | basic→expert | Connector & thread pool, AJP / *Ghostcat*, session persistence, WAR vs exploded, heap & GC tuning, memory leak & `ThreadLocal`, `RemoteIpValve`, Tomcat Manager |
| 7 | **Elasticsearch** | 13 | basic→expert | mapping, `text` vs `keyword`, shard/replica, allocation awareness, node down & failover, ILM, `refresh_interval`, `query` vs `filter`, `match` vs `term`, mapping explosion, ES vs RDBMS |
| 8 | **Load Balancer** | 13 | basic→expert | round-robin/least-conn/IP-hash, health check (liveness vs readiness), sticky session, `X-Forwarded-*`, `proxy_pass` vs `upstream`, timeout, PgBouncer, HAProxy/Nginx/Envoy, circuit breaker, rate limiting |
| 9 | **Cluster / HA** | 16 | basic→expert | HA vs FT, split-brain, consensus (Raft), active-passive vs active-active, sync vs async replication, heartbeat, quorum, blue-green/canary/rolling, failover (Patroni), distributed lock, service discovery, cache stampede, observability, Multi-AZ vs Multi-Region, chaos engineering, DR/PITR |

**Phân bố level:** 25 cơ bản · 56 nâng cao · 39 chuyên sâu.

Mỗi câu đều có **giải thích dài** (200–900 ký tự) kèm ví dụ cấu hình/lệnh thực tế và link tài liệu chính thức.

---

## ✏️ Thêm / sửa câu hỏi

Chỉ cần sửa `assets/js/data.js`:

```js
{
  id: 'docker-21',                    // unique, dạng <topic>-<số>
  topic: 'docker',                    // phải có trong QUESTION_BANK.topics
  level: 'advanced',                  // 'basic' | 'advanced' | 'expert'
  question: 'Câu hỏi của bạn?',
  options: [
    'Đáp án đúng',                    // ← ĐÁP ÁN ĐÚNG LUÔN ĐỨNG ĐẦU
    'Đáp án sai 1',
    'Đáp án sai 2',
    'Đáp án sai 3'
  ],
  answer: 0,                          // index của đáp án đúng trong mảng trên
  explain: 'Giải thích chi tiết, hỗ trợ **markdown**, ```code block```, | bảng |.',
  refs: ['https://docs.docker.com/...']
}
```

### Quy tắc quan trọng

> ⚠️ **Đáp án đúng phải đặt ở vị trí đầu tiên (`options[0]`) và `answer: 0`.**

Lý do: `quiz.js` sẽ **tự động xáo trộn** các lựa chọn và tính lại `answer` mỗi lượt thi, để đáp án không luôn nằm ở vị trí A. Cách này giúp file dữ liệu dễ đọc và dễ bảo trì (nhìn là biết đáp án đúng ở đâu), trong khi ứng viên vẫn nhận được vị trí ngẫu nhiên.

Sau khi sửa, kiểm tra nhanh bằng:

```bash
node -e "
global.window=global;
require('./assets/js/data.js');
const b=global.QUESTION_BANK;
console.log('Tổng:',b.questions.length);
const ids=new Set(); let bad=0;
b.questions.forEach(q=>{
  if(ids.has(q.id)){console.log('TRÙNG ID',q.id);bad++;}
  ids.add(q.id);
  if(q.options.length!==4){console.log('SAI SLỐ ĐÁP ÁN',q.id);bad++;}
  if(q.answer!==0){console.log('answer phải = 0',q.id);bad++;}
  if(!b.topics[q.topic]){console.log('SAI TOPIC',q.id);bad++;}
});
console.log(bad?'LỖI: '+bad:'OK');
"
```

### Thêm chủ đề mới

1. Thêm key vào `QUESTION_BANK.topics` trong `data.js`.
2. Thêm câu hỏi với `topic` tương ứng.
3. Thêm tên hiển thị trong `index.html` (mục *"Chủ đề trong ngân hàng câu hỏi"*).

---

## 🎨 Tuỳ biến giao diện

Toàn bộ màu sắc nằm ở **CSS variables** đầu file `assets/css/style.css`:

```css
:root {
  --bg:      #0d1117;   /* nền trang */
  --bg-card: #1a1f29;   /* nền thẻ */
  --accent:  #4f8cff;   /* màu nhấn chính */
  --ok:      #3fb950;   /* đúng */
  --bad:     #f85149;   /* sai */
}
```

Đổi màu → sửa ở `:root`. Đổi số câu mỗi lượt → sửa `Quiz.sample(QUESTION_BANK.questions, 20)` trong `app.js`. Đổi thời gian → sửa `state.remaining = 20 * 60` trong `app.js`.

---

## 🧪 Kiểm thử

Logic quiz là thuần JS nên test được bằng Node.js:

```bash
# Kiểm tra tính toàn vẹn ngân hàng câu hỏi
node -e "
global.window=global;
require('./assets/js/data.js');
const b=global.QUESTION_BANK;
console.log('Tổng câu:', b.questions.length);
console.log('Chủ đề:', Object.keys(b.topics).length);
"

# Kiểm tra phân bố ngẫu nhiên
node -e "
global.window=global;
require('./assets/js/data.js');
require('./assets/js/quiz.js');
const d=[0,0,0,0];
for(let i=0;i<10000;i++) Quiz.sample(QUESTION_BANK.questions,20).forEach(q=>d[q.answer]++);
console.log('Phân bố A/B/C/D:', d);
"
```

---

## 📄 License

MIT — xem file [LICENSE](LICENSE).

Câu hỏi được biên soạn từ kinh nghiệm thực tế và tài liệu chính thức của từng công cụ. Bạn hoàn toàn có quyền chỉnh sửa, bổ sung câu hỏi hoặc dùng cho mục đích đào tạo nội bộ.
