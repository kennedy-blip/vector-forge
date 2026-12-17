#!/bin/sh
set -eu
APK=${1:-}
if [ -z "$APK" ] || [ ! -f "$APK" ]; then
  echo "usage: $0 path/to/app.apk" >&2
  exit 2
fi
: "${ANDROID_HOME:=${ANDROID_SDK_ROOT:-}}"
if [ -z "$ANDROID_HOME" ]; then
  echo 'ANDROID_HOME or ANDROID_SDK_ROOT is required' >&2
  exit 2
fi
BUILD_TOOLS=$(find "$ANDROID_HOME/build-tools" -mindepth 1 -maxdepth 1 -type d -print 2>/dev/null | sort -V | tail -n 1)
if [ -z "$BUILD_TOOLS" ] || [ ! -x "$BUILD_TOOLS/apksigner" ] || [ ! -x "$BUILD_TOOLS/aapt" ]; then
  echo 'Android build-tools (apksigner and aapt) were not found' >&2
  exit 2
fi
"$BUILD_TOOLS/apksigner" verify --verbose "$APK"
APPLICATION_ID=$("$BUILD_TOOLS/aapt" dump badging "$APK" | sed -n "s/^package: name='\([^']*\)'.*/\1/p" | head -n 1)
if [ "$APPLICATION_ID" != 'com.vectorforge.app' ]; then
  echo "Unexpected APK application ID: ${APPLICATION_ID:-<missing>}" >&2
  exit 1
fi
printf 'Verified APK signature and application ID %s\n' "$APPLICATION_ID"
