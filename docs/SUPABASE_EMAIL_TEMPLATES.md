# Supabase E-Mail Templates für MyDispatch

Diese Dokumentation enthält alle E-Mail-Templates, die in Supabase Auth konfiguriert werden müssen.

## Konfiguration

**Dashboard-URL:** https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/auth/templates

---

## 1. Confirm Sign Up (E-Mail bestätigen)

**Subject:** `E-Mail Bestätigung - MyDispatch`

```html
<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>E-Mail Bestätigung MyDispatch</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background-color: #f1f5f9;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        -webkit-font-smoothing: antialiased;
        color: #334155;
      }
      table {
        border-spacing: 0;
        border-collapse: collapse;
      }
      td {
        padding: 0;
      }
      img {
        border: 0;
        display: block;
      }
      a {
        color: #2563eb;
        text-decoration: none;
      }
      .wrapper {
        width: 100%;
        table-layout: fixed;
        background-color: #f1f5f9;
        padding-bottom: 60px;
      }
      .main-content {
        background-color: #ffffff;
        margin: 0 auto;
        width: 100%;
        max-width: 580px;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        border: 1px solid #e2e8f0;
      }
      .header-section {
        padding: 45px 0 20px 0;
        text-align: center;
        background-color: #ffffff;
      }
      .logo-img {
        width: 200px;
        height: auto;
        margin: 0 auto;
      }
      .content-box {
        padding: 20px 40px 50px 40px;
      }
      .headline {
        color: #0f172a;
        font-size: 26px;
        font-weight: 800;
        margin: 0 0 20px 0;
        letter-spacing: -0.5px;
        text-align: center;
        line-height: 1.3;
      }
      .body-text {
        color: #475569;
        font-size: 16px;
        line-height: 1.6;
        margin: 0 0 20px 0;
        text-align: left;
      }
      .btn-container {
        text-align: center;
        margin: 35px 0;
      }
      .btn-primary {
        background-color: #1e293b;
        color: #ffffff !important;
        padding: 16px 40px;
        border-radius: 8px;
        font-weight: 700;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      }
      .footer {
        background-color: #f8fafc;
        padding: 35px 40px;
        border-top: 1px solid #e2e8f0;
        text-align: left;
      }
      .footer-text {
        font-size: 12px;
        color: #94a3b8;
        line-height: 1.6;
        margin-bottom: 12px;
      }
      .footer-heading {
        font-size: 11px;
        color: #64748b;
        font-weight: 800;
        text-transform: uppercase;
        margin-bottom: 5px;
        letter-spacing: 0.5px;
      }
      .legal-divider {
        border-top: 1px solid #cbd5e1;
        margin: 20px 0;
        opacity: 0.5;
      }
      @media screen and (max-width: 600px) {
        .main-content {
          width: 100% !important;
          border-radius: 0;
        }
        .content-box {
          padding: 30px 20px !important;
        }
        .footer {
          padding: 30px 20px !important;
        }
        .headline {
          font-size: 22px !important;
        }
        .logo-img {
          width: 160px !important;
        }
      }
    </style>
  </head>
  <body>
    <div
      style="display:none;font-size:1px;color:#333333;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;"
    >
      Bitte bestätige deine Registrierung bei MyDispatch.
    </div>

    <center class="wrapper">
      <table class="main-content" width="100%" role="presentation">
        <tr>
          <td class="header-section">
            <a href="https://www.my-dispatch.de" target="_blank">
              <img
                src="https://ykfufejycdgwonrlbhzn.supabase.co/storage/v1/object/public/MyDispatch%203%20D%20Logo/mydispatch-3d-logo.png"
                alt="MyDispatch Logo"
                class="logo-img"
                width="200"
              />
            </a>
          </td>
        </tr>

        <tr>
          <td class="content-box">
            <h1 class="headline">Willkommen an Bord!</h1>
            <p class="body-text">Hallo,</p>
            <p class="body-text">
              vielen Dank für deine Registrierung bei <strong>MyDispatch</strong>.
            </p>
            <p class="body-text">
              Deine moderne Cloud-Software für Taxi, Mietwagen & Chauffeur ist startklar. Um deine
              Flotte sicher zu verwalten, bestätige bitte kurz, dass diese E-Mail-Adresse dir
              gehört.
            </p>

            <div class="btn-container">
              <a href="{{ .ConfirmationURL }}" class="btn-primary" target="_blank"
                >E-Mail jetzt bestätigen</a
              >
            </div>

            <p
              class="body-text"
              style="font-size: 13px; margin-top: 30px; color: #64748b; text-align: center;"
            >
              Funktioniert der Button nicht? Kopiere diesen Link:<br />
              <a href="{{ .ConfirmationURL }}" style="color: #3b82f6; word-break: break-all;"
                >{{ .ConfirmationURL }}</a
              >
            </p>
          </td>
        </tr>

        <tr>
          <td class="footer">
            <p class="footer-text" style="margin-bottom: 25px;">
              Du erhältst diese E-Mail, weil du dich bei MyDispatch registriert hast. Wenn dies ein
              Fehler war, kannst du diese Nachricht ignorieren.
            </p>
            <table width="100%" role="presentation">
              <tr>
                <td valign="top" width="50%" style="padding-right: 15px;">
                  <p class="footer-heading">Anbieter</p>
                  <p class="footer-text">
                    RideHub Solutions (Einzelunternehmen)<br />
                    Inhaber: Ibrahim SIMSEK<br />
                    Ensbachmühle 4<br />
                    94571 Schaufling, DE
                  </p>
                </td>
                <td valign="top" width="50%">
                  <p class="footer-heading">Kontakt</p>
                  <p class="footer-text">
                    Tel: +49 170 8004423<br />
                    <a href="mailto:info@my-dispatch.de" style="color:#64748b;"
                      >info@my-dispatch.de</a
                    ><br />
                    <a href="https://www.my-dispatch.de" style="color:#64748b;"
                      >www.my-dispatch.de</a
                    >
                  </p>
                </td>
              </tr>
            </table>
            <div class="legal-divider"></div>
            <p class="footer-text" style="margin:0; font-size: 11px;">
              Verantwortlich i.S.d. § 55 Abs. 2 RStV: Ibrahim SIMSEK<br />
              © 2025 RideHub Solutions. Alle Rechte vorbehalten.
            </p>
          </td>
        </tr>
      </table>
    </center>
  </body>
</html>
```

