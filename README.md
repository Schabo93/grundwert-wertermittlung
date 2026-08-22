# Grundwert - Sachwert-, Ertragswertund Vergleichswert Rechner

Eine Desktop-Anwendung (Electron) zur Wertermittlung von Immobilien mithilfe des Sachwert- und Ertragswertverfahrens. 

## 🚀 Features
- **Sachwertverfahren**: Berechnung des Sachwerts einer Immobilie nach ImmoWertV.
- **Ertragswertverfahren**: Berechnung des Ertragswerts einer Immobilie.
- **Drucken / PDF-Export**: Ergebnisse können direkt gedruckt oder als PDF gespeichert werden.
- **Lokale Ausführung**: Keine Cloud-Anbindung nötig, alle Daten bleiben lokal.

## 🛠️ Installation & Starten

Stelle sicher, dass [Node.js](https://nodejs.org/) auf deinem Rechner installiert ist.

1. **Repository klonen**
   ```bash
   git clone https://github.com/Schabo93/sachwert-ertragswertverfahren-rechner.git
   cd sachwert-ertragswertverfahren-rechner
   ```

2. **Abhängigkeiten installieren**
   ```bash
   npm install
   ```

3. **App starten**
   ```bash
   npm start
   ```

## 📦 App kompilieren (Build)

Um eine eigenständige ausführbare Datei (.app für Mac, .exe für Windows) zu erstellen:

**Für Mac:**
```bash
npm run build:mac
```

**Für Windows:**
```bash
npm run build:win
```

Die fertigen Builds landen danach im Ordner `dist/`.

## 💻 Tech-Stack
- [Electron](https://www.electronjs.org/) - Desktop-App Framework
- HTML, CSS, JavaScript - Frontend
