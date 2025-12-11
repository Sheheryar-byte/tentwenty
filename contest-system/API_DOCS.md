# API Documentation

## Authentication

### Register
`POST /api/auth/local/register`
```json
{
  "username": "user1",
  "email": "user1@example.com",
  "password": "password123"
}
```

### Login
`POST /api/auth/local`
```json
{
  "identifier": "user1@example.com",
  "password": "password123"
}
```

## Contests

### List Contests
`GET /api/contests`
- Headers: `Authorization: Bearer <token>`
- Returns list of active contests based on user role

### Join Contest
`POST /api/contests/:id/join`
- Headers: `Authorization: Bearer <token>`
- Creates a participation record

### Submit Answers
`POST /api/contests/:id/submit`
- Headers: `Authorization: Bearer <token>`
```json
{
  "answers": [
    {
      "questionId": 1,
      "selectedAnswers": ["Option A"]
    },
    {
      "questionId": 2,
      "selectedAnswers": ["True"]
    }
  ]
}
```

## Leaderboard

### Contest Leaderboard
`GET /api/contests/:id/leaderboard`
- Returns rankings for a specific contest

### Global Leaderboard
`GET /api/leaderboard/global`
- Returns top users across all contests

## User History

### My Contests
`GET /api/user/contests`
- Returns list of contests the user participated in

### My Prizes
`GET /api/user/prizes`
- Returns list of prizes won

### Claim Prize
`POST /api/prizes/:id/claim`
- Marks a prize as claimed

## Admin Operations (Requires Admin Role)

### Create Contest
`POST /api/contests`
```json
{
  "data": {
    "name": "Summer Contest",
    "startTime": "2024-06-01T10:00:00Z",
    "endTime": "2024-06-01T12:00:00Z",
    "accessLevel": "normal",
    "prizeTitle": "Amazon Gift Card"
  }
}
```

### Add Question
`POST /api/questions`
```json
{
  "data": {
    "questionText": "What is 2+2?",
    "questionType": "single-select",
    "options": ["3", "4", "5"],
    "correctAnswers": ["4"],
    "points": 10,
    "contest": 1
  }
}
```
