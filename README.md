# 🏫 Carlos' Lernpage – Setup-Anleitung

## Projektübersicht

Dein persönliches Lernportal für interaktive Übungen mit automatischer Ergebniserfassung.

**Techstack:** HTML/CSS/JS + Supabase (Datenbank) + Vercel (Hosting)

---

## Schritt 1: Neues Supabase-Projekt anlegen

1. Gehe zu [supabase.com](https://supabase.com) und logge dich ein
2. Klicke auf **"New Project"**
3. Name: z.B. `schule-lernpage`
4. Wähle **Region: EU (Frankfurt)** ← wichtig für DSGVO!
5. Setze ein sicheres Passwort und klicke **"Create Project"**
6. Warte, bis das Projekt erstellt ist (~2 Minuten)

---

## Schritt 2: Datenbank-Tabellen anlegen

Gehe im Supabase-Dashboard zu **SQL Editor** und führe folgendes SQL aus:

```sql
-- Tabelle für Übungsergebnisse
CREATE TABLE exercise_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_alias TEXT NOT NULL,          -- Selbstgewähltes Kürzel
  exercise_id TEXT NOT NULL,            -- z.B. "preterito-quiz-01"
  exercise_title TEXT NOT NULL,         -- z.B. "Quiz: Pretérito Indefinido"
  subject TEXT NOT NULL DEFAULT 'español', -- Fach
  class_group TEXT,                     -- z.B. "10a", "10b" (optional)
  score INTEGER NOT NULL,              -- Erreichte Punkte
  max_score INTEGER NOT NULL,          -- Maximale Punkte
  percentage NUMERIC(5,2) GENERATED ALWAYS AS (
    ROUND((score::NUMERIC / NULLIF(max_score, 0)) * 100, 2)
  ) STORED,
  time_seconds INTEGER,                -- Bearbeitungszeit in Sekunden
  attempt_number INTEGER DEFAULT 1,    -- Welcher Versuch
  answers JSONB,                       -- Einzelne Antworten als JSON
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index für schnelle Abfragen
CREATE INDEX idx_results_exercise ON exercise_results(exercise_id);
CREATE INDEX idx_results_student ON exercise_results(student_alias);
CREATE INDEX idx_results_class ON exercise_results(class_group);
CREATE INDEX idx_results_created ON exercise_results(created_at DESC);

-- Row Level Security aktivieren
ALTER TABLE exercise_results ENABLE ROW LEVEL SECURITY;

-- Policy: Jeder darf Ergebnisse einfügen (die SuS)
CREATE POLICY "Allow anonymous inserts"
  ON exercise_results FOR INSERT
  TO anon
  WITH CHECK (true);

-- Policy: Nur authentifizierte User (du als Admin) dürfen lesen
-- Für den Anfang: auch anon darf lesen (Admin-Dashboard mit API Key)
CREATE POLICY "Allow anonymous reads"
  ON exercise_results FOR SELECT
  TO anon
  USING (true);

-- Tabelle für Admin-Einstellungen (optional, für später)
CREATE TABLE admin_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO admin_settings (key, value) VALUES
  ('admin_password', '"dein-sicheres-passwort-hier-ändern"'),
  ('school_name', '"Carlos'' Lernpage"'),
  ('classes', '["10a", "10b", "10c", "EF", "Q1"]');
```

---

## Schritt 3: Supabase API-Keys notieren

Gehe zu **Project Settings → API** und kopiere:

1. **Project URL** (z.B. `https://xxxxx.supabase.co`)
2. **anon/public key** (der lange String)

Diese trägst du in die Datei `js/config.js` ein.

---

## Schritt 4: Projektstruktur

```
lernpage/
├── index.html              ← Landing Page
├── admin.html              ← Admin-Dashboard (passwortgeschützt)
├── js/
│   ├── config.js           ← Supabase-Konfiguration (HIER KEYS EINTRAGEN)
│   └── supabase-client.js  ← Supabase-Verbindung
├── exercises/
│   ├── ejemplo-preterito.html   ← Beispiel-Übung
│   └── ... (weitere Übungen)
└── css/
    └── style.css           ← Globale Styles
```

---

## Schritt 5: Auf Vercel deployen

1. Erstelle ein GitHub-Repository: `lernpage`
2. Pushe alle Dateien dorthin
3. Gehe zu [vercel.com](https://vercel.com) und importiere das Repo
4. Fertig! Deine URL: `lernpage.vercel.app` (oder custom)

**Neue Übung hinzufügen:** Einfach eine neue HTML-Datei in `exercises/` anlegen, auf GitHub pushen → Vercel deployed automatisch.

---

## Schritt 6: QR-Code

Generiere einen QR-Code für deine Vercel-URL und projiziere ihn an die Wand. Die SuS scannen und sind sofort auf deiner Lernpage.

---

## Datenschutz-Hinweis

- Keine echten Namen → nur Pseudonyme/Kürzel
- Supabase-Server in Frankfurt (EU)
- Keine E-Mail-Adressen oder persönliche Daten
- Daten können jederzeit gelöscht werden
- Empfehlung: Informiere die SuS, dass Ergebnisse gespeichert werden
