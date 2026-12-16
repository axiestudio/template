# Sierra Chart — site + account context

Gathered 2026-12-16 from the live site in headed Chrome (`tools/browser`,
session `corbi-browser`, one reused tab). Evidence: snapshot + screenshot
`shots/account-control-panel.png`.

## Account (verified signed in)

- Login: home page login form, `SC Account Name` = `Stefan Miranda` (name +
  password) → header shows `[Stefan Miranda]` and a `Logout` button.
- Account Name: Stefan Miranda
- Email: stefanjohnmiranda3@gmail.com
- Account created: 2026-12-16
- Current Service Package: **Trial Package**
- Usage time ending: **2027-01-06 23:59:59 UTC** (22 days left on 2026-12-16)
- Renewal package: none set (needs "Change Package or Set Service Package For Renewal")
- Allowed systems: 0 of 2 in use
- Services surplus: 0.00 USD
- Last Login: "No Login Detected." (fresh account)
- Verified trading accounts: none
- Web Trading Panel: enabled

## Site map (top nav)

- **Main** — Home, Software Download, What Is New, Features, Data/Trade
  Services, User Image Gallery, Additional Files, About Us, Other Websites
- **Documentation** — Table of Contents, FAQ, Setup Instructions, Data/Trade
  Services, Video Library, What Is New, Developing for Sierra Chart, Services
  for Brokers
- **Getting Started** — Setup Instructions, Software Download, Data/Trade
  Services, What Is Included in Free Trial, Understanding Real-time Futures Data
- **Account Management** — Create Account (`RegisterStep1.php`), Account
  Control Panel (`UserControlPanel.php`), Make a Payment, Activate Services,
  License and Purchase Info, Pricing, Account Password Reset
- **Support** — Contact, Support Board, Self-Help/Account Support Tickets,
  Data/Trade Services, Software Download, Account Control Panel, Study and
  System Programmers, Custom Studies Store/List

## Account Control Panel (`/UserControlPanel.php`)

Sections: Account Panel, Services and Payments, Exchanges, Support.
Key pages:

- Activate Services — `/UserControlPanel.php?page=ServicesActivation`
- Make a payment — `/UserControlPanel.php?page=AddAccountCredit`
- Study store — `/UserControlPanel.php?page=StudyStore`
- Password reset — `/PasswordReset.php`

## Service packages (price shown when activating)

| Package | Monthly | 3 mo (15%) | 6 mo (25%) | 12 mo (35%) |
| --- | --- | --- | --- | --- |
| 3 – Base Standard | 26 USD | 66.30 | 117.00 | 202.80 |
| 5 – Base Advanced | 36 USD | 91.80 | 162.00 | 280.80 |
| 10 – Integrated Standard | 36 USD | 91.80 | 162.00 | 280.80 |
| 11 – Integrated Advanced | 46 USD | 117.30 | 207.00 | 358.80 |
| 12 – Integrated Advanced MBO | 56 USD | 142.80 | 252.00 | 436.80 |

## Data feeds (Denali Exchange Data Feed)

Service packages support activating Denali exchanges. Exchange slots visible in
the account:

- US Equities Consolidated Tape (NYSE, NASDAQ, AMEX)
- NASDAQ TotalView (market depth)
- CME / CBOT / NYMEX / COMEX

Each needs: (1) exchange agreements signed, (2) exchange activated. On this
account every exchange shows `[ ! ] [Todo]` for both — nothing is active yet.

## Software

- Current build on the setup page: **Sierra Chart 2992 (December 13, 2026)**.
- Setup flow documented in 5 steps: Download → Create Account → Data/Trade
  Services → Getting Started Tutorial → Activate Service Package after trial.

## What you can download

- **Sierra Chart 64-bit installer** (current 2992, Dec 13 2026):
  `https://download2.sierrachart.com/downloads/SierraChartFileDownloader.exe`
  plus Mirror 1 (`download1.`) and Mirror 2 (`download3.`). 64-bit Windows;
  Mac/Linux users run it through Wine/Crossover or the Zip Installer.
- **Zip Installer** version list: `/index.php?page=doc/SCZipInstallerList.php`
- **Previous versions / installer list**: `/index.php?page=doc/SCInstallerList.php`
- **ARM build** for Apple M-series CPUs (section on the download page).
- **Additional Files** page (`doc/AdditionalFiles.php`): 46 `.StdyCollct`
  study collections and 6 `.Cht` chartbooks (e.g. Single Bar Volume
  Profiles w/ bid-ask, 60 Minute Trader, Ichimoku, Average of Daily Range).
  Save them into the Data Files Folder (Global Settings >> General Settings).
