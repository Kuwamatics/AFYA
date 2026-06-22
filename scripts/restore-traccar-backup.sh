#!/usr/bin/env bash
#
# restore-traccar-backup.sh — safely roll back server.js to a "traccar" backup
# and restart the pm2 process.
#
# This replaces the fragile one-liner:
#   cp $(ls -t /opt/kuwaos/server.js.bak_traccar_* | head -1) /opt/kuwaos/server.js && pm2 restart kuwaos
#
# Improvements over that one-liner:
#   * Snapshots the CURRENT server.js first, so the rollback is itself reversible.
#   * Lets you SEE and pick the backup instead of blindly trusting "newest by mtime".
#   * Validates the chosen backup is non-empty and parses as JS (node --check) before using it.
#   * Verifies the app actually came back up after restart; auto-reverts if it didn't.
#
# Usage:
#   ./restore-traccar-backup.sh                 # restore the NEWEST traccar backup (after confirmation)
#   ./restore-traccar-backup.sh --list          # list available backups and exit
#   ./restore-traccar-backup.sh --file PATH     # restore a specific backup file
#   ./restore-traccar-backup.sh --dry-run       # show what would happen, change nothing
#   ./restore-traccar-backup.sh --yes           # skip the confirmation prompt
#
# Config (override via environment):
#   APP_DIR        directory holding server.js          (default: /opt/kuwaos)
#   SERVER_FILE    target file                          (default: $APP_DIR/server.js)
#   BACKUP_GLOB    glob for candidate backups           (default: $APP_DIR/server.js.bak_traccar_*)
#   PM2_NAME       pm2 process name to restart          (default: kuwaos)
#   HEALTH_URL     URL to curl to confirm health        (default: none; falls back to pm2 status)
#
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/kuwaos}"
SERVER_FILE="${SERVER_FILE:-$APP_DIR/server.js}"
BACKUP_GLOB="${BACKUP_GLOB:-$APP_DIR/server.js.bak_traccar_*}"
PM2_NAME="${PM2_NAME:-kuwaos}"
HEALTH_URL="${HEALTH_URL:-}"

DRY_RUN=0
ASSUME_YES=0
LIST_ONLY=0
CHOSEN_FILE=""

err()  { printf '\033[31m[error]\033[0m %s\n' "$*" >&2; }
info() { printf '\033[36m[info]\033[0m %s\n'  "$*"; }
ok()   { printf '\033[32m[ ok ]\033[0m %s\n'  "$*"; }
run()  { if [ "$DRY_RUN" -eq 1 ]; then printf '\033[33m[dry-run]\033[0m %s\n' "$*"; else eval "$*"; fi; }

while [ $# -gt 0 ]; do
  case "$1" in
    --list)    LIST_ONLY=1 ;;
    --dry-run) DRY_RUN=1 ;;
    --yes|-y)  ASSUME_YES=1 ;;
    --file)    shift; CHOSEN_FILE="${1:-}";;
    -h|--help) sed -n '2,40p' "$0"; exit 0 ;;
    *) err "unknown argument: $1"; exit 2 ;;
  esac
  shift
done

# --- gather candidate backups (newest first) ---------------------------------
# shellcheck disable=SC2206
mapfile -t BACKUPS < <(ls -1t $BACKUP_GLOB 2>/dev/null || true)

if [ "$LIST_ONLY" -eq 1 ]; then
  if [ "${#BACKUPS[@]}" -eq 0 ]; then
    info "No backups match: $BACKUP_GLOB"
  else
    info "Backups matching $BACKUP_GLOB (newest first):"
    ls -lt $BACKUP_GLOB
  fi
  exit 0
fi

# --- pick the file to restore ------------------------------------------------
if [ -n "$CHOSEN_FILE" ]; then
  TARGET_BACKUP="$CHOSEN_FILE"
