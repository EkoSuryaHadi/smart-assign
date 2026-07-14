# SmartAssign MVP

Next.js MVP untuk SmartAssign:

- Supervisor Dashboard
- Smart Pairing Engine
- Worker Mobile Digital Handshake
- Incident Investigation & Evidence Log

## Run Local

```bash
cp .env.example .env
npm install
npm run dev
```

Routes:

- `/supervisor`
- `/worker/1`
- `/investigation/1`

## Production Notes

Untuk production, gunakan PostgreSQL dan object storage seperti MinIO untuk menyimpan file evidence. MVP ini masih memakai mock data di `lib/data.ts` dan Prisma schema sebagai blueprint database.
