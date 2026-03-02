# Y-COMPASS — PBL 학습 지원 플랫폼

> 나침반처럼 학습의 방향을 안내하는 대학 PBL(문제 기반 학습) 지원 시스템

## 🌐 접속 URL

| 환경 | URL |
|------|-----|
| 샌드박스 | `http://localhost:3000` |
| 공개 | PM2로 실행 후 GetServiceUrl 참조 |

---

## 🔑 로그인 계정 (Seed 데이터)

| 역할 | 학번(ID) | 비밀번호 |
|------|----------|----------|
| 관리자 | `admin` | `admin1234!` |
| 학생 1~10 | `20240001` ~ `20240010` | `student1234!` |

> ⚠️ 회원가입·비밀번호 변경·찾기 기능 **없음** — 관리자가 직접 등록/재설정

---

## ✅ 구현된 기능

### 인증
- 학번(studentId) + 비밀번호 로그인 (NextAuth Credentials)
- bcrypt 해시 저장, JWT httpOnly 쿠키 세션
- `isActive=false` 계정 로그인 거부
- 미들웨어 기반 라우트 보호 (`/app/*`, `/admin/*`)

### 학생 기능 (`/app`)
- **대시보드**: 세션별 PBL·KWL·질문 현황 한눈에
- **PBL 차트** (`/app/pbl`): 가설·사실·학습과제·실천계획 작성/수정/삭제 (세션당 1개)
- **KWL 성찰일지** (`/app/kwl`): Know·Want to Know·Learned 작성/수정/삭제 (세션당 1개)
- **질문 게시판** (`/app/questions`): 공개/비공개 질문 작성, 답변 열람

### 관리자 기능 (`/admin`)
- **사용자 관리** (`/admin/users`): 학생 추가, 비밀번호 재설정, 활성화 토글, 삭제, CSV 내보내기
- **세션 관리** (`/admin/sessions`): 세션 생성·수정·삭제 (학생 생성 불가)
- **학습 분석** (`/admin/analytics`): KPI 카드, 7일 추이 차트, 학생별 매트릭스, CSV 다운로드

---

## 📁 폴더 구조

```
webapp/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts   # NextAuth 핸들러
│   │   ├── sessions/                     # 세션 CRUD API
│   │   ├── pbl/                          # PBL 차트 API
│   │   ├── kwl/                          # KWL API
│   │   ├── questions/                    # 질문/답변 API
│   │   └── admin/                        # 관리자 전용 API
│   ├── app/                              # 학생 페이지
│   │   ├── dashboard/page.tsx
│   │   ├── pbl/page.tsx
│   │   ├── kwl/page.tsx
│   │   └── questions/page.tsx
│   ├── admin/                            # 관리자 페이지
│   │   ├── analytics/page.tsx
│   │   ├── sessions/page.tsx
│   │   └── users/page.tsx
│   ├── login/page.tsx
│   └── page.tsx                          # Landing
├── components/
│   ├── layout/
│   │   ├── sidebar.tsx                   # 공통 사이드바
│   │   └── topbar.tsx                    # 세션 선택 포함 탑바
│   ├── providers/
│   │   └── session-context.tsx           # 전역 세션 상태
│   └── ui/                               # 공통 UI 컴포넌트
├── lib/
│   ├── auth-options.ts                   # NextAuth 설정
│   ├── prisma.ts                         # Prisma 클라이언트
│   └── utils.ts                          # 유틸 함수
├── prisma/
│   ├── schema.prisma                     # DB 스키마
│   └── seed.ts                           # 시드 데이터
├── middleware.ts                          # 라우트 보호 미들웨어
└── types/next-auth.d.ts                  # 타입 확장
```

---

## 🗄️ DB 모델

| 모델 | 설명 |
|------|------|
| `User` | studentId(UNIQUE), name, passwordHash, role, isActive, lastLoginAt |
| `Session` | title, description, createdBy(admin) |
| `PblChart` | sessionId+userId UNIQUE, 4개 필드 |
| `ReflectionKWL` | sessionId+userId UNIQUE, know/wantToKnow/learned |
| `Question` | title, body, visibility(public/private) |
| `Answer` | questionId UNIQUE(질문당 1개), 관리자만 작성 |

---

## 🚀 실행 방법

### 1) 의존성 설치

```bash
cd webapp
npm install
```

### 2) 환경 변수 설정

```bash
cp .env.example .env
# .env 파일에서 NEXTAUTH_SECRET 및 NEXTAUTH_URL 수정
```

### 3) DB 초기화 + Seed

```bash
npm run db:push          # 스키마 생성
npm run db:seed          # 샘플 데이터 삽입
```

### 4) 빌드 & 실행

```bash
npm run build
pm2 start ecosystem.config.cjs   # PM2로 실행
# 또는
npm run start                     # 직접 실행
```

---

## ⚙️ 환경 변수 (.env)

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="최소32자이상의시크릿키"
NEXTAUTH_URL="http://localhost:3000"
```

---

## 🛡️ 보안 정책

- 비밀번호: bcrypt(saltRounds=12) 해시 저장
- 세션 생성: **관리자 전용** (학생 불가)
- 비공개 질문: 작성자 본인 + 관리자만 열람
- API 권한 검증: 모든 route handler에서 서버 측 세션 확인
- 미들웨어: `/app/*` 로그인 필수, `/admin/*` admin 역할 필수

---

## 📦 기술 스택

| 구분 | 기술 |
|------|------|
| 프레임워크 | Next.js 14 (App Router) |
| 언어 | TypeScript |
| ORM | Prisma 5 + SQLite |
| 인증 | NextAuth v4 (Credentials) |
| 스타일 | Tailwind CSS 3 + 커스텀 테마 토큰 |
| UI 컴포넌트 | 커스텀 (shadcn/ui 패턴) + Lucide Icons |
| 차트 | Recharts |
| 프로세스 | PM2 |
