# GitHub Profile Analyzer API

A backend service that analyzes GitHub user profiles using the GitHub public API and stores insights in a MySQL database.

## Tech Stack
- **Node.js** + **Express.js** — Backend server
- **MySQL** (Aiven Cloud) — Database
- **GitHub REST API** — Data source
- **Axios** — HTTP client
- **dotenv** — Environment variables

## Features
- Fetch and analyze any GitHub user's public profile
- Store insights: repos, followers, stars, top languages, top repos
- Upsert logic — re-analyzing updates existing data
- Full CRUD API for stored profiles

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API info and available endpoints |
| POST | `/api/analyze/:username` | Fetch GitHub profile and store in DB |
| GET | `/api/profiles` | Get all stored profiles |
| GET | `/api/profiles/:username` | Get single profile by username |
| DELETE | `/api/profiles/:username` | Delete a stored profile |

## Setup Instructions

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd github-analyzer
```

### 2. Install dependencies
```bash
npm install
```

### 3. Create .env file
```
DB_HOST=your_mysql_host
DB_PORT=your_mysql_port
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=defaultdb
PORT=3000
GITHUB_TOKEN=your_github_token (optional, increases rate limit)
```

### 4. Run the server
```bash
npm start
```

## Example Usage

### Analyze a GitHub profile
```
POST /api/analyze/bhuvana2983
```

Response:
```json
{
  "success": true,
  "message": "Profile for bhuvana2983 analyzed and stored successfully",
  "data": {
    "username": "bhuvana2983",
    "name": "Y. Bhuvaneswari",
    "public_repos": 10,
    "followers": 5,
    "total_stars": 12,
    "most_used_language": "JavaScript",
    "top_repos": [...]
  }
}
```

### Get all profiles
```
GET /api/profiles
```

### Get single profile
```
GET /api/profiles/bhuvana2983
```

## Database Schema

```sql
CREATE TABLE github_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255),
  bio TEXT,
  avatar_url TEXT,
  location VARCHAR(255),
  email VARCHAR(255),
  blog VARCHAR(255),
  company VARCHAR(255),
  public_repos INT DEFAULT 0,
  public_gists INT DEFAULT 0,
  followers INT DEFAULT 0,
  following INT DEFAULT 0,
  total_stars INT DEFAULT 0,
  most_used_language VARCHAR(255),
  top_repos JSON,
  github_url VARCHAR(255),
  account_created_at VARCHAR(255),
  analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## Deployment
Deployed on Render — Live URL: [your-render-url]

## Author
Y. Bhuvaneswari — github.com/bhuvana2983
