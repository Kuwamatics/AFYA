# scripts

## restore-traccar-backup.sh

Safe replacement for the fragile one-liner:

```bash
cp $(ls -t /opt/kuwaos/server.js.bak_traccar_* | head -1) /opt/kuwaos/server.js && pm2 restart kuwaos
```

Run it **on the host** where the app is deployed (e.g. the `/opt/kuwaos` VPS) — it is not
meant to run in CI or in this repo's sandbox.

What it adds over the one-liner:

- **Reversible:** snapshots the current `server.js` to `server.js.bak_pre_restore_<timestamp>` first.
- **Deliberate:** `--list` shows candidates so you don't blindly trust "newest by mtime"; `--file PATH` picks an exact one.
- **Validated:** refuses an empty backup, and runs `node --check` so it won't deploy a file that would crash on start.
- **Verified:** after `pm2 restart` it confirms the app is up (via `HEALTH_URL` if set, else pm2 status) and **auto-reverts** to the snapshot if not.

### Usage

```bash
./restore-traccar-backup.sh --list           # show available backups
./restore-traccar-backup.sh --dry-run        # show what would happen, change nothing
./restore-traccar-backup.sh                  # restore newest (asks to confirm)
./restore-traccar-backup.sh --file /opt/kuwaos/server.js.bak_traccar_20260101_120000
./restore-traccar-backup.sh --yes            # skip the confirmation prompt
```

### Config (environment overrides)

| Var | Default | Meaning |
|-----|---------|---------|
| `APP_DIR` | `/opt/kuwaos` | directory holding `server.js` |
| `SERVER_FILE` | `$APP_DIR/server.js` | target file |
| `BACKUP_GLOB` | `$APP_DIR/server.js.bak_traccar_*` | candidate backups |
| `PM2_NAME` | `kuwaos` | pm2 process to restart |
| `HEALTH_URL` | _(none)_ | URL curled to confirm health; falls back to pm2 status |
