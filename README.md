# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## AI 서버 연결

설문 평가, AI 인터뷰, 품종 분석은 기본적으로 [AI 서버](https://ai.dgsw-ix.com/docs)의 `/api` 경로를 사용합니다. 로컬에서 다른 AI 서버를 테스트할 때만 `.env.local`에 `VITE_API_AI_URL`을 지정하고 Vite를 다시 시작하세요. 배포 빌드는 별도 설정 없이 기본 주소를 사용합니다.
