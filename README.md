# Business Listing & Rating System

NADSOFT machine test. Core PHP + MySQL + jQuery + Bootstrap 5 + Raty.

## Setup

1. Copy this folder to `C:/xampp/htdocs/nadsoft` (or wherever your Apache root is).
2. Start Apache and MySQL from XAMPP.
3. Open phpMyAdmin and run `sql/schema.sql` to create the `nadsoft` database with both tables and sample data.
4. If your MySQL has a password, update the credentials in `config/db.php`.
5. Open http://localhost/nadsoft/ in the browser.

## Folder structure

    config/db.php          PDO connection
    api/businesses.php     CRUD endpoints (list/add/update/delete)
    api/ratings.php        Rating submit endpoint with upsert logic
    assets/js/app.js       All client-side jQuery + AJAX
    assets/css/style.css   Custom styles
    sql/schema.sql         Database + tables + seed data
    index.php              Listing page with modals

## Notes

- All CRUD and rating actions are AJAX. No page refresh.
- Rating rule: if email or phone already exists for that business, the existing rating is updated. Otherwise a new row is inserted.
- Average rating is recalculated on the server after each submission and pushed back so only the affected row updates in the UI.
