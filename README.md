# 🍞 Panettone

**A movable tool menu that runs on top of any website. Pure JavaScript, no install, no dependencies.**

![The Panettone menu](screenshot.png)

## ✨ Features

| Tool | What it does |
| --- | --- |
| **FPS Viewer** | Live frame rate, graph, stutters and page stats |
| **Site Stripper** | Explores a page's values, objects, functions, storage and page data |
| **Console** | Shows the page's logs and errors inside the menu |
| **Autoclicker** | Custom clicks per second and shortcut, with Toggle or Hold |
| **Ad Blocker** | Hides ad boxes, floating video ads and scam pop-ups |
| **Time & Date** | 12 or 24 hour clock with UTC offsets |
| **Timer** | Countdown with quick picks and repeat |
| **Mod Template** | Copyable examples for writing your own mods |
| **Settings** | Themes, see-through, performance options and risk dots |

## 🚀 Quick start

### Option 1: Bookmarklet
1. Open [`panettone-bookmarklet.txt`](panettone-bookmarklet.txt) and copy all of it.
2. Create a new bookmark and paste it into the **URL** field.
3. Visit a website and click the bookmark.

### Option 2: Console
1. Copy all of [`panettone.js`](panettone.js).
2. Open DevTools (`F12`) and go to the **Console** tab.
3. Paste it and press Enter.

Some sites block bookmarklets or injected scripts, so Panettone may not work everywhere.

## ⌨️ Controls

- **Drag** the header to move the menu
- **Drag** the bottom-right corner to resize it
- **Alt + P** hides or shows it
- **F4** starts or stops the autoclicker (changeable)
- Type `panettone.help()` in the console for more commands

## 🧩 Write your own mod

With Panettone open, paste this into the console:

```js
panettone.addMod({
  name: "My First Mod",
  info: "Says hello.",
  tabs: {
    "Hello": "This tab is just text.",
  },
});
```

See the **Mod Template** tab for buttons, inputs and cleanup.

## ⚠️ Use responsibly

- Using the autoclicker or editing page values can break a site's rules and get your account suspended.
- Only use Panettone where you are allowed to.
- Only paste scripts and mods you understand. A mod can do anything the page can.

## 📦 Version

1.0.0 · Standard Edition
