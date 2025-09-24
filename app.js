// Notes App JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const noteText = document.getElementById('noteText');
    const tagInput = document.getElementById('tagInput');
    const addNoteBtn = document.getElementById('addNoteBtn');
    const notesList = document.getElementById('notesList');
    const searchInput = document.getElementById('searchInput');
    const themeToggle = document.getElementById('theme-toggle');
    const exportBtn = document.getElementById('exportBtn');
    const importFile = document.getElementById('importFile');
    const tagFilterContainer = document.getElementById('tagFilterContainer');

    // Load notes from localStorage
    let notes = JSON.parse(localStorage.getItem('notesAppNotes') || '[]');
    let currentFilterTag = null;

    // Initial Render
    renderTagFilters();
    renderNotes();

    // --- Event Listeners ---

    addNoteBtn.addEventListener('click', function() {
        const text = noteText.value.trim();
        if (text) {
            const tags = tagInput.value.split(',')
                .map(tag => tag.trim())
                .filter(tag => tag.length > 0);

            const now = Date.now();
            notes.unshift({ text, id: now, createdAt: now, updatedAt: now, isPinned: false, tags });
            
            noteText.value = '';
            tagInput.value = '';

            saveNotes();
            renderNotes();
        }
    });

    searchInput.addEventListener('input', function(e) {
        renderNotes(e.target.value.toLowerCase());
    });

    exportBtn.addEventListener('click', exportNotes);
    importFile.addEventListener('change', importNotes);

    // --- Core Functions ---

    function renderNotes(searchTerm = '') {
        notesList.innerHTML = '';

        // 1. Filter by tag if a filter is active
        const tagFilteredNotes = currentFilterTag
            ? notes.filter(note => note.tags && note.tags.includes(currentFilterTag))
            : notes;

        // 2. Filter by search term
        const searchFilteredNotes = tagFilteredNotes.filter(note => 
            note.text.toLowerCase().includes(searchTerm) || 
            (note.tags && note.tags.join(' ').toLowerCase().includes(searchTerm))
        );

        // 3. Sort by pinned status, then by last updated
        const sortedNotes = [...searchFilteredNotes].sort((a, b) => {
            if (a.isPinned !== b.isPinned) {
                return b.isPinned - a.isPinned;
            }
            return b.updatedAt - a.updatedAt;
        });

        const filteredNotes = sortedNotes;

        if (filteredNotes.length === 0) {
            let message = 'No notes yet. Add one above!';
            if (notes.length > 0) {
                if (currentFilterTag && searchTerm) {
                    message = `No notes with tag "${currentFilterTag}" match your search.`;
                } else if (currentFilterTag) {
                    message = `No notes found with the tag "${currentFilterTag}".`;
                } else if (searchTerm) {
                    message = 'No notes match your search.';
                }
            }
            notesList.innerHTML = `<p style="text-align:center;color:var(--placeholder-color);">
                ${message}
            </p>`;
            return;
        }

        filteredNotes.forEach(note => {
            const noteDiv = document.createElement('div');
            noteDiv.className = `note ${note.isPinned ? 'pinned' : ''}`;
            noteDiv.innerHTML = `
                <div class="note-content">${marked.parse(note.text)}</div>
                <textarea class="note-edit-input" style="display:none;">${note.text}</textarea>
                <div class="tags-container">${(note.tags || []).map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>
                <button class="pin-btn ${note.isPinned ? 'pinned' : ''}" data-id="${note.id}">${note.isPinned ? 'Unpin' : 'Pin'}</button>
                <button class="edit-btn" data-id="${note.id}">Edit</button>
                <button class="delete-btn" data-id="${note.id}">Delete</button> 
                <span class="note-timestamp">${formatTimestamp(note.updatedAt)}</span>
            `;
            notesList.appendChild(noteDiv);
        });
    }

    notesList.addEventListener('click', function(e) {
        if (e.target.classList.contains('delete-btn')) {
            // Added a confirmation dialog for a better UX
            if (confirm('Are you sure you want to delete this note?')) {
                const id = Number(e.target.getAttribute('data-id'));
                notes = notes.filter(note => note.id !== id);
                saveNotes();
                renderNotes(searchInput.value.toLowerCase());
                renderTagFilters();
            }
        } else if (e.target.classList.contains('edit-btn')) {
            const noteDiv = e.target.closest('.note');
            const noteContent = noteDiv.querySelector('.note-content');
            const editInput = noteDiv.querySelector('.note-edit-input');

            noteContent.style.display = 'none';
            editInput.style.display = 'block';
            editInput.focus();

            e.target.textContent = 'Save';
            e.target.classList.remove('edit-btn');
            e.target.classList.add('save-btn');

            // Also show tags for editing
            const id = Number(e.target.getAttribute('data-id'));
            const note = notes.find(n => n.id === id);
            const tagsContainer = noteDiv.querySelector('.tags-container');
            tagsContainer.innerHTML = `<input class="tag-edit-input" value="${(note.tags || []).join(', ')}">`;

        } else if (e.target.classList.contains('save-btn')) {
            const id = Number(e.target.getAttribute('data-id'));
            const noteDiv = e.target.closest('.note');
            const editInput = noteDiv.querySelector('.note-edit-input');
            const tagEditInput = noteDiv.querySelector('.tag-edit-input');

            const note = notes.find(n => n.id === id);
            note.text = editInput.value.trim();
            
            if (tagEditInput) {
                note.tags = tagEditInput.value.split(',')
                    .map(tag => tag.trim())
                    .filter(tag => tag.length > 0);
            }

            note.updatedAt = Date.now();
            saveNotes();
            renderNotes(); // Re-render to show the updated static note
        }
    });

    function saveNotes() {
        localStorage.setItem('notesAppNotes', JSON.stringify(notes));
        renderTagFilters();
    }

    // --- Tag Filtering ---

    function renderTagFilters() {
        const allTags = new Set(notes.flatMap(note => note.tags || []));
        tagFilterContainer.innerHTML = '';
        if (allTags.size > 0) {
            const clearFilter = document.createElement('span');
            clearFilter.className = 'tag-filter';
            clearFilter.textContent = 'All Notes';
            if (currentFilterTag === null) {
                clearFilter.classList.add('active');
            }
            clearFilter.addEventListener('click', () => {
                currentFilterTag = null;
                renderNotes(searchInput.value.toLowerCase());
                renderTagFilters();
            });
            tagFilterContainer.appendChild(clearFilter);

            allTags.forEach(tag => {
                const tagEl = document.createElement('span');
                tagEl.className = 'tag-filter';
                tagEl.textContent = tag;
                if (tag === currentFilterTag) {
                    tagEl.classList.add('active');
                }
                tagEl.addEventListener('click', () => {
                    currentFilterTag = tag;
                    renderNotes(searchInput.value.toLowerCase());
                    renderTagFilters();
                });
                tagFilterContainer.appendChild(tagEl);
            });
        }
    }

    // --- Import / Export ---

    function exportNotes() {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "notes_backup.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    }

    function importNotes(event) {
        const fileReader = new FileReader();
        fileReader.onload = function(e) {
            const importedNotes = JSON.parse(e.target.result);
            notes = importedNotes; // Or merge: notes = [...notes, ...importedNotes];
            saveNotes();
            renderNotes();
        };
        fileReader.readAsText(event.target.files[0]);
    }

    // --- Helper Functions ---

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function formatTimestamp(timestamp) {
        const date = new Date(timestamp);
        return `Last updated: ${date.toLocaleDateString()} ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
    }

    // --- Theme Switcher Logic ---

    function applyTheme(theme) {
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            themeToggle.checked = true;
        } else {
            document.body.classList.remove('dark-mode');
            themeToggle.checked = false;
        }
    }

    themeToggle.addEventListener('change', function() {
        const theme = this.checked ? 'dark' : 'light';
        localStorage.setItem('notesAppTheme', theme);
        applyTheme(theme);
    });

    // Load saved theme on startup
    const savedTheme = localStorage.getItem('notesAppTheme') || 'light';
    applyTheme(savedTheme);

});
