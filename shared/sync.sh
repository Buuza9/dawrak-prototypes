#!/bin/sh
# Copy the shared brand files into each prototype's core/ folder, so every prototype can be published on its own.
# prototypes/shared/brand.css and prototypes/shared/art.js are the single source: edit them there, then run this
# from anywhere. Every feature page loads them from ../core/.
set -e
here="$(cd "$(dirname "$0")" && pwd)"
for d in mobile web/booking-link web/dashboard; do
  mkdir -p "$here/../$d/core"
  cp "$here/brand.css" "$here/../$d/core/brand.css"
  cp "$here/art.js" "$here/../$d/core/art.js"
done
echo "synced brand.css + art.js into mobile/core, web/booking-link/core, web/dashboard/core"
