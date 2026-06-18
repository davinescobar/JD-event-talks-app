document.addEventListener('DOMContentLoaded', () => {
    const refreshBtn = document.getElementById('refresh-btn');
    const exportCsvBtn = document.getElementById('export-csv-btn');
    const notesContainer = document.getElementById('notes-container');
    let currentNotes = [];

    // Fetch initial notes
    fetchNotes();

    // Setup refresh button
    refreshBtn.addEventListener('click', () => {
        fetchNotes();
    });

    // Setup Export CSV button
    exportCsvBtn.addEventListener('click', () => {
        exportToCSV();
    });

    function exportToCSV() {
        if (!currentNotes || currentNotes.length === 0) {
            alert('No notes available to export.');
            return;
        }

        // CSV Header
        let csvContent = "data:text/csv;charset=utf-8,Title,Date,Link\n";

        currentNotes.forEach(note => {
            // Clean titles and formats for CSV
            const title = note.title.replace(/"/g, '""');
            const date = new Date(note.published).toISOString().split('T')[0];
            const link = note.link;
            
            csvContent += `"${title}","${date}","${link}"\n`;
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "bigquery_release_notes.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    async function fetchNotes() {
        // Set loading state
        refreshBtn.classList.add('spinning');
        refreshBtn.disabled = true;
        
        // Show loader if container is empty
        if (notesContainer.children.length === 0 || notesContainer.querySelector('.loading-state')) {
            notesContainer.innerHTML = `
                <div class="loading-state">
                    <div class="loader"></div>
                    <p>Fetching the latest BigQuery updates...</p>
                </div>
            `;
        }

        try {
            const response = await fetch('/api/notes');
            const data = await response.json();

            if (data.status === 'success') {
                currentNotes = data.data;
                renderNotes(currentNotes);
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error("Error fetching notes:", error);
            notesContainer.innerHTML = `
                <div class="error-state">
                    <i class="fa-solid fa-triangle-exclamation fa-3x" style="margin-bottom: 1rem;"></i>
                    <h3>Failed to load updates</h3>
                    <p>${error.message}</p>
                </div>
            `;
        } finally {
            // Remove loading state
            setTimeout(() => {
                refreshBtn.classList.remove('spinning');
                refreshBtn.disabled = false;
            }, 500); // Small delay to ensure animation looks smooth
        }
    }

    function renderNotes(notes) {
        if (!notes || notes.length === 0) {
            notesContainer.innerHTML = `
                <div class="note-card" style="text-align: center;">
                    <p>No release notes found.</p>
                </div>
            `;
            return;
        }

        notesContainer.innerHTML = '';

        notes.forEach((note, index) => {
            // Format date nicely
            const dateObj = new Date(note.published);
            const dateStr = dateObj.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            });

            // Clean HTML title if necessary
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = note.title;
            const plainTitle = tempDiv.textContent || tempDiv.innerText || "";

            // Create tweet intent text
            const tweetText = encodeURIComponent(`Check out this BigQuery update: ${plainTitle}\n\n`);
            const tweetUrl = encodeURIComponent(note.link);
            const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${tweetText}&url=${tweetUrl}&hashtags=BigQuery,GoogleCloud`;

            const card = document.createElement('div');
            card.className = 'note-card';
            // Stagger animation delay based on index
            card.style.animation = `fadeInUp 0.5s ease forwards ${index * 0.1}s`;
            card.style.opacity = '0'; // Initial state for animation

            card.innerHTML = `
                <div class="note-header">
                    <a href="${note.link}" target="_blank" class="note-title">${note.title}</a>
                    <span class="note-date"><i class="fa-regular fa-calendar" style="margin-right: 5px;"></i> ${dateStr}</span>
                </div>
                <div class="note-content">
                    ${note.content}
                </div>
                <div class="note-actions" style="display: flex; gap: 1rem;">
                    <button class="copy-btn" aria-label="Copy to clipboard" data-index="${index}">
                        <i class="fa-regular fa-copy"></i> Copy Note
                    </button>
                    <a href="${twitterIntentUrl}" target="_blank" class="tweet-btn" aria-label="Tweet this update">
                        <i class="fa-brands fa-twitter"></i> Tweet Update
                    </a>
                </div>
            `;

            notesContainer.appendChild(card);
        });

        // Add event listeners to copy buttons
        document.querySelectorAll('.copy-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.currentTarget.getAttribute('data-index');
                const note = notes[index];
                
                // Extract plain text from HTML content
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = note.content;
                const plainContent = tempDiv.textContent || tempDiv.innerText || "";
                
                const copyText = `${note.title}\nLink: ${note.link}\n\n${plainContent}`;
                
                navigator.clipboard.writeText(copyText).then(() => {
                    const originalHTML = e.currentTarget.innerHTML;
                    e.currentTarget.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                    e.currentTarget.style.backgroundColor = '#10b981'; // Green
                    e.currentTarget.style.borderColor = '#10b981';
                    
                    setTimeout(() => {
                        e.currentTarget.innerHTML = originalHTML;
                        e.currentTarget.style.backgroundColor = '';
                        e.currentTarget.style.borderColor = '';
                    }, 2000);
                }).catch(err => {
                    console.error('Failed to copy: ', err);
                });
            });
        });
    }
});

// Add animation keyframes dynamically
const style = document.createElement('style');
style.innerHTML = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);
