#!/bin/bash

# Script di deploy per Prompt Generator Wizard
# Uso: ./deploy.sh [target]
# Targets: local, ftp, docker

set -e

TARGET=${1:-local}
BUILD_DIR="dist"
DEPLOY_DIR="deploy"

echo "🚀 Iniziando deploy per target: $TARGET"

# Pulizia e build
echo "🧹 Pulizia build precedente..."
rm -rf $BUILD_DIR
rm -rf $DEPLOY_DIR

echo "🏗️ Creazione build di produzione..."
npm run build

# Crea directory di deploy
mkdir -p $DEPLOY_DIR

case $TARGET in
  "local")
    echo "📁 Deploy locale..."
    cp -r $BUILD_DIR/* $DEPLOY_DIR/
    cp dist/.htaccess $DEPLOY_DIR/ 2>/dev/null || echo "⚠️ .htaccess non trovato"
    echo "✅ Deploy locale completato in: $DEPLOY_DIR/"
    ;;
    
  "ftp")
    echo "📤 Preparazione per upload FTP..."
    cp -r $BUILD_DIR/* $DEPLOY_DIR/
    cp dist/.htaccess $DEPLOY_DIR/ 2>/dev/null || echo "⚠️ .htaccess non trovato"
    
    # Crea archivio per upload
    cd $DEPLOY_DIR
    zip -r ../prompt-generator-wizard.zip .
    cd ..
    
    echo "✅ Archivio creato: prompt-generator-wizard.zip"
    echo "📋 Istruzioni:"
    echo "   1. Carica prompt-generator-wizard.zip sul tuo server"
    echo "   2. Estrai nella directory web root"
    echo "   3. Assicurati che mod_rewrite sia abilitato"
    ;;
    
  "docker")
    echo "🐳 Build immagine Docker..."
    docker build -f Dockerfile.apache -t prompt-generator-wizard:latest .
    
    echo "✅ Immagine Docker creata: prompt-generator-wizard:latest"
    echo "📋 Per avviare il container:"
    echo "   docker run -p 8080:80 prompt-generator-wizard:latest"
    ;;
    
  *)
    echo "❌ Target non riconosciuto: $TARGET"
    echo "📋 Target disponibili: local, ftp, docker"
    exit 1
    ;;
esac

echo "🎉 Deploy completato con successo!"