#!/bin/sh
# Run by the nginx image at start: reload twice a day so renewed certificates are picked up.
( while :; do sleep 12h; nginx -s reload; done ) </dev/null >/dev/null 2>&1 &
