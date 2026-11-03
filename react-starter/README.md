# React 시작 프로젝트

React + Vite 기반 JavaScript 프로젝트입니다. Tailwind와 샘플 코드 없이 빈 화면으로 시작합니다.

## 실행

```bash
npm ci
npm run dev
```

생성 스크립트가 설치까지 완료했다면 `npm run dev`만 실행하세요.
Node.js 지원 범위는 `package.json`의 `engines`를 확인하세요. Node.js 24에서 검증했습니다.

## 소스 파일

`src`에는 아래 네 파일만 있습니다.

```text
src/
  App.jsx
  App.css
  index.css
  main.jsx
```

- `App.jsx`: 화면 작성
- `App.css`: 앱 스타일 작성
- `index.css`: 전역 스타일
- `main.jsx`: React를 HTML에 연결하는 진입점

처음에는 흰색 빈 화면이 정상입니다. `App.jsx`의 `<main />`부터 수정하세요.
화면 폴더, 이미지 폴더, 라우터, API 라이브러리는 필요할 때 직접 추가하면 됩니다.
프로젝트 최상위에는 실행에 필요한 `package.json`, `index.html`, Vite 설정과 ESLint 설정 등이 있습니다.
브라우저 탭 제목은 `index.html`의 `<title>`에서 바꿀 수 있습니다.

## 확인

```bash
npm run lint
npm run build
```

`package-lock.json`을 함께 보관하면 `npm ci`로 같은 버전 구성을 설치할 수 있습니다.
