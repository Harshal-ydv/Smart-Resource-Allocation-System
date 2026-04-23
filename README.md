# RespondNow — Setup Guide

## Prerequisites
- Node.js 18+
- Docker Desktop
- ngrok account (free)

## Step 1: Clone and install
npm install
cd client && npm install
cd ../server && npm install

## Step 2: Start PostgreSQL with PostGIS
docker-compose up -d

## Step 3: Configure environment
cp .env.example .env
# Fill in your keys (see API Keys Setup below)

## Step 4: Initialize database + seed data
cd server && node db.js       # creates tables
node seed.js                  # seeds 25 incidents + 30 volunteers

## Step 5: Start the app
# Terminal 1 (backend):
cd server && npm run dev

# Terminal 2 (frontend):
cd client && npm run dev

# Terminal 3 (for WhatsApp webhook):
ngrok http 5000
# Copy the https URL, go to Twilio Console ? WhatsApp Sandbox ? 
# Set webhook to: https://YOUR_NGROK_URL/api/whatsapp/webhook

## API Keys Setup

### Twilio (Free WhatsApp Sandbox):
1. Sign up at twilio.com (free)
2. Go to Console ? Messaging ? Try WhatsApp
3. Join sandbox: send "join <word>" to +1 415 523 8886
4. Copy Account SID and Auth Token to .env

### OpenAI:
1. Sign up at platform.openai.com
2. Create API key at platform.openai.com/api-keys
3. Add to .env as OPENAI_API_KEY
4. Note: GPT-4o Vision costs ~$0.01 per image — $5 credit is more than enough for demo

## Demo Flow
1. Open http://localhost:5173 — see landing page
2. Go to /simulator — click a template message — watch system respond live
3. Go to /dashboard — see map with all incidents
4. Send a REAL WhatsApp photo to the Twilio sandbox number
5. Watch the incident appear on the dashboard map in real time
