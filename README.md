# NoteDesk

NoteDesk is a full-stack web application for managing text notes. Users can create, view, edit and delete notes with a title and content. The app asks for confirmation before deleting a note. This is a shared demo without authentication; use sample data only.

**Live demo:** [Open NoteDesk](https://notedesk-production.up.railway.app/)

## Deployment

I deployed NoteDesk from GitHub to Railway and connected the Express app to a separate MySQL service. I configured the database connection using Railway environment variables so credentials are not stored in the repository.

## Tech stack

- **Frontend:** Vue 3 and JavaScript, built with Vite.
- **Backend:** Node.js and Express.
- **Database:** MySQL, accessed through mysql2. The table definition is in `schema.sql`.

Vue sends requests to the Express API. Express validates the input and uses parameterised SQL to read or write notes in MySQL. After a page reload, Vue requests the notes from the API again.

| Action | API endpoint |
| --- | --- |
| List notes | `GET /api/notes` |
| Create a note | `POST /api/notes` |
| Update a note | `PUT /api/notes/:id` |
| Delete a note | `DELETE /api/notes/:id` |

## Run locally

1. Clone or download this repository. Open a terminal in the project folder. Use Node.js 24 LTS and a running MySQL server.
2. Connect to MySQL and create a database:

   ```sql
   CREATE DATABASE IF NOT EXISTS sudu_notes CHARACTER SET utf8mb4;
   ```

3. Copy `.env.example` to `.env`. Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_NAME` to match your local MySQL configuration. If you used the SQL above, set `DB_NAME=sudu_notes`. Do not commit `.env`.
4. Install the dependencies, build the frontend and start the server:

   ```bash
   npm ci
   npm run build
   npm start
   ```

   On Windows PowerShell, use `npm.cmd` if `npm` is blocked by your execution policy.
5. Open [http://localhost:3000](http://localhost:3000). The server creates the `notes` table on startup if it does not exist.

## Testing

Run `npm test` for HTTP API tests. The default tests use an in-memory test repository. To run the MySQL integration test, set `TEST_MYSQL=1` in your environment after configuring a separate test database.

To check the app manually, add a sample note, reload the page, edit the note, then try cancelling and confirming deletion.

## Development Process

I used ChatGPT to scaffold the application and help with local setup. The prompts below are English translations of my original messages.

| Prompt (English translation) | AI output | What I changed or verified, and why |
| --- | --- | --- |
| “Please help me with this task and explain what you do so I can understand how it works.” (With the assignment brief.) | Generated a Vue interface and an Express API, and explained how data moves between them. | Windows blocked Rollup’s native build dependency, so I used the prebuilt frontend in `dist/` and verified that the app started locally without changing Windows security settings. I also added and ran a suggested test to confirm that the API returns HTTP 400 when note content exceeds 5,000 characters. |
| “Use MySQL.” | Adapted the initial design to MySQL and generated the database schema, connection code and queries. | I verified in DBeaver that MySQL was reachable on port 3307 and configured NoteDesk to use that port. I used a separate `sudu_notes` database to avoid affecting existing data. |
