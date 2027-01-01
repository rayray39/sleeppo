# Overview
Sleeppo is a sleep-logging web app.  
Designed with the intention of logging my sleeps to keep track of sleep quality.  
In an effort to improve sleep quality.  

Core features:
- log sleep records, including rate quality of sleep
- edit sleep records
- always display sleep records for the past 7 days

- refer to `references/ui.md` for UI decisions and components

## Pages

### Home Page

Navigating to the Analytics page:
- clicking on `goToAnalyticsPageButton` does nothing. The button is clickable but there is no event handler that will route the user to any page.

Navigating to the Logs page:
- clicking on `goToLogsPageButton` routes the user to the Logs page.

### Analytics Page
- does not exists for now

### Logs Page
This page displays the user's last 7 days of sleep records as a table. The user is also able to log a new sleep record and add to the table.

Use a fake dataset, with 7 entries, to load the table with initial data so that it can be viewed.

#### Behavior and flow

The sleep records table:
- the `sleepRecordsTable` always only shows 7 rows of data, representing the last 7 days of sleep records. The records are ordered from latest to earliest (latest date is at the top).
- the edit button on the forth col of each row, is an edit icon from shadcn. 
- Clicking on the edit button, opens up the same sleep log dialog, with the previous sleep record populated in the textarea and the slider is also set to the quality rating that was set before.
- closing of the dialog/clicking on cancel will abort any edits made. Clicking on the save button will make a PATCH request to update the editedAt field to the current date.

The record sleep log dialog:
- clicking on `logSleepRecordButton` opens up the dialog.
- the default value for `sleepRecordDatePicker` is always set to one day before today. (eg. when the dialog is opened, and today's date is 01/01/2027, the date that shows will be 31/12/2026).
- after opening the `sleepRecordDatePicker`, if the user selected a date (within the past 7 days) that already has a sleep record, tell the user to edit that entry from the table rather than creating a new entry. Do not allow creating a new entry. 
- Do not allow selection of dates that are greater than 7 days ago, so users cannot edit sleep records beyond the past 7 days.  
- if the `saveSleepLogButton` is clicked on without the `sleepLogTextArea` being filled, mark the textarea with 'data-invalid' and 'aria-invalid' and include an error line like "sleep log cannot be empty."
- if the cancel button is clicked on, that triggers the closing of the dialog, abort and do not save the sleep record.

#### Route Handlers
For Logs page:
- `src/app/api/database/route.js` 
    - GET: retrieves the latest 7 days of sleep records from database.
    - POST: adds a new sleep record row to the database.
    - PATCH: updates the sleep record's editedAt date, if edited.

#### Database schema
id: string                  // unique id of the entry
createdAt: Date             // date that entry was created
editedAt: Date              // date that entry was edited, equals to createdAt when entry was first created
sleepLog: string            // the content of the sleep record
sleepQuality: number        // the quality rating of sleep

