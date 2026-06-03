#!/bin/bash
# 자체 서명 인증서 생성 — 테스트용
# 실제 배포 시 부대 정보보안과 발급 인증서(server.crt, server.key)로 교체
cd "$(dirname "$0")/certs"

openssl req -x509 -nodes -days 3650 -newkey rsa:2048 \
  -keyout server.key \
  -out server.crt \
  -subj "/C=KR/ST=Seoul/O=MOSAIC-Guard/CN=localhost"

echo "[인증서] certs/server.crt, certs/server.key 생성 완료"
echo "[주의] 실제 국방망 반입 시 부대 CA 발급 인증서로 교체하세요."
