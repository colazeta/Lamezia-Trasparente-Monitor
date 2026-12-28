#!/bin/sh
# Stage a local-only, reproducible viewer beside generated index.json and GLBs.
set -eu
dest=${1:?Indicare la directory degli artefatti}
mkdir -p "$dest/vendor"
archive=$(mktemp)
trap 'rm -f "$archive"' EXIT
curl -fsSL --retry 2 https://registry.npmjs.org/three/-/three-0.170.0.tgz -o "$archive"
echo "4a608a355dcaba72e0e5383cdc814303f5b6060b43c238cdf6932dceb699238d  $archive" | sha256sum -c -
tar -xzf "$archive" -C "$dest/vendor" --strip-components=1 \
    package/LICENSE package/build/three.module.min.js \
    package/examples/jsm/controls/OrbitControls.js \
    package/examples/jsm/loaders/GLTFLoader.js \
    package/examples/jsm/utils/BufferGeometryUtils.js
here=$(dirname "$0")
cp "$here/credits.txt" "$here/index.html" "$here/style.css" "$here/viewer.mjs" "$dest/"