---

## 2. Invite User (Benutzer einladen)

**Subject:** `Team-Einladung - MyDispatch`

```html
<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Team-Einladung MyDispatch</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background-color: #f1f5f9;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        -webkit-font-smoothing: antialiased;
        color: #334155;
      }
      table {
        border-spacing: 0;
        border-collapse: collapse;
      }
      td {
        padding: 0;
      }
      img {
        border: 0;
        display: block;
      }
      a {
        color: #2563eb;
        text-decoration: none;
      }
      .wrapper {
        width: 100%;
        table-layout: fixed;
        background-color: #f1f5f9;
        padding-bottom: 60px;
      }
      .main-content {
        background-color: #ffffff;
        margin: 0 auto;
        width: 100%;
        max-width: 580px;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        border: 1px solid #e2e8f0;
      }
      .header-section {
        padding: 45px 0 20px 0;
        text-align: center;
        background-color: #ffffff;
      }
      .logo-img {
        width: 200px;
        height: auto;
        margin: 0 auto;
      }
      .content-box {
        padding: 20px 40px 50px 40px;
      }
      .headline {
        color: #0f172a;
        font-size: 26px;
        font-weight: 800;
        margin: 0 0 20px 0;
        letter-spacing: -0.5px;
        text-align: center;
        line-height: 1.3;
      }
      .body-text {
        color: #475569;
        font-size: 16px;
        line-height: 1.6;
        margin: 0 0 20px 0;
        text-align: left;
      }
      .btn-container {
        text-align: center;
        margin: 35px 0;
      }
      .btn-primary {
        background-color: #1e293b;
        color: #ffffff !important;
        padding: 16px 40px;
        border-radius: 8px;
        font-weight: 700;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      }
      .footer {
        background-color: #f8fafc;
        padding: 35px 40px;
        border-top: 1px solid #e2e8f0;
        text-align: left;
      }
      .footer-text {
        font-size: 12px;
        color: #94a3b8;
        line-height: 1.6;
        margin-bottom: 12px;
      }
      .footer-heading {
        font-size: 11px;
        color: #64748b;
        font-weight: 800;
        text-transform: uppercase;
        margin-bottom: 5px;
        letter-spacing: 0.5px;
      }
      .legal-divider {
        border-top: 1px solid #cbd5e1;
        margin: 20px 0;
        opacity: 0.5;
      }
    </style>
  </head>
  <body>
    <div
      style="display:none;font-size:1px;color:#333333;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;"
    >
      Sie wurden zu einem Team bei MyDispatch eingeladen.
    </div>

    <center class="wrapper">
      <table class="main-content" width="100%" role="presentation">
        <tr>
          <td class="header-section">
            <a href="https://www.my-dispatch.de" target="_blank">
              <img
                src="https://ykfufejycdgwonrlbhzn.supabase.co/storage/v1/object/public/MyDispatch%203%20D%20Logo/mydispatch-3d-logo.png"
                alt="MyDispatch Logo"
                class="logo-img"
                width="200"
              />
            </a>
          </td>
        </tr>

        <tr>
          <td class="content-box">
            <h1 class="headline">Sie wurden eingeladen!</h1>
            <p class="body-text">Hallo,</p>
            <p class="body-text">
              Sie wurden eingeladen, einem Team bei <strong>MyDispatch</strong> beizutreten.
            </p>
            <p class="body-text">
              Klicken Sie auf den Button unten, um die Einladung anzunehmen und Ihr Konto zu
              erstellen.
            </p>

            <div class="btn-container">
              <a href="{{ .ConfirmationURL }}" class="btn-primary" target="_blank"
                >Einladung annehmen</a
              >
            </div>

            <p
              class="body-text"
              style="font-size: 13px; margin-top: 30px; color: #64748b; text-align: center;"
            >
              Funktioniert der Button nicht? Kopiere diesen Link:<br />
              <a href="{{ .ConfirmationURL }}" style="color: #3b82f6; word-break: break-all;"
                >{{ .ConfirmationURL }}</a
              >
            </p>
          </td>
        </tr>

        <tr>
          <td class="footer">
            <p class="footer-text" style="margin-bottom: 25px;">
              Sie erhalten diese E-Mail, weil Sie zu einem Team bei MyDispatch eingeladen wurden.
              Wenn Sie diese Einladung nicht erwartet haben, können Sie diese E-Mail ignorieren.
            </p>
            <table width="100%" role="presentation">
              <tr>
                <td valign="top" width="50%" style="padding-right: 15px;">
                  <p class="footer-heading">Anbieter</p>
                  <p class="footer-text">
                    RideHub Solutions<br />Inhaber: Ibrahim SIMSEK<br />Ensbachmühle 4<br />94571
                    Schaufling, DE
                  </p>
                </td>
                <td valign="top" width="50%">
                  <p class="footer-heading">Kontakt</p>
                  <p class="footer-text">
                    Tel: +49 170 8004423<br /><a
                      href="mailto:info@my-dispatch.de"
                      style="color:#64748b;"
                      >info@my-dispatch.de</a
                    >
                  </p>
                </td>
              </tr>
            </table>
            <div class="legal-divider"></div>
            <p class="footer-text" style="margin:0; font-size: 11px;">
              © 2025 RideHub Solutions. Alle Rechte vorbehalten.
            </p>
          </td>
        </tr>
      </table>
    </center>
  </body>
</html>
```

