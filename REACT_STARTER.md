# React 프로젝트 생성기

## 새 프로젝트 생성

어느 위치의 터미널에서든 실행할 수 있습니다. 프로젝트 이름만 입력하면 바탕화면에 생성됩니다.

```bash
node /Users/dgsw18/Web/create-react.mjs my-app
cd ~/Desktop/my-app
npm run dev
```

첫 명령이 파일 생성과 패키지 설치를 함께 처리합니다.
`my-app`을 원하는 이름으로 바꾸세요. 이름에는 영문 소문자·숫자·하이픈·밑줄을 사용합니다.
기본 생성 위치는 `~/Desktop/프로젝트이름`입니다.
다른 위치에 만들려면 `./my-app`, `../my-app` 또는 절대 경로를 지정하세요.
이미 존재하는 경로는 덮어쓰지 않습니다.

바탕화면 경로를 직접 지정해도 됩니다.

```bash
node /Users/dgsw18/Web/create-react.mjs ~/Desktop/my-app
cd ~/Desktop/my-app
npm run dev
```

## 생성되는 소스

GitHub와 연결해 둔 기존 폴더 안에 바로 만들려면 해당 폴더의 터미널에서 실행하세요.

```bash
node /Users/dgsw18/Web/create-react.mjs --here
npm run dev
```

`.git`과 원격 저장소 연결은 유지합니다. 템플릿과 이름이 겹치는 파일·폴더가 있으면 복사 전에 중단합니다.
다른 프로젝트 이름이나 `cd my-app`은 필요 없습니다. 화면에 표시된 현재 폴더에 생성됩니다.

```text
src/
  App.jsx
  App.css
  index.css
  main.jsx
```

- Tailwind 자동 설치와 설정 없음
- 기본 로고, 카운터, 샘플 문구 없음
- `pages`, `components`, `hooks`, `api`, `assets`, `public` 폴더 자동 생성 없음
- `App.jsx`에서 바로 화면 작성, `App.css`에서 일반 CSS 작성
- React + Vite, ESLint 구성

실행에 필요한 `package.json`, `index.html`, Vite 설정 등은 최상위에 생성됩니다.
처음 실행하면 흰색 빈 화면이 정상입니다.

## 파일만 생성

패키지 설치는 나중에 하려면 다음 명령을 사용하세요.

```bash
node /Users/dgsw18/Web/create-react.mjs my-app --no-install
```

그다음 생성한 폴더에서 `npm ci`를 실행하면 됩니다.

## 템플릿 수정 및 이동

`react-starter/`를 수정하면 이후 생성하는 프로젝트에 반영됩니다.
기존에 만든 프로젝트는 변경되지 않습니다.
라이브러리를 공통으로 추가할 때는 템플릿 안에서 `npm install 패키지명`을 실행해 잠금 파일도 갱신하세요.
생성 시 `node_modules`, `dist`, `.git`, 실제 `.env` 파일은 복사하지 않습니다.
생성기를 옮길 때는 `create-react.mjs`와 `react-starter/`를 함께 옮기세요.

## GitHub 템플릿

`react-starter/`의 내용을 별도 저장소 최상위에 올리고 Settings → General → Template repository를 켜면 됩니다.
Use this template으로 만든 저장소를 내려받은 후 `npm ci`와 `npm run dev`로 실행하세요.
GitHub 업로드는 별도로 진행해야 합니다.
