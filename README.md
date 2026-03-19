# TodoSync

Windows 데스크톱에 붙어 있는 투명 할 일 위젯입니다. Supabase를 통해 실시간으로 동기화되며, 여러 기기에서 같은 계정으로 사용할 수 있습니다.

## 주요 기능

- **투명 위젯**: 항상 최상위에 표시되는 반투명 할 일 창
- **이메일 로그인**: 비밀번호 없이 이메일 코드(8자리)로 로그인
- **멀티 유저**: 각 계정마다 독립된 할 일 목록
- **실시간 동기화**: Supabase Realtime으로 변경 사항 즉시 반영
- **날짜별 그룹**: 할 일이 날짜별로 누적 (일별 리셋 없음)
- **메모 탭**: 날짜 버튼 클릭으로 메모 탭 전환
- **UI 커스터마이징**: 배경색, 투명도, 글자색, 체크색 설정

## 스크린샷

```
┌─────────────────┐
│ 3/19 (수)    ⚙ ✕│
├─────────────────┤
│ + 새 할 일      │
│                 │
│ 오늘            │
│ ○ 청소하기      │
│ ○ 운동하기      │
│ ✓ 독서하기      │
│                 │
│ 어제            │
│ ✓ 회의 준비     │
└─────────────────┘
```

## 빠른 시작

### 방법 1 — 설치 파일 (.exe)

1. [Releases](../../releases) 페이지에서 최신 `.exe` 파일 다운로드
2. 설치 후 실행
3. 이메일로 로그인

> Supabase 설정이 내장되어 있어 별도 설정 없이 바로 사용할 수 있습니다.

### 방법 2 — 소스 직접 실행 (개발자용)

1. Supabase 프로젝트 생성 후 `supabase/schema.sql` 실행
2. `desktop/.env` 에 Supabase URL과 키 입력
3. `cd desktop && npm install && npm run dev`
4. 이메일로 로그인

자세한 내용은 [SETUP.md](./SETUP.md)를 참고하세요.

## 기술 스택

| 영역 | 기술 |
|------|------|
| 데스크톱 | Electron + electron-vite + React 18 |
| 인증 | Supabase Auth (OTP) |
| DB | Supabase (PostgreSQL + Realtime + RLS) |
| 설정 저장 | electron-store + localStorage |

## 프로젝트 구조

```
todo/
├── supabase/
│   └── schema.sql          # DB 스키마 (RLS 포함)
└── desktop/                # Windows Electron 위젯
    ├── src/main/           # Electron 메인 프로세스
    ├── src/preload/        # IPC 브릿지
    └── src/renderer/       # React UI
```

## 로드맵

- [x] Windows Electron 위젯
- [x] Supabase 이메일 OTP 인증
- [x] 멀티 유저 지원 (RLS)
- [x] 실시간 동기화
- [ ] Android 앱 (개발 예정)
- [ ] 웹 앱 / PWA (개발 예정)

## 기여

PR과 이슈 환영합니다.

## 라이선스

MIT