---

## 3. Magic Link

**Subject:** `Ihr Login-Link - MyDispatch`

```html
<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Magic Link MyDispatch</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background-color: #f1f5f9;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        color: #334155;
      }
      .wrapper {
        width: 100%;
        table-layout: fixed;
        background-color: #f1f5f9;
        padding-bottom: 60px;
      }
      .main-content {
        background-color: #ffffff;
        margin: 0 auto;
        width: 100%;
        max-width: 580px;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        border: 1px solid #e2e8f0;
      }
      .header-section {
        padding: 45px 0 20px 0;
        text-align: center;
      }
      .logo-img {
        width: 200px;
        height: auto;
        margin: 0 auto;
      }
      .content-box {
        padding: 20px 40px 50px 40px;
      }
      .headline {
        color: #0f172a;
        font-size: 26px;
        font-weight: 800;
        margin: 0 0 20px 0;
        text-align: center;
      }
      .body-text {
        color: #475569;
        font-size: 16px;
        line-height: 1.6;
        margin: 0 0 20px 0;
      }
      .btn-container {
        text-align: center;
        margin: 35px 0;
      }
      .btn-primary {
        background-color: #1e293b;
        color: #ffffff !important;
        padding: 16px 40px;
        border-radius: 8px;
        font-weight: 700;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
      }
      .otp-code {
        background-color: #f1f5f9;
        padding: 20px;
        border-radius: 8px;
        font-size: 32px;
        font-weight: 800;
        letter-spacing: 8px;
        text-align: center;
        color: #0f172a;
        font-family: monospace;
      }
      .footer {
        background-color: #f8fafc;
        padding: 35px 40px;
        border-top: 1px solid #e2e8f0;
      }
      .footer-text {
        font-size: 12px;
        color: #94a3b8;
        line-height: 1.6;
        margin-bottom: 12px;
      }
    </style>
  </head>
  <body>
    <center class="wrapper">
      <table class="main-content" width="100%" role="presentation">
        <tr>
          <td class="header-section">
            <a href="https://www.my-dispatch.de" target="_blank">
              <img
                src="https://ykfufejycdgwonrlbhzn.supabase.co/storage/v1/object/public/MyDispatch%203%20D%20Logo/mydispatch-3d-logo.png"
                alt="MyDispatch Logo"
                class="logo-img"
                width="200"
              />
            </a>
          </td>
        </tr>

        <tr>
          <td class="content-box">
            <h1 class="headline">Ihr Login-Link</h1>
            <p class="body-text">Hallo,</p>
            <p class="body-text">
              Klicken Sie auf den Button unten, um sich bei MyDispatch anzumelden:
            </p>

            <div class="btn-container">
              <a href="{{ .ConfirmationURL }}" class="btn-primary" target="_blank"
                >Jetzt anmelden</a
              >
            </div>

            <p class="body-text" style="text-align: center; margin-top: 30px;">
              Oder verwenden Sie diesen Code:
            </p>
            <div class="otp-code">{{ .Token }}</div>

            <p
              class="body-text"
              style="font-size: 13px; margin-top: 30px; color: #64748b; text-align: center;"
            >
              Dieser Link ist 60 Minuten gültig.
            </p>
          </td>
        </tr>

        <tr>
          <td class="footer">
            <p class="footer-text">
              Wenn Sie diese Anmeldung nicht angefordert haben, ignorieren Sie diese E-Mail.
            </p>
            <p class="footer-text" style="margin:0; font-size: 11px;">
              © 2025 RideHub Solutions. Alle Rechte vorbehalten.
            </p>
          </td>
        </tr>
      </table>
    </center>
  </body>
</html>
```

