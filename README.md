# TanStack Start Beispiel-Anwendung

Dieses Verzeichnis enthält den Code für "hütly", meine TanStack Start Beispiel-Anwendung.

![Screenshot der Beispiel-Anwendung "hütly"](./screenshot.png)

## Features

- SSR mit TanStack Start
- Server Functions
- React Server Components (RSC) mit TanStack Start
- Integration mit TanStack Query (insb. Cache)
- Suspense für Priorisierung

## Branches

Es gibt zwei Branches mit unterschiedlichen Ständen:

- `main`: Ausgangsbasis, nicht optimierte Variante (mehr oder weniger klassische Single-Page-App plus SSR von TanStack Start)
- `schritte`: Fertige Anwendung mit Server Functions, RSC, Loader-Funktionen und Suspense.

Im `schritte`-Branch lohnt die **Commit-Ansicht**: hier findest du die einzelnen Themen der Beispiel-Anwendung jeweils ein einzelnen Commits. Wenn du dir die Diff-Ansicht ansiehst, sieht du an vielen Stellen auch Kommentare mit einigen Erkläuterungen.

# Installation

1. Repository klonen
2. In den Verzeichnissen `backend` und `frontend` die Packages installieren 
   - ```bash
     cd backend
     pnpm install
     
     cd frontend
     pnpm install
   ```
3. Im `backend`-Verzeichnis das Express-Backend mit der "REST" API starten (Port 7400 muss frei sein)
    - ```bash
      cd backend
      pnpm start
   ```
4. Im `frontend`-Verzeichnis den Vite-Server mit TanStack Start Plug-in starten (Port 3000):
    - ```bash
      cd frontend
      pnpm dev
   ```
5. App aufrufen: http://localhost:3000

# Code-Disclaimer

- **AI:** Teile des Codes habe ich mit Claude Code gemacht. Das betrifft insbesondere die Beispiel-Daten, einige React-Komponenten und den CSS-Code. 
- **Keine Best-practices**: Der Code ist so strukturiert, dass er für Live Demos und Live Coding für mich funktioniert. Es ist kein Beispiel für beste Code-Organisation von React oder TanStack-Start-Anwendungen!

# Kontakt

Wenn Du Fragen, Anmerkungen oder Feedback hast, findest du hier meine Kontaktdaten: https://nilshartmann.net/kontakt
