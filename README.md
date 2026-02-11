# 2D Block World Game

Een Minecraft-geïnspireerde 2D wereld builder met artifacts, gebouwd met pure web technologie.

## 🎮 Features

### Kern Functionaliteit
- **Vloeiende 2D Wereld** - Procedureel gegenereerd terrein met zachte heuvels
- **Blokken Plaatsen** - Verschillende bloktypes: gras, aarde, steen, water, hout
- **Artifacts Systeem** - Speciale objecten plaatsen zoals bomen, huizen, kisten, portalen en fakkels
- **Gereedschap** - Hand voor plaatsen, bijl voor kappen
- **Inventory Systeem** - Verzamel resources zoals hout
- **Winkel Systeem** - Koop artifacts met verzamelde resources

### Interactie
- **Camera Navigatie** - Beweeg door de wereld door te slepen
- **Zoom** - In- en uitzoomen met muiswiel
- **Particle Effecten** - Visuele feedback bij het kappen van bomen

## 🎯 Hoe te Spelen

### Controls
- **Linker Muisklik**: Plaats geselecteerd blok of artifact
- **Shift + Klik**: Verwijder blok/artifact
- **Rechter Muisklik + Sleep**: Beweeg camera
- **Muiswiel**: Zoom in/uit

### Gameplay Loop
1. **Start** - De wereld wordt automatisch gegenereerd met vloeiend terrein
2. **Verken** - Navigeer door de wereld met camera controls
3. **Plaats Bomen** - Selecteer boom artifact en plaats deze in de wereld
4. **Kap Bomen** - Selecteer de bijl en klik op bomen om ze te kappen
5. **Verzamel Hout** - Elke boom geeft 3 hout
6. **Koop Items** - Gebruik hout in de winkel (rechtsboven) om nieuwe artifacts te kopen
7. **Bouw je Wereld** - Plaats gekochte items om je eigen wereld te creëren

## 🛠️ Technologie Stack

- **HTML5 Canvas** - Voor efficiënte 2D rendering
- **Vanilla JavaScript** - Geen frameworks, pure JavaScript
- **CSS3** - Voor moderne UI styling
- **Tile-based Systeem** - Grid world architecture

## 📦 Blok Types

| Blok | Beschrijving | Kleur |
|------|--------------|-------|
| 🌱 Gras | Oppervlakte laag | Groen |
| 🟤 Aarde | Bovenste grondlaag | Bruin |
| ⬜ Steen | Diepere laag | Grijs |
| 💧 Water | Water blokken | Blauw |
| 🟫 Hout | Bouw materiaal | Donkerbruin |

## 🏺 Artifacts

| Artifact | Grootte | Kosten | Beschrijving |
|----------|---------|--------|--------------|
| 🌲 Boom | 2x3 | 2 hout | Kan gekapt worden voor 3 hout |
| 🏠 Huis | 3x3 | 15 hout | Decoratief gebouw |
| 📦 Kist | 1x1 | 5 hout | Opslag container |
| 🌀 Portaal | 2x3 | 20 hout | Mystiek portaal |
| 🔥 Fakkel | 1x2 | 1 hout | Lichtbron |

## 🚀 Installatie

1. Download de bestanden
2. Open `index.html` in een moderne browser
3. Geen server of dependencies nodig!

## 🎨 Features Details

### Wereld Generatie
- Gebruikt sinus-wave algoritme voor vloeiende heuvels
- Geen grote hoogteverschillen - volledig toegankelijk terrein
- Automatische laag structuur (gras → aarde → steen)
- Random water pockets voor variatie

### Economie Systeem
- Verdien hout door bomen te kappen (3 hout per boom)
- Koop nieuwe bomen voor 2 hout (positieve cyclus mogelijk!)
- Grotere items kosten meer resources
- Shop UI toont direct wat je kunt betalen

### Particle Systeem
- Visuele feedback bij gameplay acties
- Physics-based particles (gravity, velocity)
- Fade out effecten voor polish

## 🔮 Toekomstige Uitbreidingen

Mogelijke features om toe te voegen:
- Multiplayer functionaliteit
- Dag/nacht cyclus
- Meer resource types (steen, goud, edelstenen)
- Crafting systeem
- Vijanden en combat
- Save/Load functionaliteit
- Verschillende biomes
- Meer gebouw types
- Achievements systeem

## 📝 Technische Details

### Performance
- Culling: Alleen zichtbare tiles worden gerenderd
- Efficient particle systeem met lifecycle management
- RequestAnimationFrame voor soepele animaties
- Event-driven architecture

### Code Structuur
```
├── index.html      # HTML structuur en UI
├── style.css       # Alle styling en layouts
├── game.js         # Game logic, rendering, en interacties
└── README.md       # Deze documentatie
```

## 🎓 Leer Doelen

Deze app demonstreert:
- Canvas 2D rendering technieken
- Event handling en user input
- State management in vanilla JS
- Particle systemen
- Procedural generation basics
- Game loop architecture
- UI/UX voor games

## 📄 Licentie

Vrij te gebruiken voor persoonlijke en educatieve doeleinden.

---

**Veel plezier met bouwen!** 🎮🌲🏠
