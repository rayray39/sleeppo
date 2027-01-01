# UI
This document briefly describes how the interface will look like and the components that make up each screen.  

- refer to `references/architecture.md` for architecture overview.

## Rules:
- use components from shadcn.

### Color schemes and Fonts:
- use zinc-900 (#18181b) for all text colors (texts that are not inside buttons).
- use zinc-100 (#f4f4f5) for the background colours of the table and dialog.
- use white as the main background color for the app.
- use 'JetBrains Mono' as the default font family.
- use the default theme for all buttons.

### Components
This section lists the specific shadcn components for each page and what they do.

Reusable components for Logs page:
- `src/app/logs/_components/RecordSleepLogDialog.tsx`
- `src/app/logs/_components/SleepRecordsTable.tsx`

The rest of the components are not specific to any page, thus they do not need to be stored under 
`src/components`. Just use a generic primitive with their ids updated to the ones stated below, for 
identification.  

#### List of components (id, description):

Buttons (https://ui.shadcn.com/docs/components/base/button):
- `goToAnalyticsPageButton`, routes to the analytics page
- `goToLogsPageButton`, routes to the logs page
- `logSleepRecordButton`, opens the dialog to log a sleep record
- `saveSleepLogButton`, saves the sleep log to database
- `editSleepLogButton`, edit a sleep log entry

ButtonGroup (https://ui.shadcn.com/docs/components/base/button-group):
- `homePageButtonGroup`, button group containing `goToAnalyticsPageButton` and `goToLogsPageButton`

Table (https://ui.shadcn.com/docs/components/base/table):
- `sleepRecordsTable`, table containing the sleep records for the past 7 days

Dialog (https://ui.shadcn.com/docs/components/base/dialog):
- `recordSleepLogDialog`, the dialog containing a textarea and a slider

Calendar (https://ui.shadcn.com/docs/components/base/calendar):
- `sleepRecordDatePicker`, the user selected date for the sleep record 

Textarea (https://ui.shadcn.com/docs/components/base/field#textarea):
- `sleepLogTextArea`, contains user written sleep notes

Slider (https://ui.shadcn.com/docs/components/base/field#textarea):
- `sleepQualitySlider`, slider to indicate quality of sleep rating

## Pages
1. Home page

UI components that will be on this page:
- a button group (`homePageButtonGroup`):
    - first button (on the left), `goToAnalyticsPageButton` button
    - second button (on the right), `goToLogsPageButton` button

2. Logs page

UI components that will be on this page:
- `sleepRecordsTable`
    - `editSleepLogButton`
- `logSleepRecordButton`
- `recordSleepLogDialog`
    - `sleepRecordDatePicker`
    - `sleepLogTextArea`
    - `sleepQualitySlider`
    - `saveSleepLogButton`

### sleepRecordsTable
- first col: (Created At): date, displayed in DD/MM/YYYY, in order of recency (newest log is at the top).
- second col (Sleep Log): truncated sleep log, showing first 20 chars ending with ellipsis.
- third col (Quality): quality of sleep rating, shown as a number (1-5).
- forth col: `editSleepLogButton`

### logSleepRecordButton
- text inside the button: "Record"
- this button is part of the Dialog's 'DialogTrigger' render attribute.

### recordSleepLogDialog
UI components that will be inside the dialog:
- `sleepRecordDatePicker`
- `sleepLogTextArea`
- `sleepQualitySlider`
- `saveSleepLogButton`

The dialog that I want has this composition:

Dialog
├── DialogTrigger (render = logSleepRecordButton)
└── DialogContent
    ├── DialogHeader
    │   ├── DialogTitle: "Sleep log for {sleepRecordDatePicker}"
    │   ├── DialogDescription: "Write how you felt and rate the quality of your sleep."
    |   └── FieldGroup:
    |       ├── Field
    |       │   ├── FieldLabel (htmlFor = "sleepLogTextArea", "Sleep Log")
    |       │   ├── Textarea (id = "sleepLogTextArea", rows = 6)
    |       │   └── FieldError (textarea cannot be empty when the saveSleepLogButton is clicked)
    |       └── Field
    |           ├── FieldLabel (htmlFor = "sleepQualitySlider", "Rate your sleep (1 - 5).")
    |           └── Slider (id = "sleepQualitySlider", min = 1, max = 5, step = 1)
    └── DialogFooter
        ├── DialogClose (render = an outline button with text "Cancel")
        └── saveSleepLogButton: (text = "Save record", onCllick = )