else
  if [ "${#BACKUPS[@]}" -eq 0 ]; then
    err "No backups match: $BACKUP_GLOB  (nothing to restore)"
    exit 1
  fi
  TARGET_BACKUP="${BACKUPS[0]}"
fi

# --- validate the chosen backup ----------------------------------------------
if [ ! -f "$TARGET_BACKUP" ]; then
  err "Backup not found: $TARGET_BACKUP"
  exit 1
fi
if [ ! -s "$TARGET_BACKUP" ]; then
  err "Backup is empty: $TARGET_BACKUP  (refusing to restore an empty file)"
  exit 1
fi
if command -v node >/dev/null 2>&1; then
  # node --check keys off the file extension, so copy to a .js temp first.
  _check_js="$(mktemp --suffix=.js)"
  cp "$TARGET_BACKUP" "$_check_js"
  if ! node --check "$_check_js" 2>/dev/null; then
    rm -f "$_check_js"
    err "Backup does not parse as valid JavaScript: $TARGET_BACKUP"
    err "Refusing to deploy a file that would crash on start. Pick another with --list/--file."
    exit 1
  fi
  rm -f "$_check_js"
  ok "Backup parses as valid JS: $TARGET_BACKUP"
fi

info "Will restore : $TARGET_BACKUP"
info "          -> : $SERVER_FILE"
info "Then restart : pm2 process '$PM2_NAME'"

if [ "$ASSUME_YES" -ne 1 ] && [ "$DRY_RUN" -ne 1 ]; then
  printf 'Proceed? [y/N] '
  read -r reply
  case "$reply" in y|Y|yes|YES) ;; *) info "Aborted."; exit 0 ;; esac
fi

# --- snapshot the current file so this is reversible -------------------------
PRE_BACKUP=""
if [ -f "$SERVER_FILE" ]; then
  PRE_BACKUP="${SERVER_FILE}.bak_pre_restore_$(date +%Y%m%d_%H%M%S)"
  run "cp -p \"$SERVER_FILE\" \"$PRE_BACKUP\""
  ok "Saved current file to: $PRE_BACKUP"
else
  info "No existing $SERVER_FILE to back up (fresh restore)."
fi

# --- do the restore + restart ------------------------------------------------
run "cp -p \"$TARGET_BACKUP\" \"$SERVER_FILE\""
ok "Copied backup into place."

run "pm2 restart \"$PM2_NAME\""

if [ "$DRY_RUN" -eq 1 ]; then
  info "Dry run complete — nothing was changed."
  exit 0
fi

# --- verify it actually came up ----------------------------------------------
sleep 2
HEALTHY=0
if [ -n "$HEALTH_URL" ] && command -v curl >/dev/null 2>&1; then
  if curl -fsS --max-time 10 "$HEALTH_URL" >/dev/null 2>&1; then HEALTHY=1; fi
else
  # fall back to pm2 reporting the process as online
  if pm2 jlist 2>/dev/null | grep -q "\"name\":\"$PM2_NAME\"" \
     && pm2 describe "$PM2_NAME" 2>/dev/null | grep -qi "status.*online"; then
    HEALTHY=1
  fi
fi

if [ "$HEALTHY" -eq 1 ]; then
  ok "App is up after restore. Done."
  [ -n "$PRE_BACKUP" ] && info "Previous version preserved at: $PRE_BACKUP"
  exit 0
fi

# --- auto-revert on failure --------------------------------------------------
err "App does NOT look healthy after restart."
if [ -n "$PRE_BACKUP" ]; then
  err "Reverting to the pre-restore snapshot: $PRE_BACKUP"
  cp -p "$PRE_BACKUP" "$SERVER_FILE"
  pm2 restart "$PM2_NAME" || true
  err "Reverted. Investigate the chosen backup before retrying:"
  err "  pm2 logs $PM2_NAME --lines 80"
else
  err "No pre-restore snapshot to revert to. Check: pm2 logs $PM2_NAME --lines 80"
fi
exit 1
