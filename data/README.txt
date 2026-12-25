SPECRI runtime data

The administrator password hash is stored in the operating system's persistent
application-data directory by default, not in this repository folder. On Windows
this is usually %LOCALAPPDATA%\SPECRI\data\config.json. The data survives
server restarts and application updates when the same host OS account runs SPECRI.

For an existing installation, SPECRI automatically migrates data/config.json into
the persistent application-data directory on first start. An explicit SPECRI_DATA_DIR
setting overrides the default location. Keep the chosen directory private and backed up.

Active rooms, participant tokens, chat, notes, markers and realtime streams are
kept in server memory and are cleared when rooms expire or the server stops.