---

## 4. Change Email Address (E-Mail ändern)

**Subject:** `E-Mail-Änderung bestätigen - MyDispatch`

```html
<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>E-Mail ändern MyDispatch</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background-color: #f1f5f9;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        color: #334155;
      }
      .wrapper {
        width: 100%;
        table-layout: fixed;
        background-color: #f1f5f9;
        padding-bottom: 60px;
      }
      .main-content {
        background-color: #ffffff;
        margin: 0 auto;
        width: 100%;
        max-width: 580px;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        border: 1px solid #e2e8f0;
      }
      .header-section {
        padding: 45px 0 20px 0;
        text-align: center;
      }
      .logo-img {
        width: 200px;
        height: auto;
        margin: 0 auto;
      }
      .content-box {
        padding: 20px 40px 50px 40px;
      }
      .headline {
        color: #0f172a;
        font-size: 26px;
        font-weight: 800;
        margin: 0 0 20px 0;
        text-align: center;
      }
      .body-text {
        color: #475569;
        font-size: 16px;
        line-height: 1.6;
        margin: 0 0 20px 0;
      }
      .btn-container {
        text-align: center;
        margin: 35px 0;
      }
      .btn-primary {
        background-color: #1e293b;
        color: #ffffff !important;
        padding: 16px 40px;
        border-radius: 8px;
        font-weight: 700;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
      }
      .warning-box {
        background-color: #fef3c7;
        border: 1px solid #f59e0b;
        border-radius: 8px;
        padding: 16px;
        margin: 20px 0;
      }
      .warning-text {
        color: #92400e;
        font-size: 14px;
        margin: 0;
      }
      .footer {
        background-color: #f8fafc;
        padding: 35px 40px;
        border-top: 1px solid #e2e8f0;
      }
      .footer-text {
        font-size: 12px;
        color: #94a3b8;
        line-height: 1.6;
        margin-bottom: 12px;
      }
    </style>
  </head>
  <body>
    <center class="wrapper">
      <table class="main-content" width="100%" role="presentation">
        <tr>
          <td class="header-section">
            <a href="https://www.my-dispatch.de" target="_blank">
              <img
                src="https://ykfufejycdgwonrlbhzn.supabase.co/storage/v1/object/public/MyDispatch%203%20D%20Logo/mydispatch-3d-logo.png"
                alt="MyDispatch Logo"
                class="logo-img"
                width="200"
              />
            </a>
          </td>
        </tr>

        <tr>
          <td class="content-box">
            <h1 class="headline">E-Mail-Änderung bestätigen</h1>
            <p class="body-text">Hallo,</p>
            <p class="body-text">
              Sie haben eine Änderung Ihrer E-Mail-Adresse auf
              <strong>{{ .NewEmail }}</strong> angefordert.
            </p>
            <p class="body-text">
              Klicken Sie auf den Button unten, um die Änderung zu bestätigen:
            </p>

            <div class="btn-container">
              <a href="{{ .ConfirmationURL }}" class="btn-primary" target="_blank"
                >E-Mail-Änderung bestätigen</a
              >
            </div>

            <div class="warning-box">
              <p class="warning-text">
                <strong>Wichtig:</strong> Wenn Sie diese Änderung nicht angefordert haben,
                ignorieren Sie diese E-Mail und ändern Sie Ihr Passwort aus Sicherheitsgründen.
              </p>
            </div>
          </td>
        </tr>

        <tr>
          <td class="footer">
            <p class="footer-text">Diese E-Mail wurde an {{ .Email }} gesendet.</p>
            <p class="footer-text" style="margin:0; font-size: 11px;">
              © 2025 RideHub Solutions. Alle Rechte vorbehalten.
            </p>
          </td>
        </tr>
      </table>
    </center>
  </body>
</html>
```

