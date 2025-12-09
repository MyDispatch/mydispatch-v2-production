# 🔧 PowerShell 7+ Installation Guide

**Status:** REQUIRED for optimal development workflow
**Datum:** 09.12.2025
**Priorität:** HOCH

---

## ⚠️ Problem

Das System verwendet derzeit Windows PowerShell 5.1. Für plattformübergreifende Scripts und moderne Entwicklung wird PowerShell 7+ (pwsh) benötigt.

**Auswirkung:**

- CI/CD Scripts können nicht lokal mit `pwsh` getestet werden
- Einige Automation-Scripts funktionieren nur eingeschränkt
- Cross-platform compatibility ist nicht gegeben

---

## ✅ Lösung: PowerShell 7+ Installation

### Option 1: Winget (Empfohlen)

```powershell
# Als Administrator ausführen
winget install --id Microsoft.PowerShell --source winget
```

### Option 2: MSI Installer

1. Download: https://aka.ms/powershell
2. Datei ausführen: `PowerShell-7.x.x-win-x64.msi`
3. Installation durchführen (Standard-Einstellungen OK)

### Option 3: Chocolatey

```powershell
# Als Administrator ausführen
choco install powershell-core -y
```

---

## 🔍 Verifikation

Nach Installation prüfen:

```powershell
# PowerShell Version prüfen
pwsh --version
# Sollte zeigen: PowerShell 7.4.x oder höher

# Test: pwsh starten
pwsh

# In pwsh Session
$PSVersionTable
```

**Erwartete Ausgabe:**

```
Name                           Value
----                           -----
PSVersion                      7.4.6
PSEdition                      Core
GitCommitId                    7.4.6
OS                             Microsoft Windows 10.0.xxxxx
Platform                       Win32NT
PSCompatibleVersions           {1.0, 2.0, 3.0, 4.0…}
PSRemotingProtocolVersion      2.3
SerializationVersion           1.1.0.1
WSManStackVersion              3.0
```

---

## 📝 Nach Installation

### 1. Environment Setup

```powershell
# PowerShell Profile erstellen (falls nicht vorhanden)
pwsh -Command "New-Item -ItemType File -Path $PROFILE -Force"

# Nützliche Aliases hinzufügen
pwsh -Command @"
# MyDispatch Shortcuts
Set-Alias -Name dev -Value 'pnpm dev'
Set-Alias -Name build -Value 'pnpm build'
Set-Alias -Name lint -Value 'pnpm lint'
"@ | Out-File -Append $PROFILE
```

### 2. VS Code Integration

VS Code auf PowerShell 7+ umstellen:

```json
// settings.json
{
  "terminal.integrated.defaultProfile.windows": "PowerShell",
  "terminal.integrated.profiles.windows": {
    "PowerShell": {
      "source": "PowerShell",
      "icon": "terminal-powershell"
    }
  }
}
```

### 3. Git Bash Alternative

Falls PowerShell 7+ nicht installiert werden kann:

```bash
# Git Bash verwenden für Scripts
bash scripts/setup-automation.sh
bash scripts/deploy.sh
```

---

## 🚀 Vorteile von PowerShell 7+

✅ **Cross-Platform**: Läuft auf Windows, Linux, macOS
✅ **Modern**: Unterstützt neueste .NET Features
✅ **Schneller**: Bessere Performance als Windows PowerShell
✅ **Kompatibel**: Kann Windows PowerShell 5.1 Scripts ausführen
✅ **CI/CD Ready**: Identisches Verhalten wie in GitHub Actions

---

## 🔄 Migration Checklist

Nach PowerShell 7+ Installation:

- [ ] PowerShell 7+ Version verifiziert
- [ ] VS Code Terminal auf pwsh umgestellt
- [ ] Profile konfiguriert ($PROFILE)
- [ ] Alle Scripts mit pwsh getestet
- [ ] Git-Operationen mit pwsh getestet
- [ ] CI/CD Scripts lokal ausgeführt

---

## 🛠️ Workaround (Temporär)

Falls PowerShell 7+ NICHT installiert werden kann:

### Für Git-Operationen

```cmd
REM Statt pwsh Git Bash oder CMD verwenden
git status
git add .
git commit -m "message"
git push origin main
```

### Für Node Scripts

```cmd
REM Direkt mit Node ausführen
node scripts/cicd/validate-system.mjs
node scripts/setup.js
```

### Für pnpm Commands

```cmd
REM pnpm funktioniert unabhängig von PowerShell Version
pnpm dev
pnpm build
pnpm lint
pnpm test:e2e
```

---

## 📊 Status Check

**IST-Zustand:**

```
PowerShell Version: 5.1 (Windows PowerShell)
pwsh verfügbar: ❌ NEIN
Auswirkung: Eingeschränkte Script-Kompatibilität
```

**SOLL-Zustand:**

```
PowerShell Version: 7.4+ (PowerShell Core)
pwsh verfügbar: ✅ JA
Auswirkung: Volle Script-Kompatibilität
```

**Priorität:** HOCH (für optimalen Development Workflow)
**Blocking:** NEIN (Workarounds verfügbar)

---

## 🔗 Links

- **Download:** https://aka.ms/powershell
- **Dokumentation:** https://learn.microsoft.com/powershell/
- **GitHub:** https://github.com/PowerShell/PowerShell
- **Release Notes:** https://github.com/PowerShell/PowerShell/releases

---

**Nächster Schritt:** PowerShell 7+ installieren und alle Scripts mit `pwsh` testen.

---

_Generiert: 09.12.2025 | MyDispatch System Setup_
