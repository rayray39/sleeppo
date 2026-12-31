# UI
This document briefly describes how the interface will look like and the components that make up each screen.  

- refer to `references/architecture.md` for architecture overview.
- refer to `references/logic.md` for business logic, how components affect each other.

## Rules:
- use components from shadcn.

### Color schemes and Fonts:
- use zinc-900 (#18181b) for all text colors (texts that are not inside buttons).
- use zinc-100 (#f4f4f5) for the background colours of the table and dialog.
- use white as the main background color for the app.
- use 'JetBrains Mono' as the default font family.
- all buttons are to be zinc-900 (#18181b), and the text colors inside the buttons are to be white. 

### Components
- All components on each respective screen is centered vertically and horizontally.
- The number order of the components represent their vertical ordering (e.g. component 1 is vertically on top of component 2).  

## Main screen
Components:
1. main name of the app, 'Sleeppo', placed at the top of the screen.
2. table that shows last 7 days of sleep logs
    - first col (Date): date in order of recency (newest log is at the top).
    - second col (Sleep Log): truncated sleep log, showing first 20 chars ending with ellipsis.
    - third col (Quality): quality of sleep rating, shown as a number (1-5).
    - forth col: edit button.
3. log button, placed at the bottom of the screen, that opens up the Log dialog when clicked.

specific shadcn components:
- Table, https://ui.shadcn.com/docs/components/base/table
- Button, https://ui.shadcn.com/docs/components/base/button

## Log dialog
Components:
1. a text, that says "sleep log for: DATE", where DATE is in DD/MM/YYYY.
2. a textbox, for the user to type in their sleep log (describe how their sleep felt and other notes).
3. a slider, for the user to rate their sleep quality from 1 (very bad) - 5 (very good), default to 3.
4. a row of 2 buttons, a cancel button and a submit button.

specific shadcn components:
- Dialog, https://ui.shadcn.com/docs/components/base/dialog
- Textarea, https://ui.shadcn.com/docs/components/base/textarea
- Slider, https://ui.shadcn.com/docs/components/base/slider
- Button, https://ui.shadcn.com/docs/components/base/button