---

## 5. Reset Password (Passwort zurücksetzen)

**Subject:** `Passwort zurücksetzen - MyDispatch`

```html
<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Passwort zurücksetzen MyDispatch</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background-color: #f1f5f9;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        color: #334155;
      }
      .wrapper {
        width: 100%;
        table-layout: fixed;
        background-color: #f1f5f9;
        padding-bottom: 60px;
      }
      .main-content {
        background-color: #ffffff;
        margin: 0 auto;
        width: 100%;
        max-width: 580px;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        border: 1px solid #e2e8f0;
      }
      .header-section {
        padding: 45px 0 20px 0;
        text-align: center;
      }
      .logo-img {
        width: 200px;
        height: auto;
        margin: 0 auto;
      }
      .content-box {
        padding: 20px 40px 50px 40px;
      }
      .headline {
        color: #0f172a;
        font-size: 26px;
        font-weight: 800;
        margin: 0 0 20px 0;
        text-align: center;
      }
      .body-text {
        color: #475569;
        font-size: 16px;
        line-height: 1.6;
        margin: 0 0 20px 0;
      }
      .btn-container {
        text-align: center;
        margin: 35px 0;
      }
      .btn-primary {
        background-color: #1e293b;
        color: #ffffff !important;
        padding: 16px 40px;
        border-radius: 8px;
        font-weight: 700;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
      }
      .security-box {
        background-color: #fef2f2;
        border: 1px solid #ef4444;
        border-radius: 8px;
        padding: 16px;
        margin: 20px 0;
      }
      .security-text {
        color: #991b1b;
        font-size: 14px;
        margin: 0;
      }
      .footer {
        background-color: #f8fafc;
        padding: 35px 40px;
        border-top: 1px solid #e2e8f0;
      }
      .footer-text {
        font-size: 12px;
        color: #94a3b8;
        line-height: 1.6;
        margin-bottom: 12px;
      }
    </style>
  </head>
  <body>
    <center class="wrapper">
      <table class="main-content" width="100%" role="presentation">
        <tr>
          <td class="header-section">
            <a href="https://www.my-dispatch.de" target="_blank">
              <img
                src="https://ykfufejycdgwonrlbhzn.supabase.co/storage/v1/object/public/MyDispatch%203%20D%20Logo/mydispatch-3d-logo.png"
                alt="MyDispatch Logo"
                class="logo-img"
                width="200"
              />
            </a>
          </td>
        </tr>

        <tr>
          <td class="content-box">
            <h1 class="headline">Passwort zurücksetzen</h1>
            <p class="body-text">Hallo,</p>
            <p class="body-text">
              Sie haben eine Anfrage zum Zurücksetzen Ihres Passworts bei MyDispatch gestellt.
            </p>
            <p class="body-text">
              Klicken Sie auf den Button unten, um ein neues Passwort festzulegen:
            </p>

            <div class="btn-container">
              <a href="{{ .ConfirmationURL }}" class="btn-primary" target="_blank"
                >Passwort zurücksetzen</a
              >
            </div>

            <p
              class="body-text"
              style="font-size: 13px; margin-top: 30px; color: #64748b; text-align: center;"
            >
              Dieser Link ist 60 Minuten gültig.
            </p>

            <div class="security-box">
              <p class="security-text">
                <strong>Sicherheitshinweis:</strong> Wenn Sie diese Anfrage nicht gestellt haben,
                ignorieren Sie diese E-Mail. Ihr Passwort bleibt unverändert.
              </p>
            </div>
          </td>
        </tr>

        <tr>
          <td class="footer">
            <p class="footer-text">Diese E-Mail wurde an {{ .Email }} gesendet.</p>
            <p class="footer-text" style="margin:0; font-size: 11px;">
              © 2025 RideHub Solutions. Alle Rechte vorbehalten.
            </p>
          </td>
        </tr>
      </table>
    </center>
  </body>
</html>
```

