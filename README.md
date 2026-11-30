# Edvyro REST API and Persistent Data

A Node.js and Express REST API for internship records with input validation, pagination and SQLite persistence.

## Tech Stack
- Node.js 22.13 or newer (uses the built-in node:sqlite module)
- Express 4
- SQLite (database file internships.db is created automatically)

## Setup
1. Clone the repository
2. Install dependencies: npm install
3. Start the server: npm start
4. Open http://localhost:3000/health to check it is running

On the first start the database is created from schema.sql and seeded with 8 records from seed.json. Node may print an ExperimentalWarning about SQLite, which is expected.

To reset the data: stop the server, delete internships.db and start again.

## Data Model (schema.sql)
| Field | Type | Rules |
|---|---|---|
| id | integer | auto-generated |
| title | text | required, 3-100 characters |
| company | text | required, 2-100 characters |
| domain | text | required, 2-100 characters |
| location | text | required, 2-100 characters |
| duration_months | integer | required, 1 to 12 |
| skills | array of text | required, 1 to 10 items, max 30 characters each |
| created_at | text | set automatically |

## Endpoints
| Method | Path | Description | Success |
|---|---|---|---|
| GET | /health | Health check | 200 |
| GET | /api/internships | List internships (pagination, filters) | 200 |
| GET | /api/internships/:id | Get one internship | 200 |
| POST | /api/internships | Create an internship | 201 |
| PUT | /api/internships/:id | Update an internship | 200 |
| DELETE | /api/internships/:id | Delete an internship | 204 |

### List query parameters
- page: page number, default 1
- limit: items per page, default 10, maximum 50
- domain: exact domain filter, case-insensitive
- search: matches title, company or skills

## Response Format
Single item:
{ "data": { ... } }

List:
{ "data": [ ... ], "pagination": { "page": 1, "limit": 10, "total": 8, "totalPages": 1 } }

Error:
{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid internship data", "details": [ "..." ] } }

## Status Codes
- 200 OK, 201 Created, 204 No Content
- 400 Bad Request: validation errors, invalid id, invalid JSON
- 404 Not Found: unknown id or route
- 500 Server Error

## API Examples

List with pagination:
```
curl "http://localhost:3000/api/internships?page=1&limit=2"
```
Response:
```
{"data":[{"id":1,"title":"Frontend Developer Intern","company":"BrightPixel Labs","domain":"Web Development","location":"Remote","duration_months":2,"skills":["HTML","CSS","JavaScript"],"created_at":"2026-11-30 10:00:00"},{"id":2,"title":"Data Analyst Intern","company":"InsightWorks","domain":"Data Science","location":"Chennai","duration_months":3,"skills":["Python","Excel","SQL"],"created_at":"2026-11-30 10:00:00"}],"pagination":{"page":1,"limit":2,"total":8,"totalPages":4}}
```

Filter by domain and search:
```
curl "http://localhost:3000/api/internships?domain=Design"
curl "http://localhost:3000/api/internships?search=python"
```

Get one:
```
curl http://localhost:3000/api/internships/2
```

Create:
```
curl -X POST http://localhost:3000/api/internships \
  -H "Content-Type: application/json" \
  -d '{"title":"Backend Intern","company":"ApiWorks","domain":"Web Development","location":"Remote","duration_months":2,"skills":["Node.js","SQL"]}'
```
Response (201): the created record with id 9.

Update:
```
curl -X PUT http://localhost:3000/api/internships/9 \
  -H "Content-Type: application/json" \
  -d '{"title":"Senior Backend Intern","company":"ApiWorks","domain":"Web Development","location":"Remote","duration_months":4,"skills":["Node.js","SQL"]}'
```

Delete (returns 204 with no body):
```
curl -X DELETE http://localhost:3000/api/internships/9
```

Validation error:
```
curl -X POST http://localhost:3000/api/internships \
  -H "Content-Type: application/json" \
  -d '{"title":"x"}'
```
Response (400):
```
{"error":{"code":"VALIDATION_ERROR","message":"Invalid internship data","details":["title is required (3-100 characters)","company is required (2-100 characters)","domain is required (2-100 characters)","location is required (2-100 characters)","duration_months must be an integer between 1 and 12","skills must be an array of 1 to 10 non-empty strings (max 30 characters each)"]}}
```

Not found:
```
curl http://localhost:3000/api/internships/999
```
Response (404):
```
{"error":{"code":"NOT_FOUND","message":"Internship 999 not found"}}
```

## Project Structure
- server.js : Express app, middleware and error handling
- src/routes.js : endpoints
- src/validate.js : validation and pagination parsing
- src/repository.js : database queries
- src/db.js : SQLite connection, schema creation and seeding
- schema.sql : table definition
- seed.json : sample records

## Learnings
Learned how to design predictable API contracts, validate inputs, paginate results, and persist data safely with SQLite.
