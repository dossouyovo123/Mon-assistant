Project: Meeting AI Assistant

description: >
  Extension Chrome qui transforme vos réunions Google Meet en compte rendu structuré
  (résumé + points clés + actions). Utilise une approche hybride : scraping DOM
  pour les sous-titres et capture audio pour compléter la transcription via IA
  (Whisper / GPT ).

status: " Résumé réel nécessite abonnement GPT/."

architecture:
  frontend:
    - manifest.json
    - content.js: "Scraping DOM et capture audio"
    - offscreen.js: "Capture audio via chrome.offscreen"
    - sidepanel:
        - panel.html
        - panel.js
        - panel.css
  backend:
    - server.js: "Node.js / Express"
    - whisper.js: "Transcription audio"
    - summarizer.js: "Résumé structuré"
  assets:
    - icon.png
    - logo.png

installation:
  - "cd backend"
  - "npm install"
  - "npm run start (serveur backend sur localhost:3000)"
  - "Charger l’extension Chrome en mode développeur via 'Charger l’extension non empaquetée'"

usage:
  steps:
    - "Activer les sous-titres dans Google Meet"
    - "Parler normalement dans la réunion"
    - "Cliquer sur l’icône de l’extension pour ouvrir le Side Panel"
    - "Le panel affiche Résumé / Points clés / Actions"
  note: "Sans abonnement GPT, le résumé  ne s'affiche pas "

features:
  capture:
    - "DOM Scraper pour sous-titres"
    - "Audio Logger en .webm via chrome.tabCapture"
  ia_processing:
    - "Transcription audio via Whisper"
    - "Résumé structuré via GPT  (format JSON)"
  

limitations:
  - "Résumé IA réel nécessite abonnement GPT/Claude"
  - "Panel  ne renvoie  aucun résumé car   nécessite   une clé valide (abonnement requis)"
  - "Capture audio stop automatique à 5h max"