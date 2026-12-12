#!/bin/bash
set -e

PROJETO_DIR="/home/wellington/Documentos/calculadora-3d"
cd "$PROJETO_DIR"

case "$1" in
  pull)
    git pull origin master
    ;;
  build)
    npm install
    ./node_modules/.bin/ng build --configuration production --base-href /3d/ --deploy-url /3d/
    ;;
  *)
    echo "Uso: $0 {pull|build}"
    exit 1
    ;;
esac