---

## 6. Reauthentication (Erneute Authentifizierung)

**Subject:** `Sicherheitscode - MyDispatch`

```html
<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sicherheitscode MyDispatch</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background-color: #f1f5f9;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        color: #334155;
      }
      .wrapper {
        width: 100%;
        table-layout: fixed;
        background-color: #f1f5f9;
        padding-bottom: 60px;
      }
      .main-content {
        background-color: #ffffff;
        margin: 0 auto;
        width: 100%;
        max-width: 580px;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        border: 1px solid #e2e8f0;
      }
      .header-section {
        padding: 45px 0 20px 0;
        text-align: center;
      }
      .logo-img {
        width: 200px;
        height: auto;
        margin: 0 auto;
      }
      .content-box {
        padding: 20px 40px 50px 40px;
      }
      .headline {
        color: #0f172a;
        font-size: 26px;
        font-weight: 800;
        margin: 0 0 20px 0;
        text-align: center;
      }
      .body-text {
        color: #475569;
        font-size: 16px;
        line-height: 1.6;
        margin: 0 0 20px 0;
      }
      .otp-code {
        background-color: #f1f5f9;
        padding: 24px;
        border-radius: 8px;
        font-size: 36px;
        font-weight: 800;
        letter-spacing: 10px;
        text-align: center;
        color: #0f172a;
        font-family: monospace;
        margin: 30px 0;
      }
      .footer {
        background-color: #f8fafc;
        padding: 35px 40px;
        border-top: 1px solid #e2e8f0;
      }
      .footer-text {
        font-size: 12px;
        color: #94a3b8;
        line-height: 1.6;
        margin-bottom: 12px;
      }
    </style>
  </head>
  <body>
    <center class="wrapper">
      <table class="main-content" width="100%" role="presentation">
        <tr>
          <td class="header-section">
            <a href="https://www.my-dispatch.de" target="_blank">
              <img
                src="https://ykfufejycdgwonrlbhzn.supabase.co/storage/v1/object/public/MyDispatch%203%20D%20Logo/mydispatch-3d-logo.png"
                alt="MyDispatch Logo"
                class="logo-img"
                width="200"
              />
            </a>
          </td>
        </tr>

        <tr>
          <td class="content-box">
            <h1 class="headline">Sicherheitscode</h1>
            <p class="body-text">Hallo,</p>
            <p class="body-text">
              Sie haben eine sicherheitsrelevante Aktion angefordert. Verwenden Sie den folgenden
              Code zur Bestätigung:
            </p>

            <div class="otp-code">{{ .Token }}</div>

            <p class="body-text" style="font-size: 13px; color: #64748b; text-align: center;">
              Dieser Code ist 10 Minuten gültig. Geben Sie diesen nicht an andere weiter.
            </p>
          </td>
        </tr>

        <tr>
          <td class="footer">
            <p class="footer-text">
              Wenn Sie diese Aktion nicht angefordert haben, ändern Sie bitte umgehend Ihr Passwort.
            </p>
            <p class="footer-text" style="margin:0; font-size: 11px;">
              © 2025 RideHub Solutions. Alle Rechte vorbehalten.
            </p>
          </td>
        </tr>
      </table>
    </center>
  </body>
</html>
```

