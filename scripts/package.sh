#!/bin/sh
# Copyright (c) 2021-2026 Astoria Systems GmbH.
# Authors: CrunkFX, MGS, Line
# Licensed under the MIT License.

# Creates the release archives in dist/. Requires zip.
set -e
cd "$(dirname "$0")/.."

rm -rf dist/mercy-ui dist/mercy-ui.zip dist/mercy-ui-skill.zip
mkdir dist/mercy-ui
cp dist/mercy.css dist/mercy.js dist/mercy-charts.js dist/tokens.json \
  docs/components.md README.md CHANGELOG.md LICENSE dist/mercy-ui/
(cd dist && zip -qrX mercy-ui.zip mercy-ui)
(cd skill && zip -qrX ../dist/mercy-ui-skill.zip mercy-ui)
rm -r dist/mercy-ui
