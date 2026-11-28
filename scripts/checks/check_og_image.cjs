#!/usr/bin/env node
/**
 * 공유 미리보기 그림(public/og.png)과 index.html의 Open Graph 태그가 맞는지 검사한다.
 * 그림을 바꾸고 주소 끝의 해시를 안 바꾸면 공유 사이트가 옛 그림을 계속 보이므로 어긋남을 막는다.
 * 사용: node scripts/checks/check_og_image.cjs
 */
const crypto = require('node:crypto');
const fs = require('node:fs');

const IMAGE_PATH = 'public/og.png';
const HTML_PATH = 'index.html';
const MAX_BYTES = 1024 * 1024;
const HASH_LENGTH = 8;
const IMAGE_TAG = /<meta property="og:image" content="https:\/\/[^"?]+\/og\.png\?v=([0-9a-f]+)"/;
const REQUIRED_TAGS = ['og:title', 'og:description', 'og:url', 'og:image:width', 'og:image:height', 'twitter:card'];

/**
 * 어긋난 곳을 글로 모은다.
 */
function findProblems() {
  const image = fs.readFileSync(IMAGE_PATH);
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  const problems = [];
  if (image.length > MAX_BYTES) {
    problems.push(`${IMAGE_PATH}가 1MB를 넘는다`);
  }
  const hash = crypto.createHash('sha256').update(image).digest('hex').slice(0, HASH_LENGTH);
  const found = IMAGE_TAG.exec(html);
  if (found === null) {
    problems.push(`${HTML_PATH}에 og:image 주소(?v=해시)가 없다`);
  } else if (found[1] !== hash) {
    problems.push(`og:image 해시 ${found[1]}가 그림의 해시 ${hash}와 다르다`);
  }
  for (const tag of REQUIRED_TAGS) {
    if (!html.includes(`"${tag}"`)) {
      problems.push(`${HTML_PATH}에 ${tag} 태그가 없다`);
    }
  }
  return problems;
}

const problems = findProblems();
if (problems.length > 0) {
  console.error(`Open Graph 검사 실패 ${problems.length}건\n${problems.join('\n')}`);
  process.exit(1);
}
console.log('Open Graph 검사: 통과');
