# Samenvatting TaskFlow

## Idee

TaskFlow is een simpele webapp voor studenten die overzicht willen houden over huiswerk en deadlines. De app focust op snel invoeren, duidelijke prioriteit en offline gebruik.

## Doelgroep

De doelgroep bestaat uit MBO- en HBO-studenten die meerdere vakken en opdrachten tegelijk moeten plannen.

## Gebouwde functies

- Taken toevoegen met taaknaam, vak en deadline.
- Taken bekijken in deadlinevolgorde.
- Urgency kleuren voor verlopen, urgent, deze week en later.
- Taken afvinken als afgerond.
- Taken verwijderen.
- Taken opslaan in `localStorage`, zodat ze blijven bestaan na refresh.
- Taken filteren op alle, openstaande en afgeronde taken.
- Extra statistieken bekijken, zoals afgerond deze week, drukste vak en gemiddelde afrondmarge.
- Taken printen in een rustige zwart-wit weergave.
- Taken handmatig herschikken met drag-and-drop.
- Wekelijkse taken automatisch opnieuw laten verschijnen met een deadline 7 dagen later.

## Techniek

De app is gebouwd met plain HTML, CSS en JavaScript. Er zijn geen frameworks, database of externe libraries gebruikt. Daardoor kan de app direct vanuit `index.html` geopend worden. Taken worden lokaal opgeslagen met `localStorage`.

## AI-gebruik

AI is gebruikt om het idee om te zetten naar een technisch plan, de haalbaarheid te controleren en de eerste implementatie te structureren. De map `chats/` is bedoeld om de gebruikte prompts en AI-antwoorden te bewaren.

## Reflectie

De belangrijkste keuze was om de app lokaal en simpel te houden, maar wel genoeg functies toe te voegen om nuttig te zijn voor studenten. Een mogelijke uitbreiding is het toevoegen van een zoekfunctie of export naar JSON.
