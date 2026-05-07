# TaskFlow

TaskFlow is een offline huiswerktracker voor studenten. Je kunt opdrachten toevoegen, sorteren op deadline, afvinken, verwijderen en terugvinden na een refresh via `localStorage`.

## Features

- Taak toevoegen met naam, vak en deadline.
- Takenlijst automatisch gesorteerd op deadline.
- Urgency badges: verlopen, urgent, deze week en later.
- Taken markeren als afgerond.
- Taken verwijderen.
- Opslag in de browser met `localStorage`.
- Filters voor alle, openstaande en afgeronde taken.
- Uitgebreide statistieken: deze week afgerond, drukste vak en gemiddelde afrondmarge.
- Printvriendelijke takenlijst via de knop `Print taken`.
- Handmatige sortering met drag-and-drop.
- Wekelijks herhalende taken die automatisch een nieuwe taak voor volgende week maken.

## Gebruik

Open `index.html` direct in je browser. Er is geen server, database of internetverbinding nodig.

## Bestanden

- `index.html`: structuur van de app.
- `style.css`: dark theme en responsive layout.
- `script.js`: taaklogica, filters, statistieken en opslag.
- `samenvatting.md`: korte projectreflectie.
- `chats/`: placeholders voor AI-chatbewijzen.

## Testlijst

- Voeg een taak toe en controleer dat deze zichtbaar wordt.
- Refresh de pagina en controleer dat de taak blijft staan.
- Voeg meerdere deadlines toe en controleer de sortering.
- Test deadlines van gisteren, vandaag, binnen 2 dagen, binnen 7 dagen en later.
- Markeer een taak als afgerond en refresh.
- Verwijder een taak en refresh.
- Test de filters `Alle`, `Open` en `Afgerond`.
- Zet sortering op `Handmatig`, sleep taken naar een andere plek en refresh.
- Voeg een wekelijkse taak toe, rond deze af en controleer dat er een nieuwe taak met deadline +7 dagen verschijnt.
- Rond een taak af en controleer de statistieken voor `Deze week afgerond` en `Gem. afrondmarge`.
- Gebruik `Print taken` en controleer dat de printweergave alle taken op deadline toont zonder knoppen.
- Verwijder alle taken en controleer de lege staat.
