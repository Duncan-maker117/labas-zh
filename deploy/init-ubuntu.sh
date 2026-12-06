#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. 配置 4G 虚拟内存 (防止 2G 内存服务器打包/运行卡死) ==="
if [ ! -f /swapfile ]; then
  fallocate -l 4G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=4096
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  if ! grep -q '^/swapfile ' /etc/fstab; then
    echo '/swapfile none swap sw 0 0' >> /etc/fstab
  fi
  echo "已启用 4G Swap 虚拟内存。"
else
  echo "已存在 /swapfile，跳过创建。"
fi

echo "=== 2. 安装 Docker 与 Docker Compose 插件 ==="
if ! command -v docker >/dev/null 2>&1; then
  apt-get update
  apt-get install -y ca-certificates curl gnupg
  curl -fsSL https://get.docker.com | sh
  systemctl enable --now docker
else
  echo "Docker 已安装：$(docker --version)"
fi

if ! docker compose version >/dev/null 2>&1; then
  apt-get update
  apt-get install -y docker-compose-plugin
fi

echo "=== 3. 配置 Docker 国内镜像加速（可按需调整） ==="
mkdir -p /etc/docker
if [ ! -f /etc/docker/daemon.json ]; then
  cat > /etc/docker/daemon.json <<'EOF'
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "20m",
    "max-file": "3"
  }
}
EOF
  systemctl reload docker || systemctl restart docker
fi

echo "=== 初始化完成 ==="
free -h
docker --version
docker compose version
