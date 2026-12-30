<p align="center">
  <img src="https://raw.githubusercontent.com/matthiasnattke/washer-dishwasher-card/main/images/icon.png" alt="" width="96" height="96">
</p>

# Washer Dishwasher Card

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=washer-dishwasher-card&category=plugin"><img src="https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white" alt="Home Assistant Marketplace"></a>
  <a href="https://github.com/matthiasnattke/washer-dishwasher-card/releases/latest"><img src="https://img.shields.io/github/v/release/matthiasnattke/washer-dishwasher-card?style=for-the-badge&label=Release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/matthiasnattke/washer-dishwasher-card?style=for-the-badge" alt="License"></a>
  <a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

Your **washing machine, dryer or dishwasher as a live drawing**: the drum turns, water sprays, the door opens, and the little display shows the time left.

![Preview](images/preview.png)

- **Follows the programme:** washing, heating, rinsing, spinning and drying each look different.
- **Programme, time left and end time** below the drawing, with a progress bar if your appliance reports it.
- **Finds the rest by itself:** pick the state sensor, the other values come from the same device.
- **Works without a smart appliance, too:** pick the power sensor of a smart plug, and the card shows when the machine is running.
- **Salt, rinse aid, detergent and power** as small tanks next to it, plus energy and water used, if available.
- Texts in **all languages of Home Assistant**, following the user's language. Programme and phase names come from your integration.

Built for the usual states of Home Connect, Miele, SmartThings, LG ThinQ, Electrolux and similar integrations.

## Installation

### 1. Home Assistant Marketplace (recommended)

1. Click the button below, or open **Settings > Marketplace** and search for **Washer Dishwasher Card**.
2. Click **Download** and confirm.
3. Reload the browser (in the app: pull down to refresh).
4. Edit a dashboard → **Add card** → search for **Washer Dishwasher Card**. It starts with an example config.

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=washer-dishwasher-card&category=plugin"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open your Home Assistant instance and open this repository in the Marketplace."></a>

> [!TIP]
> Updates then appear under **Settings > Updates**, next to the Home Assistant updates.

If the search does not find the card yet, add it once as a custom repository: ⋮ → *Custom repositories* → `https://github.com/matthiasnattke/washer-dishwasher-card`, type *Dashboard*.

### 2. Manual installation

1. Download [`washer-dishwasher-card.js`](https://github.com/matthiasnattke/washer-dishwasher-card/raw/main/washer-dishwasher-card.js) and, for languages other than English and German, [`washer-dishwasher-card-lang.js`](https://github.com/matthiasnattke/washer-dishwasher-card/raw/main/washer-dishwasher-card-lang.js).
2. Copy both to the same folder, `<config>/www/`. Only the first one is added as a resource.
3. **Settings > Dashboards** → ⋮ → **Resources** → add `/local/washer-dishwasher-card.js` as *JavaScript module*.
4. Reload the browser.

## Options

All options can be set in the **visual editor**. From Home Assistant 2026.6 on, the card is also **suggested** when you add a card *by entity* and pick the state of a washing machine, dryer or dishwasher.

| Option | Description |
|---|---|
| `entity` | State of the appliance, or a power sensor (required) |
| `kind` | `washer`, `dryer` or `dishwasher`. Without it, the card goes by the name of the device |
| `title` | Card title (`''` hides it) |
| `threshold` | Only with a power sensor: running above this many watts, 10 by default |
| `program`, `phase`, `remaining`, `end`, `progress`, `power`, `door`, `salt`, `rinse`, `detergent`, `energy`, `water`, `cycles` | Entities, only if the card does not find them by itself |

```yaml
type: custom:washer-dishwasher-card
entity: sensor.dishwasher_operation_state
```

With a smart plug:

```yaml
type: custom:washer-dishwasher-card
entity: sensor.washing_machine_plug_power
kind: washer
threshold: 5
```

> [!NOTE]
> Many machines draw almost no power for minutes at a time. With a smart plug, a helper that waits a few minutes before it switches to *off* gives a calmer picture; the card accepts such a `binary_sensor`, too.

## Deutsch

Waschmaschine, Trockner oder Geschirrspüler als bewegtes Bild mit Programm, Restzeit und Ende. Es genügt, den Zustand des Geräts auszuwählen, der Rest kommt vom selben Gerät. Ohne smartes Gerät reicht der Leistungssensor eines Messsteckers. Einrichten lässt sich alles im grafischen Editor, die Texte folgen der Sprache des Benutzers.

## Accessibility and languages

- Everything that can be tapped also works with the keyboard (Tab, Enter, Space) and shows a visible focus.
- Drawings and fields have names for screen readers.
- Animations stop when the system asks for reduced motion.
- Text contrast is checked in the light and dark default theme (WCAG AA).
- The drawing has a text for screen readers with status, programme and time left.
- Texts are available in all 65 languages and variants Home Assistant offers. English and German are maintained by the author; the others were translated by an AI (Claude) and still need a native speaker's eye. **Something sounds odd? [Improving a translation](TRANSLATING.md) takes two minutes and no programming.**

![The card in Polish, Japanese, Hebrew and Greek](images/languages.png)

## ☕ Support this project

I build these cards in my free time. If one of them makes your dashboard nicer, you are welcome to buy me a coffee – completely voluntary, and thank you!

<a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>

## License

MIT – see [LICENSE](LICENSE).
