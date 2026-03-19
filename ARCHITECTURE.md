# TodoSync - 아키텍처 문서

Windows 데스크톱과 모바일에서 할 일을 동기화하는 위젯 앱입니다.

---

## 전체 구조

```
todo/
├── ARCHITECTURE.md        ← 이 파일
├── SETUP.md               ← 설치 가이드
├── README.md              ← 프로젝트 소개
├── supabase/schema.sql    ← 공유 DB 스키마
├── desktop/               ← Windows Electron 위젯 (완성)
└── mobile/                ← 모바일 (확장 예정)
```

---

## 동기화 방식 (Supabase)

```
Windows  ──[Realtime WebSocket]──┐
                                  ├── Supabase DB (todos 테이블)
모바일   ──[Realtime WebSocket]──┘
```

- **Supabase** (free tier): 별도 서버 불필요, REST API + Realtime 내장
- **이메일 OTP 인증**: 계정마다 독립된 할 일 목록
- 한 기기에서 변경하면 다른 기기에 실시간 반영
- RLS(Row Level Security)로 본인 데이터만 접근 가능

---

## 인증 방식 (Magic Link / OTP)

비밀번호 없이 이메일 인증 코드(8자리)로 로그인합니다.

```
1. 이메일 입력
2. Supabase가 8자리 코드를 이메일로 전송
3. 코드 입력 → 로그인 완료
4. 이후 세션 자동 유지
```

- `supabase.auth.signInWithOtp({ email })` — 코드 전송
- `supabase.auth.verifyOtp({ email, token, type: 'email' })` — 코드 확인
- 여러 사용자가 각자의 계정으로 독립적으로 사용 가능

---

## Windows (Electron 위젯)

```
투명 위젯 창 (always on top)
┌──────────────┐
│ 3/19 (수)  ⚙✕│  ← 날짜 클릭 = 메모/할일 탭 전환
├──────────────┤
│ ○ 청소하기   │  ← 클릭하면 상태 토글
│ ✓ 운동하기   │     todo → done → todo
├──────────────┤
│ + 새 할 일   │
└──────────────┘
```

- `transparent: true`, `frame: false`, `alwaysOnTop: true`
- 시스템 트레이 아이콘으로 종료/숨기기
- 위치·크기는 재시작 후에도 유지 (`electron-store`)
- 탭: 할 일 / 메모 (날짜 버튼 클릭으로 전환)
- 설정: 배경색, 투명도, 글자색, 체크색

### 기술 스택

| 항목 | 선택 |
|------|------|
| 번들러 | electron-vite |
| UI | React 18 |
| DB 클라이언트 | @supabase/supabase-js |
| 설정 저장 | electron-store |

---

## 모바일 (로드맵)

현재 `mobile/` 폴더는 기초 구조만 있으며, 아래 두 방향으로 확장 예정입니다.

### 옵션 A: React Native (Android 네이티브)
- 홈 화면 위젯: `react-native-android-widget`
- 오프라인 캐시, 푸시 알림 가능

### 옵션 B: 웹 앱 (PWA)
- 브라우저에서 바로 접근 (iOS/Android 모두 지원)
- 홈 화면 추가 가능 (PWA 설치)
- 구현 난이도 낮음

> 커뮤니티 기여 환영! 두 방향 모두 PR을 받습니다.

---

## 할 일 상태

| 상태 | 아이콘 | 의미 | 다음 상태 |
|------|--------|------|-----------|
| `todo` | ○ | 할 일 (기본) | `done` |
| `done` | ✓ | 완료 | `todo` |

- 완료된 항목은 각 날짜 그룹 내 하단에 정렬
- 날짜별로 그룹화되어 표시 (오늘 → 어제 → 날짜순)
- 할 일은 날짜가 지나도 사라지지 않고 누적

---

## Supabase DB 스키마

```sql
todos 테이블
├── id          uuid (PK)
├── user_id     uuid (FK → auth.users)  -- 로그인한 사용자
├── title       text                     -- 할 일 내용
├── status      text                     -- 'todo' | 'done'
├── due_date    date                     -- 날짜 (기본: 오늘)
├── created_at  timestamptz
└── updated_at  timestamptz              -- 자동 갱신 트리거

RLS: auth.uid() = user_id (본인 데이터만 접근)
```

---

## 구현 파일 목록

### supabase/
- `schema.sql` — 테이블 생성, RLS 정책, Realtime 활성화

### desktop/
- `package.json` — 의존성
- `electron.vite.config.js` — 빌드 설정
- `.env.example` — 환경변수 템플릿
- `src/main/index.js` — Electron 메인 프로세스 (투명 창, 트레이)
- `src/preload/index.js` — IPC 브릿지
- `src/renderer/src/App.jsx` — 메인 위젯 컴포넌트 (로그인 + 위젯)
- `src/renderer/src/App.css` — 스타일
