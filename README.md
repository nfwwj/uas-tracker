AirTrack - UAS Permit & NOTAM tracker.

Internal tool for tracking UAS permits, their activities records, and NOTAMs.

Frontend built with react. Backend API built with NestJS and Prisma. Python parser API with fastAPI. Database PostgresSQL. 

# Environment Variables
1. `DATABASE_URL` - Postgres connection string
2. `JWT_SECRET` - Random string for JWT Token encoding
   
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
On a PaaS the whole app runs as one container, built from the root Dockerfile.

1. In the Dockerfile, uncomment the frontend build lines so the image builds both the frontend and backend into one image for deployment.
2. Create a web service with the built docker image, or pointing the Dockerfile at this repo.
3. Deploy.

# Deployment on AWS
Requirements:
1. An AWS account, and the AWS CLI v2 logged in with permissions to create the resources (aws configure or aws sso login). Region: ap-southeast-1.

   xxx


