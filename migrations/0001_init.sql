-- One thread per client, like an email conversation.
CREATE TABLE threads (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  business    TEXT,
  email       TEXT,
  phone       TEXT,
  instagram   TEXT,
  stage       TEXT NOT NULL DEFAULT 'new',
  starred     INTEGER NOT NULL DEFAULT 0,
  unread      INTEGER NOT NULL DEFAULT 1,
  archived    INTEGER NOT NULL DEFAULT 0,
  last_subject TEXT,
  last_snippet TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_threads_updated ON threads(updated_at DESC);
CREATE INDEX idx_threads_email ON threads(email);

-- Messages in a thread: form submissions, "form sent" events, private notes.
CREATE TABLE messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  thread_id  INTEGER NOT NULL REFERENCES threads(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL,          -- 'submission' | 'form_sent' | 'note'
  form_key   TEXT,
  subject    TEXT,
  body       TEXT NOT NULL,          -- JSON
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_messages_thread ON messages(thread_id, created_at);

-- Private links to a form for one client.
CREATE TABLE form_links (
  token        TEXT PRIMARY KEY,
  thread_id    INTEGER NOT NULL REFERENCES threads(id) ON DELETE CASCADE,
  form_key     TEXT NOT NULL,
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  submitted_at TEXT
);
CREATE INDEX idx_links_thread ON form_links(thread_id);
