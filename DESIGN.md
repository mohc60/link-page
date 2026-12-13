# Link page project: design doc

*Last updated: Dec 11, 2026*

## Goal

A personal link page: one public page with my name, a short bio and a list of link buttons, plus a private page where I manage the links. It is a portfolio project in Spring Boot and Angular, built to learn Java and TypeScript by writing every line myself.

- **Who uses it:** me (the owner) and anyone who opens my page (visitors).
- **Done means:** version 1 runs on my computer, the code is on GitHub with a README, and I can explain every file.

## Version 1 features

Version 1 has five features and nothing else. Tick each one off when it works end to end.

- [ ] Show a profile: display name and a short bio
- [ ] Show the links as buttons that open in a new tab
- [ ] Add a link (title + URL)
- [ ] Edit a link
- [ ] Delete a link

**Not in version 1:** logins or multiple users, themes and colors, profile pictures, click counts, reordering links, hosting online. These are listed under Later features.

## Pages

The app has two pages.

| Page | Address | Who uses it | What it does |
| --- | --- | --- | --- |
| Public page | `/` | visitors | Shows my name, bio and the link buttons |
| Edit page | `/edit` | me | Lists my links with Edit and Delete buttons, plus a form to add a new one |

Version 1 has no login, so anyone who knows `/edit` could change the links. That is fine while the app only runs on my computer.

## Data

The database has two tables. Each becomes one Java class (an entity).

**Link**: one row per link.

| Field | Java type | Example |
| --- | --- | --- |
| id | Long | 1 (the database picks it) |
| title | String | GitHub |
| url | String | https://github.com/... |

**Profile**: one row in version 1.

| Field | Java type | Example |
| --- | --- | --- |
| id | Long | 1 |
| displayName | String | Mohammad Chaudhry |
| bio | String | Java developer |

Build Link first with help. Then build Profile alone as practice, since it uses the same steps.

## API endpoints

The Angular pages talk to the backend only through these six endpoints. All of them send and receive JSON.

| Method | Path | What it does | Sends back |
| --- | --- | --- | --- |
| GET | /api/links | Get all links | the list of links |
| POST | /api/links | Add a link (title and url in the body) | the new link, with its id |
| PUT | /api/links/{id} | Change a link's title or url | the updated link |
| DELETE | /api/links/{id} | Delete a link | nothing (status 204) |
| GET | /api/profile | Get the profile | the profile |
| PUT | /api/profile | Change the name or bio | the updated profile |

**Rules:**

- A link with an empty title or url is refused with status 400 (Bad Request).
- An id that doesn't exist gets status 404 (Not Found).

## Tech stack

![How the parts fit: Angular, Spring Boot and H2](architecture.png)

Angular asks the backend for JSON. Each request goes Controller → Service → Repository, and only the repository touches the database.

**Folder layout**

```
link-page/
  backend/    Spring Boot project (Java)
  frontend/   Angular project (TypeScript)
  README.md
```

**Tools:** VS Code with the Java and Spring Boot extension packs, Postman to test the API, Git and GitHub. Copilot completions stay off while learning.

## Build steps

One step per session, after the day's LeetCode problem. Each step ends with something that runs.

1. **Setup.** Check Java 17 or newer and Node are installed. Create the GitHub repo. Generate the Spring Boot project on start.spring.io with Web, JPA and H2.
   - Done when: the app starts with no errors.
2. **Link backend, part 1.** Link entity, repository, controller with GET and POST.
   - Done when: Postman can add a link and get it back.
3. **Link backend, part 2.** PUT, DELETE, and the empty-field and not-found rules.
   - Done when: all four link endpoints work in Postman.
4. **Profile backend, built alone.** Same steps as Link, without help.
   - Done when: GET and PUT /api/profile work.
5. **Angular public page.** Create the Angular app and show the profile and link buttons from the API.
   - Done when: the page shows real data from the backend.
6. **Angular edit page.** List, add, edit and delete links.
   - Done when: every version 1 feature is ticked.
7. **Finish.** README with screenshots and how to run it. Push to GitHub. Add it to the Projects section of my resume.

## Later features

Add one feature at a time, and only after version 1 is finished and on GitHub.

| Version | Feature | What it teaches |
| --- | --- | --- |
| 2 | Reorder links (a position field, up and down buttons) | updating several rows, sorting |
| 2 | Profile picture (an image URL) | adding a field end to end |
| 2 | Click count per link | counting in the backend, a small stats view |
| 2 | Keep data after a restart (H2 file mode or PostgreSQL) | database setup |
| 3 | Sign up and log in; each user gets their own page at /username | Spring Security, passwords, users table |
| 3 | Themes (colors and button styles) | CSS, saving settings |
| 3 | Put it online | deployment |
| 4 | Android version of the public page | Kotlin, Android basics |

## Open questions

- [ ] Project name (used for the GitHub repo and the page title)
- [ ] Editor: VS Code for both parts, or IntelliJ for the backend?
- [ ] H2 in memory loses all data on every restart. Is that OK for version 1, or switch to file mode early?
