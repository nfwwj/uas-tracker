AirTrack - UAS Permit & NOTAM tracker.

Internal tool for tracking UAS permits, their activities, and their NOTAM status.

Frontend built with react. Backend API NestJS and Prisma ORM. Python parser API with fastAPI. Database PostgresSQL. 

# Local Dev
1. install node dependencies with `npm ci`
1. run postgres db container
2. apply migrations with `npx prisma migrate dev`
3. start backend api on port 3000 with `npm run start`
4. install python dependencies with `cd frontend` thereafter `uv sync --locked`
5. run python server with `uvicorn main:app`
6. run seed script to create a user (for auth) `xxx`
7. install frontend dependencies `cd frontend` thereafter `npm ci`
8. run frontend vite server with `npm run start`

alternatively, start the docker compose file with `xxx`

# Deployment on PaaS like Render



