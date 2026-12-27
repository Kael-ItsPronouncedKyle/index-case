#!/bin/sh
# Rebuild the published pages from src/. Run from anywhere: sh build.sh
#   banquet/index.html    = doc-start + head.html + engine.js + shared/*.js + app.js
#   hotel/index.html      = doc-start + hotel/hotel-head.html + engine.js + hotel/hotel-engine.js + shared/*.js + hotel/hotel.js
#   mainstreet/index.html = doc-start + mainstreet/ms-head.html + engine.js + mainstreet/ms-engine.js + shared/*.js + mainstreet/mainstreet.js
#   index.html            = src/picker/index.html
#   instructor/index.html = src/instructor/index.html
#   practice/index.html   = doc-start + head.html (retitled) + shared/*.js + practice/practice.js
set -e
cd "$(dirname "$0")"
S=src
shared() { for f in $S/shared/export.js $S/shared/written.js $S/shared/link.js $S/shared/who.js $S/shared/pilot.js $S/shared/mailbox.js $S/shared/sheet.js $S/shared/tour.js $S/shared/forms.js; do if [ -f "$f" ]; then cat "$f"; echo; fi; done; }
page() { # $1 out, $2 head, $3 case engine (optional), $4 case app
  mkdir -p "$(dirname "$1")"
  { cat $S/doc-start.html; cat "$2"; echo '<style>'; cat $S/shared/ui.css; echo '</style>'; echo '<script>'; cat $S/engine.js; echo; if [ -n "$3" ]; then cat "$3"; echo; fi; shared; cat "$4"; echo '</script>'; } > "$1"
}
page banquet/index.html $S/head.html "" $S/app.js
page hotel/index.html $S/hotel/hotel-head.html $S/hotel/hotel-engine.js $S/hotel/hotel.js
page mainstreet/index.html $S/mainstreet/ms-head.html $S/mainstreet/ms-engine.js $S/mainstreet/mainstreet.js
# Practice case: the Banquet's look with its own title, no case engine needed but harmless.
sed 's#<title>[^<]*</title>#<title>Practice case: Index Case</title>#' $S/head.html > $S/practice/.head.tmp
page practice/index.html $S/practice/.head.tmp "" $S/practice/practice.js
rm -f $S/practice/.head.tmp
cp $S/picker/index.html index.html
if [ -f $S/instructor/index.html ]; then mkdir -p instructor; cp $S/instructor/index.html instructor/index.html; fi
# Test copy for checking the live site while the password lock is on (no instructor page).
# middleware.js lets this one folder through without the password. To remove it: delete these
# lines, the PREVIEW line in middleware.js and the folder itself, then push.
PREVIEW=check-vc32yf3ienjzb2ef3ogupb4dphi7
rm -rf "$PREVIEW"; mkdir -p "$PREVIEW"
cp index.html "$PREVIEW/index.html"
for d in banquet hotel mainstreet practice; do mkdir -p "$PREVIEW/$d"; cp "$d/index.html" "$PREVIEW/$d/index.html"; done
echo built
