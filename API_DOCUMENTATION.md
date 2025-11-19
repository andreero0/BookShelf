# BookWorm API Documentation

## Base URL
```
http://localhost:3000/api
```

---

## Authentication

All endpoints except `/auth/register` and `/auth/login` require authentication.

**Header:**
```
Authorization: Bearer <JWT_TOKEN>
```

---

## Authentication Endpoints

### Register
**POST** `/auth/register`

**Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "username": "johndoe",
    "email": "john@example.com",
    "profileImage": "https://api.dicebear.com/7.x/avataaars/svg?seed=johndoe",
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

### Login
**POST** `/auth/login`

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** Same as register

---

## Book Endpoints

### Create Book
**POST** `/books`

**Body:**
```json
{
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "genre": "Fiction",
  "isbn": "9780743273565",
  "caption": "A masterpiece of American literature",
  "rating": 5,
  "image": "data:image/jpeg;base64,...",
  "readingStatus": "finished"
}
```

**Fields:**
- `title` (required): Book title (max 200 chars)
- `author` (optional): Author name (max 100 chars)
- `genre` (optional): Genre (max 50 chars)
- `isbn` (optional): ISBN-10 or ISBN-13
- `caption` (required): Review/thoughts (max 1000 chars)
- `rating` (required): 1-5 integer
- `image` (required): Base64 encoded image
- `readingStatus` (optional): "want_to_read" | "currently_reading" | "finished" | "none"

**Response:**
```json
{
  "_id": "book_id",
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "genre": "Fiction",
  "isbn": "9780743273565",
  "caption": "A masterpiece of American literature",
  "rating": 5,
  "image": "https://res.cloudinary.com/...",
  "readingStatus": "finished",
  "user": "user_id",
  "likes": [],
  "likesCount": 0,
  "createdAt": "2025-01-01T00:00:00.000Z",
  "updatedAt": "2025-01-01T00:00:00.000Z"
}
```

### Get All Books (with Search & Filters)
**GET** `/books`

**Query Parameters:**
- `page` (default: 1): Page number
- `limit` (default: 10, max: 100): Items per page
- `search`: Search by title or author
- `genre`: Filter by genre
- `minRating`: Filter by minimum rating (1-5)
- `sortBy`: Sort field ("createdAt" | "rating" | "likesCount")
- `sortOrder`: Sort order ("asc" | "desc")

**Examples:**
```
GET /books?page=1&limit=10
GET /books?search=gatsby&minRating=4
GET /books?genre=fiction&sortBy=likesCount&sortOrder=desc
```

**Response:**
```json
{
  "books": [...],
  "currentPage": 1,
  "totalBooks": 50,
  "totalPages": 5,
  "filters": {
    "search": "gatsby",
    "genre": "",
    "minRating": 4,
    "sortBy": "createdAt",
    "sortOrder": -1
  }
}
```

### Get User's Books
**GET** `/books/user`

**Response:**
```json
[
  {
    "_id": "book_id",
    "title": "The Great Gatsby",
    ...
  }
]
```

### Like a Book
**POST** `/books/:id/like`

**Response:**
```json
{
  "message": "Book liked successfully",
  "likesCount": 5
}
```

### Unlike a Book
**DELETE** `/books/:id/like`

**Response:**
```json
{
  "message": "Book unliked successfully",
  "likesCount": 4
}
```

### Get Liked Books
**GET** `/books/liked`

**Response:**
```json
[
  {
    "_id": "book_id",
    "title": "The Great Gatsby",
    ...
  }
]
```

### Update Reading Status
**PATCH** `/books/:id/status`

**Body:**
```json
{
  "readingStatus": "currently_reading"
}
```

**Response:**
```json
{
  "message": "Reading status updated successfully",
  "book": {...}
}
```

### Get Reading List by Status
**GET** `/books/reading-list/:status`

**Parameters:**
- `status`: "want_to_read" | "currently_reading" | "finished"

**Example:**
```
GET /books/reading-list/currently_reading
```