- Inside the app: historical daily/intraday data, Find Symbol, and the
  Denali/US Equities historical files are pulled by the program itself.

## Free trial (21 days, docs: helpdetails59.php + TrialAccountsAndActivations.php)

- **Software**: unrestricted access to all software functionality (full
  charting, studies, spreadsheets, replay, simulated trading).
- **Chart data load limits**: 186 days historical daily, 10 days intraday.
  Unlimited after paying for a service package.
- **Symbols**: only the `_Free_Trial_Symbols` list (File >> Find Symbol) —
  XAUUSD, YM?##/YM?##-CBOT, XBTUSD-BMEX, TICK-NYSE, EURUSD, AMZN-NQTV,
  MES?##/MES?##-CME, AAPL, BTCUSD_PERP_BINANCE,
  BTCUSDT_PERP_BINANCE, FDAX?##-EUREX. Other symbols stay blank.
- **Data included**: Sierra Chart delayed streaming exchange feed (CME/CBOT/
  COMEX/NYMEX, EUREX, CFE, NASDAQ TotalView, US Equities Consolidated Tape)
  — 10–15 min delay, market depth included except NASDAQ TotalView; plus
  real-time no-cost feeds: Crypto (Binance/Bitfinex/Deribit/Coinbase),
  Forex, FXCM CFDs, FX indices, Market Statistics; historical data and
  Replay for all listed exchanges.
- **Trading**: Simulated Futures Trading Service only. No external brokers
  (Interactive Brokers, CQG, Rithmic, etc.) on trial; those need a paid
  package.
- **Not in trial**: real-time exchange data via Denali (needs paid package
  + exchange fee), NASDAQ TotalView market depth, >10-day intraday history,
  symbols outside the free list, advanced support (trial support is limited
  to account/basic questions).
- Requires email verification to activate; paid usage time stacks on top of
  the 21 trial days.

## Can the data be pulled without the Sierra Chart app?

**No — not for CME/EUREX/NASDAQ/CBOE/US-equity data.** From the live docs:

- Data is received and stored only by the SC desktop app (Windows 64-bit; Mac/Linux
  via Wine/Crossover + Zip Installer). Local files are `.scid` intraday binary
  (`doc/IntradayDataFileFormat.html`), daily files, and market depth files
  (`doc/MarketDepthDataFileFormat.html`); the app can also export ASCII.
- SC has a **DTC Protocol Server** (open protocol, TCP/WebSocket, binary/JSON) but
  `doc/DTCServer.php` → Restrictions says: "It is not possible to access real-time or
  historical data from the CME Group of exchanges, EUREX, NASDAQ, CBOE, US equities
  data originating from UTP or CTA, from the DTC Protocol server. Requests are
  rejected in these cases." Connections are also limited to the local machine, and
  the Historical Price Data Server only serves data already downloaded by the app
  (one request per connection, port 11098).
- Denali real-time data requires one of the **Integrated** packages (10/11/12,
  from 36 USD/mo) + exchange fees; Base packages (26/36 USD) cannot use Denali.
  Non-professional CME fees (USD/mo): CME/CBOT/COMEX/NYMEX top-of-book 2.00,
  with market depth 13.50, full CME group with depth 40.50; professional/no-trading-
  account full CME group 145.00. EUREX EOBI 25, NASDAQ TotalView 17,
  US Equities Consolidated Tape 10, CFE top-of-book 10 / depth 12.
  Non-professional fees need a verified funded futures trading account.
- Trial data (delayed, restricted `_Free_Trial_Symbols`) is useless as a data source.

**Practical ways to get data without SC's UI**: run SC on a Windows VM/Wine as a
collector and read `.scid` files (documented binary format) with your own code; DTC
server only works for non-restricted feeds (Forex/CFD, crypto, market statistics).
For API-first CME/gold data the project already uses **Databento**
(`docs/2026-12-16-gold-data-download/`).

## Practical takeaways

- The account is 1 day old on a 22-day free trial; it has 0 service balance and
  no renewal package, so it will stop on 2027-01-06 unless a package is set.
- To get market data in the desktop app: sign the Denali exchange agreements and
  activate the exchanges first, then connect the app to the Denali feed
  (DTC protocol is the documented integration path).
