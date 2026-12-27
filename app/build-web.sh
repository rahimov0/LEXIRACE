#!/usr/bin/env bash
# Web uygulamasını (../index.html + ../data + ../fonts) www/ klasörüne kopyalar. Capacitor uygulamaya bu klasörü gömer.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf www && mkdir -p www/data
cp ../index.html www/index.html
VER=$(grep -m1 -o 'MARKETING_VERSION = [0-9.]*' ios/App/App.xcodeproj/project.pbxproj | grep -o '[0-9.]*$')
sed -i.bak "s/__APPV__/${VER}/" www/index.html && rm -f www/index.html.bak
cp ../data/vocabulary_en-tr.json www/data/
mkdir -p www/fonts && cp ../fonts/*.woff2 www/fonts/
mkdir -p www/data/w && cp ../data/w/*.json www/data/w/
mkdir -p www/data/de && cp ../data/de/*.json www/data/de/
cp ../ambient.js ../words.js ../art.js ../alev.js ../de.js ../gramer.js ../extra.js www/
mkdir -p www/vendor/firebase && cp ../vendor/firebase/*.js www/vendor/firebase/
echo "www hazır: $(du -sh www | cut -f1)"