**Response:**
```json
[
  {
    "_id": "book_id",
    "title": "1984",
    "readingStatus": "currently_reading",
    ...
  }
]
```

### Get Reading Lists Summary
**GET** `/books/reading-lists/summary`

**Response:**
```json
{
  "wantToRead": 10,
  "currentlyReading": 3,
  "finished": 25,
  "total": 38
}
```

### Delete Book
**DELETE** `/books/:id`

**Response:**
```json
{
  "message": "Book deleted successfully"
}
```

---

## Error Responses

All endpoints return errors in this format:

```json
{
  "message": "Error description"
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (missing/invalid token)
- `404`: Not Found
- `429`: Too Many Requests (rate limit exceeded)
- `500`: Internal Server Error

---

## Rate Limits

- **General endpoints**: 100 requests per 15 minutes per IP
- **Auth endpoints**: 5 requests per 15 minutes per IP

---

## Usage Examples

### Search for Books
```javascript
const response = await fetch(
  `${API_URL}/books?search=gatsby&minRating=4&sortBy=likesCount&sortOrder=desc`,
  {
    headers: { Authorization: `Bearer ${token}` }
  }
);
const data = await response.json();
```

### Create Book with Full Details
```javascript
const response = await fetch(`${API_URL}/books`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    title: "1984",
    author: "George Orwell",
    genre: "Dystopian Fiction",
    isbn: "9780451524935",
    caption: "A chilling dystopian masterpiece",
    rating: 5,
    image: imageBase64DataUrl,
    readingStatus: "finished"
  }),
});
```

### Like a Book
```javascript
const response = await fetch(`${API_URL}/books/${bookId}/like`, {
  method: "POST",
  headers: { Authorization: `Bearer ${token}` }
});
```

### Get Currently Reading Books
```javascript
const response = await fetch(
  `${API_URL}/books/reading-list/currently_reading`,
  {
    headers: { Authorization: `Bearer ${token}` }
  }
);
const currentlyReading = await response.json();
```

### Filter by Genre
```javascript
const response = await fetch(
  `${API_URL}/books?genre=fiction&page=1&limit=20`,
  {
    headers: { Authorization: `Bearer ${token}` }
  }
);
```

---

## New Features Overview

### 1. Enhanced Book Fields
- **Author**: Track who wrote the book
- **Genre**: Categorize books by genre
- **ISBN**: Unique book identifier

### 2. Search & Filter
- Search by title or author
- Filter by genre
- Filter by minimum rating
- Sort by date, rating, or popularity

### 3. Like/Favorite System
- Like books you enjoy
- See how many likes a book has
- View your liked books collection

### 4. Reading Lists
- Track reading status: "Want to Read", "Currently Reading", "Finished"
- Get books by status
- View reading statistics

---

## MongoDB Indexes

The following indexes are automatically created for optimal performance:

- `{ user: 1, createdAt: -1 }` - User's books sorted by date
- `{ createdAt: -1 }` - All books sorted by date
- `{ rating: -1 }` - Filter/sort by rating
- `{ title: "text", author: "text" }` - Text search
- `{ genre: 1 }` - Filter by genre
- `{ readingStatus: 1, user: 1 }` - Reading lists
- `{ likesCount: -1 }` - Sort by popularity

---

## Best Practices

1. **Pagination**: Always use pagination for large lists
2. **Search**: Debounce search input (wait 300-500ms after user stops typing)
3. **Caching**: Cache frequently accessed data (e.g., reading list summary)
4. **Error Handling**: Always check response status and handle errors gracefully
5. **Rate Limiting**: Implement retry logic with exponential backoff
6. **Validation**: Validate user input on the client side before sending

---

## Future Enhancements

Planned features for future versions:

- **Comments System**: Let users comment on book recommendations
- **Follow Users**: Follow other readers
- **Book Recommendations**: AI-powered suggestions based on reading history
- **Export Data**: Export reading list as CSV/PDF
- **Book Clubs**: Create and join reading groups
- **Reading Challenges**: Set and track reading goals

---

For more information or bug reports, please visit:
https://github.com/your-repo/bookworm
