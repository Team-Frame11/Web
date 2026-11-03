#!/usr/bin/env node
import { spawn } from 'node:child_process'
import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const template = fileURLToPath(new URL('./react-starter/', import.meta.url))

async function main() {
  const { values, positionals } = parseArgs({
    options: {
      here: { type: 'boolean', default: false },
      'no-install': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
    allowPositionals: true,
  })

  if (values.help) {
    console.log('사용법: node create-react.mjs <프로젝트 이름 또는 경로> [--no-install]')
    console.log('현재 폴더: node create-react.mjs --here [--no-install]')
    console.log('예시: node create-react.mjs my-app')
    console.log('프로젝트 이름만 입력하면 바탕화면에 생성하고 npm ci를 실행합니다.')
    console.log('다른 위치는 ./my-app, ../my-app 또는 절대 경로로 지정하세요.')
    return
  }

  if ((values.here && positionals.length !== 0) || (!values.here && positionals.length !== 1)) {
    throw new Error('프로젝트 이름을 하나 입력해 주세요. 예: node create-react.mjs my-app')
  }

  const input = values.here ? '.' : positionals[0]
  const isProjectName = /^[a-z0-9][a-z0-9_-]*$/.test(input)
  const destination = !values.here && isProjectName
    ? join(homedir(), 'Desktop', input)
    : resolve(input)
  const name = basename(destination)
  if (!/^[a-z0-9][a-z0-9_-]*$/.test(name)) {
    throw new Error('프로젝트 폴더 이름은 영문 소문자·숫자로 시작하고 소문자·숫자·하이픈·밑줄만 사용해 주세요.')
  }

  // 템플릿을 복사한 폴더 안에 다시 복사하면 재귀 복사가 되므로 막습니다.
  const fromTemplate = relative(template, destination)
  if (fromTemplate === '' || (!fromTemplate.startsWith('..') && !fromTemplate.startsWith('/'))) {
    throw new Error('템플릿 폴더 밖에 프로젝트를 생성해 주세요.')
  }

  const packageJson = JSON.parse(await readFile(join(template, 'package.json'), 'utf8'))
  const lock = JSON.parse(await readFile(join(template, 'package-lock.json'), 'utf8'))

  const ignored = new Set(['node_modules', 'dist', '.git', '.DS_Store'])
  const shouldCopy = (filename) => !ignored.has(filename) && !(filename.startsWith('.env') && filename !== '.env.example')
  const entries = (await readdir(template)).filter(shouldCopy)

  if (values.here) {
    const existing = new Set(await readdir(destination))
    const conflicts = entries.filter((entry) => existing.has(entry))
    if (conflicts.length > 0) {
      throw new Error(`현재 폴더에 같은 이름의 파일 또는 폴더가 있습니다: ${conflicts.join(', ')}\n파일을 덮어쓰지 않았습니다.`)
    }
  } else {
    await mkdir(dirname(destination), { recursive: true })
    try {
    // 기존 폴더가 비어 있어도 덮어쓰지 않습니다.
      await mkdir(destination)
    } catch (error) {
      if (error.code === 'EEXIST') {
        throw new Error(`이미 존재하는 경로입니다: ${destination}\n현재 폴더에 생성하려면 그 폴더에서 --here를 사용하세요.`)
      }
      throw error
    }
  }

  for (const entry of entries) {
    await cp(join(template, entry), join(destination, entry), {
      recursive: true,
      force: false,
      errorOnExist: true,
      filter(source) {
        const filename = basename(source)
        return shouldCopy(filename)
      },
    })
  }

  packageJson.name = name
  lock.name = name
  lock.packages[''].name = name
  await writeFile(join(destination, 'package.json'), `${JSON.stringify(packageJson, null, 2)}\n`)
  await writeFile(join(destination, 'package-lock.json'), `${JSON.stringify(lock, null, 2)}\n`)
  const html = await readFile(join(destination, 'index.html'), 'utf8')
  await writeFile(join(destination, 'index.html'), html.replace('<title>새 프로젝트</title>', `<title>${name}</title>`))

  console.log(`\n프로젝트 생성: ${destination}`)
  if (!values['no-install']) {
    console.log('의존성을 설치합니다.\n')
    const code = await new Promise((resolveCode, reject) => {
      const child = spawn('npm', ['ci', '--no-audit', '--no-fund'], {
        cwd: destination,
        stdio: 'inherit',
        shell: process.platform === 'win32',
      })
      child.on('error', reject)
      child.on('exit', (exitCode) => resolveCode(exitCode ?? 1))
    })
    if (code !== 0) {
      throw new Error(`파일 생성은 완료했지만 설치에 실패했습니다.\n${destination} 폴더에서 npm ci를 다시 실행해 주세요.`)
    }
  }

  // 공백이 있는 경로도 복사해 실행할 수 있도록 따옴표로 감쌉니다.
  const quoted = `'${destination.replaceAll("'", "'\\''")}'`
  console.log(`\n완료! 다음 명령으로 시작하세요:\n\n  cd ${quoted}`)
  if (values['no-install']) console.log('  npm ci')
  console.log('  npm run dev\n')
}

main().catch((error) => {
  console.error(`\n오류: ${error.message}`)
  process.exitCode = 1
})
