# גיבוי ושחזור של מסד הנתונים

כל לילה רץ ב-GitHub Actions הגיבוי `.github/workflows/db-backup.yml`:
- הוא שומר העתק של כל הנתונים (אירועים, אורחים, שולחנות, תקציב, חשבונות משתמשים).
- הקובץ מוצפן ב-AES-256, ונשמר 30 יום בלשונית **Actions**, תחת הריצה של אותו לילה, בקטע **Artifacts**.
- במאגר הקוד עצמו לא נשמר שום נתון, ושום נתון לא מודפס ללוג.

## הגדרה חד-פעמית

ב-GitHub: **Settings → Secrets and variables → Actions → New repository secret**

| שם | מה שמים |
|---|---|
| `SUPABASE_DB_URL` | ב-Supabase: **Connect → Session pooler → URI**, ובמקום `[YOUR-PASSWORD]` את הסיסמה של מסד הנתונים (אפשר לאפס אותה ב-**Settings → Database**) |
| `BACKUP_PASSPHRASE` | סיסמה ארוכה (לפחות 16 תווים) להצפנת הגיבוי. **שומרים אותה במקום בטוח**: בלעדיה אי אפשר לפתוח אף גיבוי |

בדיקה: **Actions → גיבוי מסד נתונים → Run workflow**. אחרי כדקה הריצה מסתיימת בירוק, ומופיע בה Artifact.

## שחזור

1. מורידים את ה-Artifact של התאריך הרצוי מלשונית Actions, ופותחים את ה-zip.
2. מפענחים (נשאלים על `BACKUP_PASSPHRASE`):
   ```
   gpg -d sidor-db-YYYY-MM-DD.dump.gpg > db.dump
   ```
3. בודקים מה יש בגיבוי:
   ```
   pg_restore --list db.dump
   ```
4. משחזרים (כדאי קודם לפרויקט Supabase חדש לבדיקה, ולא ישר לפרויקט החי):
   ```
   pg_restore --no-owner --no-privileges --clean --if-exists -d "<connection string>" db.dump
   ```
   כדי לשחזר רק טבלה אחת (למשל אורחים שנמחקו): `--table=guests --data-only`.

אחרי השחזור מוחקים את `db.dump` מהמחשב, כי הוא לא מוצפן.
