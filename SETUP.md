# TodoSync 설치 및 실행 가이드

---

## 목차

1. [사전 준비](#1-사전-준비)
2. [Supabase 설정](#2-supabase-설정)
3. [Windows 위젯 실행](#3-windows-위젯-실행)
4. [문제 해결](#4-문제-해결)

---

## 1. 사전 준비

### Windows (데스크톱 위젯)

| 항목 | 버전 |
|------|------|
| Node.js | 18 이상 |
| Git | 최신 |

설치 확인:
```bash
node -v   # v18.x.x 이상이면 OK
npm -v    # 9.x.x 이상이면 OK
```

---

## 2. Supabase 설정

Supabase는 무료로 사용할 수 있는 클라우드 DB입니다.

### 2-1. 프로젝트 생성

1. https://supabase.com 접속 → `Start your project` 클릭
2. GitHub 계정으로 로그인 (또는 이메일 가입)
3. `New project` 클릭
4. 아래 항목 입력:
   - **Name**: `todo-sync` (자유롭게)
   - **Database Password**: 원하는 비밀번호
   - **Region**: `Northeast Asia (Seoul)` 선택
5. `Create new project` 클릭 → 약 1~2분 대기

### 2-2. 테이블 생성 (스키마 실행)

1. 좌측 메뉴에서 `SQL Editor` 클릭
2. `New query` 클릭
3. `supabase/schema.sql` 파일의 내용을 전체 복사하여 붙여넣기
4. `Run` 버튼(▶) 클릭
5. 하단에 `Success. No rows returned` 메시지가 나오면 완료

### 2-3. 이메일 인증 설정

OTP 코드 방식 로그인을 사용합니다. 별도 설정 없이 Supabase 기본값으로 동작합니다.

> **참고**: 기본적으로 이메일 발송 한도가 있습니다 (시간당 3건). 많은 사용자를 위한 서비스를 운영한다면 Supabase 대시보드 → Authentication → SMTP Settings에서 외부 이메일 서버를 연동하세요.

### 2-4. API 키 복사

1. 좌측 메뉴 하단 `Project Settings` (⚙ 아이콘) 클릭
2. `API` 메뉴 클릭
3. 아래 두 값을 복사:

   | 항목 | 설명 |
   |------|------|
   | **Project URL** | `https://xxxxxxxx.supabase.co` 형태 |
   | **anon public** | `eyJ...` 로 시작하는 긴 문자열 |

---

## 3. Windows 위젯 실행

### 3-1. 저장소 클론

```bash
git clone https://github.com/your-username/todo-sync.git
cd todo-sync
```

### 3-2. 환경변수 파일 설정

```bash
cd desktop
cp .env.example .env
```

`.env` 파일을 열고 Supabase 정보 입력:

```
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

### 3-3. 패키지 설치 및 실행

```bash
# desktop 폴더에서
npm install
npm run dev
```

위젯이 화면 우측 상단에 나타납니다.

### 3-4. 로그인

1. 이메일 주소 입력 후 `코드 보내기`
2. 이메일로 받은 **8자리 코드** 입력
3. 로그인 완료 — 다음 실행부터는 자동 로그인

### 3-5. 위젯 사용법

| 동작 | 기능 |
|------|------|
| 헤더 날짜 드래그 | 위젯 위치 이동 |
| 날짜 버튼 클릭 | 할 일 ↔ 메모 탭 전환 |
| 할 일 앞 아이콘 클릭 | 상태 변경 (○ → ✓ → ○) |
| `+ 새 할 일` 클릭 | 새 할 일 입력 |
| 할 일 위에 마우스 올리기 | 삭제 버튼(×) 표시 |
| `✕` 클릭 | 위젯 숨기기 (트레이에서 다시 열 수 있음) |
| `⚙` 클릭 | 색상, 투명도 등 설정 |
| 시스템 트레이 아이콘 클릭 | 위젯 보이기/숨기기 |

### 3-6. 설치 파일 빌드 (선택사항)

```bash
npm run dist
```

`desktop/dist` 폴더에 `.exe` 설치 파일이 생성됩니다.

---

## 4. 문제 해결

### 위젯이 투명하지 않고 검은 배경으로 나와요
- Windows 설정 → 개인 설정 → 색 → **투명 효과** 켜기

### `npm install` 중 오류가 나요
- Node.js 버전 확인: `node -v` (18 이상이어야 함)
- 관리자 권한으로 터미널 실행 후 재시도

### 위젯이 다른 창 뒤로 숨어요
- 전체화면 앱 사용 시 가려질 수 있습니다 (Windows 제한)

### 이메일 코드가 안 와요
- 스팸 폴더 확인
- 잠시 후 `다시 보내기` 클릭 (분당 발송 제한 있음)

### 코드를 입력했는데 로그인이 안 돼요
- 코드는 **8자리** 숫자입니다
- 코드 유효시간은 1시간입니다 — 만료 시 다시 보내기

---

## 요약 체크리스트

- [ ] Supabase 프로젝트 생성
- [ ] `schema.sql` 실행
- [ ] `desktop/.env` 파일에 URL과 키 입력
- [ ] `npm install` → `npm run dev`
- [ ] 이메일로 로그인
