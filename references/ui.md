# UI
This document briefly describes how the interface will look like and the components that make up each screen.  

- All components on each respective screen is centered vertically and horizontally.
- The number order of the components represent their vertical ordering (e.g. component 1 is vertically on top of component 2).  

## Main screen
Components:
1. main name of the app, 'Sleeppo', placed at the top of the screen.
2. table that shows last 7 days of sleep logs
    - first col: date in order of recency (newest log is at the top).
    - second col: truncated sleep log, showing first 20 chars ending with ellipsis.
    - third col: quality of sleep rating, shown as a number (1-5).
    - forth col: edit button.
3. log button, placed at the bottom of the screen, that takes the user to the Log screen

## Log screen
Components:
1. a text, that says "sleep log for: DATE", where DATE is in DD/MM/YYYY.
2. a textbox, for the user to type in their sleep log (describe how their sleep felt and other notes).
3. a slider, for the user to rate their sleep quality from 1 (very bad) - 5 (very good).
