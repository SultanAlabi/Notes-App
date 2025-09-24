# Notes App

A simple and elegant web-based notes application that allows you to create, edit, delete, and search your notes. It features a clean user interface, persistent storage using your browser's `localStorage`, and a dark/light theme switcher.

## Features

- **Create Notes**: Quickly add new notes through a simple textarea.
- **Rich Text with Markdown**: Write notes using Markdown for headings, lists, bold, italics, and more.
- **Edit Notes**: Seamlessly edit your notes in-place by clicking the "Edit" button.
- **Delete Notes**: Remove notes you no longer need with a confirmation prompt for safety.
- **Pin Important Notes**: Pin your most important notes to the top of the list for easy access.
- **Tagging and Filtering**: Assign multiple tags to your notes and filter your view by clicking on a tag.
- **Search Functionality**: Instantly find notes by typing in the search bar. The list filters as you type.
- **Persistent Storage**: Your notes are automatically saved to your browser's `localStorage`, so they'll be there when you return.
- **Dark/Light Mode**: Switch between a light and dark theme for comfortable viewing. Your theme preference is also saved.
- **Timestamps**: Each note displays when it was last updated.
- **Import/Export**: Backup your notes to a JSON file and import them back anytime.
- **Responsive Design**: The app is designed to work well on both desktop and mobile browsers.

## How to Use

1.  Clone this repository or download the project files (`index.html`, `style.css`, `app.js`).
2.  Open the `index.html` file directly in your favorite web browser (an internet connection is required for the Markdown library).
3.  That's it! You can start taking notes.

## Technologies Used

- **HTML5**: For the structure of the application.
- **CSS3**: For styling, including CSS Variables for easy theming (dark/light modes).
- **Vanilla JavaScript (ES6+)**: For all the application logic, including DOM manipulation and interaction with `localStorage`.
- **Marked.js**: A lightweight library for parsing Markdown and rendering it as HTML.