---

## 7. Password Changed (Passwort geändert - Security)

**Subject:** `Passwort geändert - MyDispatch`

```html
<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Passwort geändert MyDispatch</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background-color: #f1f5f9;
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        color: #334155;
      }
      .wrapper {
        width: 100%;
        table-layout: fixed;
        background-color: #f1f5f9;
        padding-bottom: 60px;
      }
      .main-content {
        background-color: #ffffff;
        margin: 0 auto;
        width: 100%;
        max-width: 580px;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        border: 1px solid #e2e8f0;
      }
      .header-section {
        padding: 45px 0 20px 0;
        text-align: center;
      }
      .logo-img {
        width: 200px;
        height: auto;
        margin: 0 auto;
      }
      .content-box {
        padding: 20px 40px 50px 40px;
      }
      .headline {
        color: #0f172a;
        font-size: 26px;
        font-weight: 800;
        margin: 0 0 20px 0;
        text-align: center;
      }
      .body-text {
        color: #475569;
        font-size: 16px;
        line-height: 1.6;
        margin: 0 0 20px 0;
      }
      .success-box {
        background-color: #dcfce7;
        border: 1px solid #22c55e;
        border-radius: 8px;
        padding: 16px;
        margin: 20px 0;
        text-align: center;
      }
      .success-icon {
        font-size: 48px;
        margin-bottom: 10px;
      }
      .warning-box {
        background-color: #fef2f2;
        border: 1px solid #ef4444;
        border-radius: 8px;
        padding: 16px;
        margin: 20px 0;
      }
      .warning-text {
        color: #991b1b;
        font-size: 14px;
        margin: 0;
      }
      .footer {
        background-color: #f8fafc;
        padding: 35px 40px;
        border-top: 1px solid #e2e8f0;
      }
      .footer-text {
        font-size: 12px;
        color: #94a3b8;
        line-height: 1.6;
        margin-bottom: 12px;
      }
    </style>
  </head>
  <body>
    <center class="wrapper">
      <table class="main-content" width="100%" role="presentation">
        <tr>
          <td class="header-section">
            <a href="https://www.my-dispatch.de" target="_blank">
              <img
                src="https://ykfufejycdgwonrlbhzn.supabase.co/storage/v1/object/public/MyDispatch%203%20D%20Logo/mydispatch-3d-logo.png"
                alt="MyDispatch Logo"
                class="logo-img"
                width="200"
              />
            </a>
          </td>
        </tr>

        <tr>
          <td class="content-box">
            <h1 class="headline">Passwort wurde geändert</h1>

            <div class="success-box">
              <div class="success-icon">✓</div>
              <p style="color: #166534; margin: 0; font-weight: 600;">
                Ihr Passwort wurde erfolgreich geändert.
              </p>
            </div>

            <p class="body-text">Hallo,</p>
            <p class="body-text">Das Passwort für Ihr MyDispatch-Konto wurde soeben geändert.</p>

            <div class="warning-box">
              <p class="warning-text">
                <strong>Waren Sie das nicht?</strong><br />Wenn Sie diese Änderung nicht vorgenommen
                haben, kontaktieren Sie uns bitte umgehend unter
                <a href="mailto:support@my-dispatch.de" style="color:#991b1b;"
                  >support@my-dispatch.de</a
                >
              </p>
            </div>
          </td>
        </tr>

        <tr>
          <td class="footer">
            <p class="footer-text">
              Diese Sicherheitsbenachrichtigung wurde an {{ .Email }} gesendet.
            </p>
            <p class="footer-text" style="margin:0; font-size: 11px;">
              © 2025 RideHub Solutions. Alle Rechte vorbehalten.
            </p>
          </td>
        </tr>
      </table>
    </center>
  </body>
</html>
```

---

## Konfigurationsanleitung

### Schritt 1: Dashboard öffnen

Gehen Sie zu: https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/auth/templates

### Schritt 2: Templates einfügen

1. Klicken Sie auf das jeweilige Template (z.B. "Confirm sign up")
2. Ändern Sie den **Subject** (Betreff)
3. Fügen Sie den HTML-Code in das **Body**-Feld ein
4. Klicken Sie auf **Save**

### Schritt 3: Testen

Testen Sie jedes Template, indem Sie die entsprechende Aktion ausführen (z.B. Registrierung, Passwort zurücksetzen).

---

## Wichtige Variablen

| Variable                 | Beschreibung                      |
| ------------------------ | --------------------------------- |
| `{{ .ConfirmationURL }}` | Der Bestätigungslink              |
| `{{ .Token }}`           | 6-stelliger OTP-Code              |
| `{{ .Email }}`           | E-Mail-Adresse des Benutzers      |
| `{{ .NewEmail }}`        | Neue E-Mail (bei E-Mail-Änderung) |
| `{{ .SiteURL }}`         | Ihre Website-URL                  |

---

_Erstellt am 07.12.2025 für MyDispatch v2.0_
