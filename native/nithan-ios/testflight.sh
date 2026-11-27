#!/usr/bin/env bash
# Build Nithan and upload it to App Store Connect / TestFlight.
# Run on a Mac with Xcode, signed in to your Apple Developer account
# (Xcode > Settings > Accounts).
#
#   TEAM_ID=ABCDE12345 ./testflight.sh
#
# TEAM_ID is the 10-character Team ID shown at developer.apple.com/account
# under Membership details.
set -euo pipefail
cd "$(dirname "$0")"

if [ -z "${TEAM_ID:-}" ]; then
  echo "Set TEAM_ID to your Apple Developer Team ID, e.g. TEAM_ID=ABCDE12345 ./testflight.sh" >&2
  exit 1
fi

echo "==> Installing dependencies and copying the web app in"
npm install --no-audit --no-fund
npm run sync

ARCHIVE="build/Nithan.xcarchive"
rm -rf build
mkdir -p build

echo "==> Archiving"
xcodebuild \
  -project ios/App/App.xcodeproj \
  -scheme App \
  -configuration Release \
  -destination "generic/platform=iOS" \
  -archivePath "$ARCHIVE" \
  -allowProvisioningUpdates \
  DEVELOPMENT_TEAM="$TEAM_ID" \
  CURRENT_PROJECT_VERSION="$(date +%Y%m%d%H%M)" \
  archive

echo "==> Uploading to App Store Connect"
xcodebuild \
  -exportArchive \
  -archivePath "$ARCHIVE" \
  -exportOptionsPlist ExportOptions.plist \
  -exportPath build/export \
  -allowProvisioningUpdates

echo "==> Uploaded. The build appears in App Store Connect > TestFlight after processing (usually 5-15 minutes)."
