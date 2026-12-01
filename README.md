# LeetTrack

**A spaced-revision tracker for coding practice.**

LeetTrack remembers every coding question you solve and tells you when to revise it. Each day you get one short plan: the revisions that are due, plus new questions from the question sheet you follow.

- **Live website:** https://leettrack-web.onrender.com
- **API docs:** https://leettrack-api-2vvl.onrender.com/docs
- **Code:** https://github.com/Prabhjot5723/leettrack

> The free Render server sleeps when it is not used. The first request can take about a minute to wake it up.

| Dark mode | Light mode |
|---|---|
| ![Login page in dark mode](docs/images/login-dark.png) | ![Login page in light mode](docs/images/login-light.png) |

## Contents

1. [Why this project](#why-this-project)
2. [Features](#features)
3. [How the revision schedule works](#how-the-revision-schedule-works)
4. [Architecture](#architecture)
5. [Project structure](#project-structure)
6. [Run it on your computer](#run-it-on-your-computer)
7. [Tests](#tests)
8. [Configuration](#configuration)
9. [API overview](#api-overview)
10. [Where it is deployed](#where-it-is-deployed)
11. [Deploy on Render (main deployment)](#deploy-on-render-main-deployment)
12. [Deploy on AWS Academy Sandbox, step by step](#deploy-on-aws-academy-sandbox-step-by-step)
13. [Update a running AWS server](#update-a-running-aws-server)
14. [Problems and fixes](#problems-and-fixes)
15. [Themes](#themes)
16. [Limitations and future work](#limitations-and-future-work)
17. [Team](#team)

## Why this project

Solving a question once does not mean you have learned it. Most students forget old questions within weeks, because nothing tells them when to come back. Popular sheets say *what* to solve, but not *when* to revise. LeetTrack adds the missing schedule.

## Features

- **Accounts:** sign-up, login, change password, forgot and reset password. Passwords are hashed and sessions use JWT tokens.
- **Question sheets:** Striver A2Z (433 questions), Love Babbar (about 440), NeetCode 150, and a Starter 200 sheet. You can change sheet without losing your solved history.
- **Daily plan:** due revisions first, then new questions, within a daily capacity.
- **Spaced revision:** harder questions come back sooner and more often.
- **Progress page:** topic-wise progress, a 12-week activity grid with streaks, and a monthly revision calendar.
- **Light and dark themes:** one button on every page, and a choice in Profile under Appearance. It follows your device setting until you choose.
- **3D login scene:** shows how revision days are spread for Easy, Medium and Hard questions.
- **Two deployments:** Render (free, main) and an AWS Academy Sandbox EC2 server.

## How the revision schedule works

When you solve a question, its revision days are set by difficulty.

| Difficulty | Revision days after solving |
|---|---|
| Medium | 5, 15, 35, 75 |
| Hard | 3, 9, 21, 45, 93 |
| Easy | 2 revisions over 21 days |

Each day the plan lists revisions that are due or overdue first. It then fills the remaining capacity with new questions from your chosen sheet. A streak continues if nothing has been done yet today but yesterday was active.

![Revision days for Medium and Hard questions](docs/images/revision-schedule.png)

![How the daily plan is made](docs/images/daily-plan-flow.png)

## Architecture

![Architecture](docs/images/architecture.png)

| Layer | Technology |
|---|---|
| Frontend | React, Vite, react-router, Tailwind CSS |
| Backend | Python, FastAPI, uvicorn |
| Database | MySQL (Aiven in the cloud) |
| Hosting | Render, or AWS EC2 with Nginx and systemd |
| Tests | Python `unittest` |

**The frontend is a static build, but the app is dynamic.** Render hands every visitor the same files. The JavaScript then runs in each person's browser and calls the backend with that person's login token. The backend reads that user's data from MySQL. So many people can log in at the same time and each sees their own plan.

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Project structure

```
leettrack/
├── backend/            FastAPI app, services, sheet data, tests
│   ├── main.py         API routes
│   ├── services.py     daily plan and revision logic
│   ├── stats.py        streaks, activity, calendar
│   ├── sheets.py       question sheets: seed and migrate
│   ├── sheets_data/    question lists for each sheet
│   └── tests/          25 automated tests
├── database/           schema.sql and migrations
├── frontend/           React app (src/pages, src/components, src/theme)
├── deploy/aws/         AWS update script and notes
├── docs/               architecture notes and images
├── render.yaml         Render blueprint (API + website)
├── DEPLOY.md           step-by-step free deployment guide
└── CHANGELOG.md
```

## Run it on your computer

You need Python 3.11 or newer, Node.js 18 or newer, and a MySQL database.

**1. Backend**
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # Mac / Linux
pip install -r requirements.txt
```
Create `backend/.env` (never commit this file):
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=leetcode_tracker
JWT_SECRET=a_long_random_text
```
Create the tables from `database/schema.sql`, then start the API:
```bash
uvicorn main:app --reload
```
The API runs at http://localhost:8000 and its docs at http://localhost:8000/docs. Question sheets are loaded automatically when it starts.

**2. Frontend**
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. If your API is not at `http://localhost:8000`, set `VITE_API_URL` first.

## Tests

```bash
cd backend
python -m unittest discover -s tests -t .
```
All 25 tests should pass. They need no database. They cover streaks and the calendar, the validity of every sheet file, and the progress and daily-plan services.

## Configuration

| Variable | Used by | Meaning |
|---|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | backend | MySQL connection |
| `DB_SSL` | backend | `true` for Aiven, `false` for a local database |
| `JWT_SECRET` | backend | secret for login tokens |
| `JWT_EXPIRE_HOURS` | backend | login time, default 24 |
| `CORS_ORIGINS` | backend | website addresses allowed to call the API |
| `ENVIRONMENT` | backend | `production` on servers |
| `VITE_API_URL` | frontend | address of the API |

Never put passwords, `.env` files or keys on GitHub.

## API overview

The full list with try-it buttons is at `/docs` on the running API.

| Group | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `/login`, `/forgot-password`, `/reset-password` |
| Profile | `GET /api/me`, `POST /api/me/change-password`, `PUT /api/me/sheet` |
| Plan | `GET /api/me/daily-plan`, `POST /api/questions/complete`, `POST /api/revisions/complete` |
| Progress | `GET /api/me/progress`, `/topic-progress`, `/activity`, `/calendar`, `/sheet-progress` |
| Data | `GET /api/questions`, `/api/sheets`, `/api/me/solved`, `/api/me/revisions` |
| Health | `GET /api/health` |

## Where it is deployed

| Part | Where | Address |
|---|---|---|
| Website (frontend) | Render, static site `leettrack-web` | https://leettrack-web.onrender.com |
| Backend API | Render, web service `leettrack-api` | https://leettrack-api-2vvl.onrender.com |
| Database (main) | Aiven MySQL | Aiven dashboard |
| Code | GitHub | https://github.com/Prabhjot5723/leettrack |
| Second copy | AWS Academy Sandbox EC2 | Its own IP, only while the lab runs |

Flow: Browser, then the Render website, then the Render API, then Aiven MySQL. Every push to `main` on GitHub makes Render redeploy automatically.

## Deploy on Render (main deployment)

Follow [DEPLOY.md](DEPLOY.md). In short:

1. Create a free MySQL service on Aiven and wait until it shows **Running**.
2. Create the tables with `backend/setup_cloud_db.py`, using your Aiven details in `backend/.env.cloud` (this file is not committed).
3. On Render, create a **Blueprint** from the repo. It reads `render.yaml` and creates the API and the website.
4. Type the secret values (database details and `JWT_SECRET`) in the Render dashboard. They never go in GitHub.
5. Open the API address plus `/api/health`. It should show `{"status":"ok","database":"connected"}`.

## Deploy on AWS Academy Sandbox, step by step

This is a second, temporary deployment on a Linux server. The lab lasts only a few hours, so you repeat these steps each time. The AWS screens change over time, so a button may have a slightly different name.

**What it does:** it starts a Ubuntu server, installs everything, copies a **snapshot** of the data from Aiven into a MySQL database on that server, builds the website, and serves it with Nginx.

> **Data note:** the AWS server has its own copy of the data. The copy from Aiven is read-only. Nothing you do on AWS is written back to Aiven, and the AWS data is lost when the lab ends.

**Before you start:** make sure Aiven shows **Running**, and have your Aiven password ready. You will type it into the terminal only. Never paste it into a chat or into GitHub.

### Step 1. Start the lab
1. Open your AWS Academy course, then the **Learner Lab**.
2. Click **Start Lab**.
3. Wait until the dot beside **AWS** turns green, then click **AWS**.

### Step 2. Launch the server
1. In the AWS console search for **EC2** and open it.
2. Click **Launch instance**.
3. **Name:** `leettrack`.
4. **Application and OS Image:** choose **Ubuntu**, then pick **Ubuntu Server 24.04 LTS**. Check the exact number, because newer versions may be shown first. The script needs 24.04.
5. **Instance type:** `t3.small` if allowed, otherwise `t2.micro` or `t3.micro`.
6. **Key pair:** choose the one the lab gives you (usually `vockey`).
7. **Network settings:** tick **Allow SSH traffic**, **Allow HTTP traffic from the internet** and **Allow HTTPS traffic**.
8. Click **Launch instance** and wait until its state is **Running**.

### Step 3. Give it a fixed address (Elastic IP)
1. In EC2, open **Elastic IP addresses**, then **Allocate Elastic IP address**, then **Allocate**.
2. Tick the new address, choose **Actions**, then **Associate Elastic IP address**.
3. Choose your `leettrack` instance and click **Associate**.
4. Write the address down. This is **YOUR_ELASTIC_IP**. It is your website address.

You get a limited number of Elastic IPs. Do not allocate more than you need. If one is attached to nothing, release it with **Actions**, then **Release Elastic IP addresses**.

### Step 4. Open the terminal
1. Go to **Instances**, tick `leettrack`, and click **Connect**.
2. Choose **EC2 Instance Connect**, then **Connect**. A black terminal opens in the browser.
3. Type `lsb_release -a`. It must say **24.04**. If not, delete the server and repeat Step 2 with the right image.

### Step 5. Create the setup script
1. Copy the whole script from [the setup script](#the-setup-script) below. Replace the four Aiven lines (`AH`, `AP`, `AU`, `AN`) with your own Aiven host, port, user and database name from the Aiven dashboard. Do not put the password in the script.
2. Paste it into the AWS terminal and press Enter. It creates a file named `setup.sh`.

### Step 6. Run the script
1. Type `bash ~/setup.sh` and press Enter.
2. At `Server public IP`, type **YOUR_ELASTIC_IP** (the Elastic IP from Step 3, not the instance's own IP).
3. At `Aiven password`, type your Aiven password. Nothing appears while you type. This is normal. Press Enter.
4. Wait about 5 to 10 minutes. The last line should be `DONE. Open http://YOUR_ELASTIC_IP/api/health`.

### Step 7. Test it
1. Open `http://YOUR_ELASTIC_IP/api/health`. You should see `{"status":"ok","database":"connected"}`.
2. Open `http://YOUR_ELASTIC_IP` and log in with your normal account.
3. Use `http://`, not `https://`. This server has no HTTPS.

### The three addresses must be the same
The address you type at `Server public IP`, the address in the script's CORS lines, and the address you open in the browser must all be the same Elastic IP. If they are different, the site will not open or login will fail. The script in this guide reuses the address you type, so you only type it once.

### The setup script
<details>
<summary>Click to show the script</summary>

```bash
cat > ~/setup.sh <<'EOF'
#!/bin/bash
set -e
export DEBIAN_FRONTEND=noninteractive
export NEEDRESTART_MODE=a
python3 --version | grep -q "3\.12" || { echo "ERROR: this server is not Ubuntu 24.04 (needs Python 3.12). Launch it again with Ubuntu Server 24.04 LTS."; exit 1; }
read -p "Server public IP (numbers only): " IP
read -s -p "Aiven password (hidden): " DBPW; echo
# ---- put your own Aiven details here (from the Aiven dashboard) ----
AH=YOUR_AIVEN_HOST
AP=YOUR_AIVEN_PORT
AU=YOUR_AIVEN_USER
AN=YOUR_AIVEN_DATABASE
# ---------------------------------------------------------------------
LDB=leetcode_tracker
LUSER=leettrack
LPW=$(openssl rand -hex 16)
sudo -E apt update
sudo -E apt install -y python3-venv python3-pip nginx git mysql-server
if [ ! -f /swapfile ]; then sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile; fi
sudo swapon /swapfile 2>/dev/null || true
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo -E apt install -y nodejs
sudo tee /etc/mysql/mysql.conf.d/zz-lowmem.cnf > /dev/null <<EOC
[mysqld]
performance_schema=OFF
innodb_buffer_pool_size=128M
max_connections=40
EOC
sudo systemctl restart mysql
echo "Copying a snapshot of your data from Aiven (read-only)..."
MYSQL_PWD="$DBPW" mysqldump -h $AH -P $AP -u $AU --ssl-mode=REQUIRED --single-transaction --no-tablespaces --set-gtid-purged=OFF $AN > /tmp/aiven_dump.sql
grep -q "CREATE TABLE" /tmp/aiven_dump.sql || { echo "ERROR: copy from Aiven failed (wrong password?)"; exit 1; }
sudo mysql -e "DROP DATABASE IF EXISTS $LDB; CREATE DATABASE $LDB CHARACTER SET utf8mb4; CREATE USER IF NOT EXISTS '$LUSER'@'localhost' IDENTIFIED BY '$LPW'; ALTER USER '$LUSER'@'localhost' IDENTIFIED BY '$LPW'; GRANT ALL ON $LDB.* TO '$LUSER'@'localhost'; FLUSH PRIVILEGES;"
sudo mysql $LDB < /tmp/aiven_dump.sql
rm -f /tmp/aiven_dump.sql
cd ~
[ -d leettrack ] || git clone https://github.com/Prabhjot5723/leettrack.git
cd ~/leettrack && git pull
cd ~/leettrack/backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cat > .env <<EOT
ENVIRONMENT=production
APP_UTC_OFFSET_MINUTES=330
JWT_EXPIRE_HOURS=24
DB_SSL=false
JWT_SECRET=$(openssl rand -hex 32)
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=$LUSER
DB_PASSWORD=$LPW
DB_NAME=$LDB
CORS_ORIGINS=http://$IP
FRONTEND_URL=http://$IP
BREVO_API_KEY=
MAIL_FROM=
EOT
chmod 600 .env
sudo tee /etc/systemd/system/leettrack.service > /dev/null <<EOS
[Unit]
Description=LeetTrack API
After=network.target mysql.service
[Service]
User=ubuntu
WorkingDirectory=/home/ubuntu/leettrack/backend
ExecStart=/home/ubuntu/leettrack/backend/.venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000 --proxy-headers
Restart=always
[Install]
WantedBy=multi-user.target
EOS
sudo systemctl daemon-reload
sudo systemctl enable leettrack
sudo systemctl restart leettrack
cd ~/leettrack/frontend
npm install
VITE_API_URL=http://$IP npm run build
sudo mkdir -p /var/www/leettrack
sudo cp -r dist/* /var/www/leettrack/
sudo tee /etc/nginx/sites-available/leettrack > /dev/null <<'EON'
server {
    listen 80 default_server;
    server_name _;
    root /var/www/leettrack;
    index index.html;
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    location / {
        try_files $uri /index.html;
    }
}
EON
sudo ln -sf /etc/nginx/sites-available/leettrack /etc/nginx/sites-enabled/leettrack
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
echo "DONE. Open http://$IP/api/health"
EOF
```

</details>

A harmless warning such as `EOFcat` after DONE can be ignored.

## Update a running AWS server

If the lab and server are still running and you only pushed new code to GitHub, open the AWS terminal and run:

```bash
bash ~/leettrack/deploy/aws/update.sh
```

It pulls the new code, rebuilds the website, copies it to Nginx, and restarts the API. If the lab was restarted and the server is gone, repeat the full steps above.

## Problems and fixes

| Problem | Cause | Fix |
|---|---|---|
| `ERROR: this server is not Ubuntu 24.04` | Wrong server image | Delete the server and launch **Ubuntu Server 24.04 LTS** |
| "This site can't be reached" | Wrong address, port 80 closed, or `https://` | Use `http://` and the same Elastic IP. In the instance's security group, add an inbound rule for **HTTP, port 80, Anywhere-IPv4** |
| Site opens but login says "Unable to reach the backend" | The address typed at the prompt and the CORS address differ, or the API is down | Make all three addresses the same and rerun the script. In the AWS terminal check `sudo systemctl status leettrack` |
| Elastic IP does nothing | It is not attached to the new server | **Elastic IP addresses**, then **Actions**, then **Associate Elastic IP address** |
| `ERROR: copy from Aiven failed` | Wrong password, or Aiven is powered off | Start Aiven (**Running**) and retype the password |
| Login returns HTTP 500 | A bug in the API | Open the API logs on Render, or `sudo journalctl -u leettrack -n 50` on AWS |
| Browser shows a network error but the server is up | A server error without CORS headers looks like a network error | Check the server logs for the real cause |
| Render site is slow on the first visit | Free Render service was sleeping | Wait about a minute and refresh |
| Old colours after an update | Browser cache | Press **Ctrl+Shift+R** |

## Themes

- The page carries `<html data-theme="light|dark">`, set by `frontend/src/theme/theme.js` before the app draws.
- The choice is stored in the browser (`localStorage`, key `leettrack-theme`). With no choice it follows the device setting.
- `frontend/src/styles/theme.css` holds the palette as CSS variables. Dark is warm charcoal and light is warm paper-white, with one orange accent. There is no blue or purple.
- `ThemeToggle` is the round button at the bottom-right. `useTheme()` is the hook used in Profile under Appearance.
- The sidebar and page header use only theme colours, so they follow both modes.
- To change a colour, edit the variables at the top of `theme.css`.

## Limitations and future work

**Limitations**
- The "Open" links for the Striver and Love Babbar sheets lead to a web search, not directly to the problem.
- Difficulty levels for the Love Babbar sheet are estimates.
- The AWS deployment uses plain HTTP and an IP address, and it is lost when the lab ends. Its data is a separate copy.
- No formal load test and no study with outside users has been done, so we do not claim better memory. We only claim that the plan follows the stated rule.

**Future work**
- Email or phone reminders for due revisions.
- Direct links to each problem.
- Import of solved history from LeetCode.
- Leaderboards and study groups.
- A permanent server with HTTPS.

## Team

| Member | Area |
|---|---|
| YOUR NAME 1 | Backend and database |
| YOUR NAME 2 | Frontend and UI |
| YOUR NAME 3 | Deployment, security and documentation |

Group 3C5A, Computer Science and Engineering, Thapar Institute of Engineering and Technology, Patiala.
Guide: YOUR GUIDE NAME.

See [CHANGELOG.md](CHANGELOG.md) for the list of changes.
