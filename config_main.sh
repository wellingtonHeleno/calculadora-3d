#!/bin/bash
set -e

PROJETO_DIR="/home/wellington/Documentos/calculadora-3d"
cd "$PROJETO_DIR"

case "$1" in
  pull)
    echo "Atualizando repositório calculadora-3d..."
    git pull origin main
    ;;
  build)
    echo "Instalando dependências e gerando build de produção..."
    npm install
    npx ng build --configuration production --base-href /3d/
    ;;
  *)
    echo "Uso: $0 {pull|build}"
    exit 1
    ;;
esac