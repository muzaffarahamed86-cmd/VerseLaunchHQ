/**
 * VerseLaunch HQ - Visual Page Editor
 * Lightweight drag-drop, inline editing, section management
 *
 * Toggle: Press Ctrl+Shift+E or click the edit button
 */

(function() {
    'use strict';

    // Editor State
    const EditorState = {
        isActive: false,
        isDragging: false,
        draggedElement: null,
        history: [],
        historyIndex: -1,
        maxHistory: 50
    };

    // Create Editor UI
    function createEditorUI() {
        // Editor Toggle Button
        const toggleBtn = document.createElement('button');
        toggleBtn.id = 'editor-toggle';
        toggleBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>';
        toggleBtn.title = 'Toggle Editor (Ctrl+Shift+E)';
        document.body.appendChild(toggleBtn);

        // Editor Toolbar
        const toolbar = document.createElement('div');
        toolbar.id = 'editor-toolbar';
        toolbar.innerHTML = `
            <div class="editor-toolbar-group">
                <span class="editor-label">EDIT MODE</span>
            </div>
            <div class="editor-toolbar-group">
                <button id="editor-undo" title="Undo (Ctrl+Z)" disabled>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>
                </button>
                <button id="editor-redo" title="Redo (Ctrl+Y)" disabled>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13"/></svg>
                </button>
            </div>
            <div class="editor-toolbar-group">
                <button id="editor-add-section" title="Add Section">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
                    <span>Add Section</span>
                </button>
            </div>
            <div class="editor-toolbar-group">
                <button id="editor-save" title="Save Changes">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                    <span>Save</span>
                </button>
                <button id="editor-export" title="Export HTML">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    <span>Export</span>
                </button>
            </div>
            <div class="editor-toolbar-group">
                <button id="editor-close" title="Exit Editor">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
            </div>
        `;
        document.body.appendChild(toolbar);

        // Section Menu (appears when hovering sections)
        const sectionMenu = document.createElement('div');
        sectionMenu.id = 'section-menu';
        sectionMenu.innerHTML = `
            <button class="section-menu-btn" data-action="move-up" title="Move Up">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>
            </button>
            <button class="section-menu-btn" data-action="move-down" title="Move Down">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <button class="section-menu-btn" data-action="duplicate" title="Duplicate">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            </button>
            <button class="section-menu-btn" data-action="delete" title="Delete Section">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
            <span class="section-menu-drag" title="Drag to reorder">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></svg>
            </span>
        `;
        document.body.appendChild(sectionMenu);

        // Add Section Modal
        const modal = document.createElement('div');
        modal.id = 'editor-modal';
        modal.innerHTML = `
            <div class="editor-modal-content">
                <div class="editor-modal-header">
                    <h3>Add New Section</h3>
                    <button class="editor-modal-close">&times;</button>
                </div>
                <div class="editor-modal-body">
                    <div class="section-templates">
                        <button class="section-template" data-template="hero">
                            <div class="template-preview hero-preview"></div>
                            <span>Hero Section</span>
                        </button>
                        <button class="section-template" data-template="text">
                            <div class="template-preview text-preview"></div>
                            <span>Text Block</span>
                        </button>
                        <button class="section-template" data-template="features">
                            <div class="template-preview features-preview"></div>
                            <span>Features Grid</span>
                        </button>
                        <button class="section-template" data-template="cta">
                            <div class="template-preview cta-preview"></div>
                            <span>Call to Action</span>
                        </button>
                        <button class="section-template" data-template="testimonial">
                            <div class="template-preview testimonial-preview"></div>
                            <span>Testimonial</span>
                        </button>
                        <button class="section-template" data-template="faq">
                            <div class="template-preview faq-preview"></div>
                            <span>FAQ Section</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Toast Notification
        const toast = document.createElement('div');
        toast.id = 'editor-toast';
        document.body.appendChild(toast);
    }

    // Toggle Editor Mode
    function toggleEditor() {
        EditorState.isActive = !EditorState.isActive;
        document.body.classList.toggle('editor-active', EditorState.isActive);

        if (EditorState.isActive) {
            enableEditing();
            saveToHistory();
        } else {
            disableEditing();
        }
    }

    // Enable Editing
    function enableEditing() {
        // Make text elements editable
        const editableSelectors = 'h1, h2, h3, h4, h5, h6, p, span, li, a, button';
        document.querySelectorAll(editableSelectors).forEach(el => {
            if (!el.closest('#editor-toolbar, #editor-modal, #section-menu, #editor-toggle, #editor-toast')) {
                el.setAttribute('contenteditable', 'true');
                el.classList.add('editable');
            }
        });

        // Mark sections as draggable
        document.querySelectorAll('section, header, footer').forEach(section => {
            section.classList.add('editor-section');
            section.setAttribute('draggable', 'true');
        });

        // Add section hover handlers
        setupSectionHover();
        setupDragAndDrop();
    }

    // Disable Editing
    function disableEditing() {
        document.querySelectorAll('[contenteditable]').forEach(el => {
            el.removeAttribute('contenteditable');
            el.classList.remove('editable');
        });

        document.querySelectorAll('.editor-section').forEach(section => {
            section.classList.remove('editor-section', 'editor-section-hover');
            section.removeAttribute('draggable');
        });

        document.getElementById('section-menu').style.display = 'none';
    }

    // Section Hover Menu
    function setupSectionHover() {
        const sectionMenu = document.getElementById('section-menu');
        let currentSection = null;

        document.querySelectorAll('.editor-section').forEach(section => {
            section.addEventListener('mouseenter', function(e) {
                if (!EditorState.isActive || EditorState.isDragging) return;
                currentSection = section;
                section.classList.add('editor-section-hover');

                const rect = section.getBoundingClientRect();
                sectionMenu.style.display = 'flex';
                sectionMenu.style.top = (rect.top + window.scrollY + 10) + 'px';
                sectionMenu.style.right = '20px';
                sectionMenu.dataset.section = Array.from(document.querySelectorAll('.editor-section')).indexOf(section);
            });

            section.addEventListener('mouseleave', function(e) {
                if (!e.relatedTarget || !e.relatedTarget.closest('#section-menu')) {
                    section.classList.remove('editor-section-hover');
                    setTimeout(() => {
                        if (!sectionMenu.matches(':hover')) {
                            sectionMenu.style.display = 'none';
                        }
                    }, 100);
                }
            });
        });

        sectionMenu.addEventListener('mouseleave', function() {
            this.style.display = 'none';
            if (currentSection) {
                currentSection.classList.remove('editor-section-hover');
            }
        });

        // Section menu actions
        sectionMenu.querySelectorAll('.section-menu-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const action = this.dataset.action;
                const sectionIndex = parseInt(sectionMenu.dataset.section);
                const sections = document.querySelectorAll('.editor-section');
                const section = sections[sectionIndex];

                if (!section) return;

                saveToHistory();

                switch(action) {
                    case 'move-up':
                        if (section.previousElementSibling && section.previousElementSibling.classList.contains('editor-section')) {
                            section.parentNode.insertBefore(section, section.previousElementSibling);
                        }
                        break;
                    case 'move-down':
                        if (section.nextElementSibling && section.nextElementSibling.classList.contains('editor-section')) {
                            section.parentNode.insertBefore(section.nextElementSibling, section);
                        }
                        break;
                    case 'duplicate':
                        const clone = section.cloneNode(true);
                        section.parentNode.insertBefore(clone, section.nextSibling);
                        setupSectionHover();
                        setupDragAndDrop();
                        break;
                    case 'delete':
                        if (confirm('Delete this section?')) {
                            section.remove();
                        }
                        break;
                }

                sectionMenu.style.display = 'none';
                showToast('Section updated');
            });
        });
    }

    // Drag and Drop
    function setupDragAndDrop() {
        const sections = document.querySelectorAll('.editor-section');
        let placeholder = null;

        sections.forEach(section => {
            section.addEventListener('dragstart', function(e) {
                if (!EditorState.isActive) return;
                EditorState.isDragging = true;
                EditorState.draggedElement = section;
                section.classList.add('dragging');

                placeholder = document.createElement('div');
                placeholder.className = 'drag-placeholder';
                placeholder.style.height = section.offsetHeight + 'px';

                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/html', section.outerHTML);

                setTimeout(() => {
                    section.style.display = 'none';
                    section.parentNode.insertBefore(placeholder, section);
                }, 0);
            });

            section.addEventListener('dragend', function() {
                EditorState.isDragging = false;
                section.classList.remove('dragging');
                section.style.display = '';

                if (placeholder && placeholder.parentNode) {
                    placeholder.parentNode.insertBefore(section, placeholder);
                    placeholder.remove();
                }

                document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
                saveToHistory();
                showToast('Section moved');
            });

            section.addEventListener('dragover', function(e) {
                if (!EditorState.isActive || section === EditorState.draggedElement) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';

                const rect = section.getBoundingClientRect();
                const midpoint = rect.top + rect.height / 2;

                if (placeholder) {
                    if (e.clientY < midpoint) {
                        section.parentNode.insertBefore(placeholder, section);
                    } else {
                        section.parentNode.insertBefore(placeholder, section.nextSibling);
                    }
                }
            });

            section.addEventListener('dragenter', function(e) {
                if (section !== EditorState.draggedElement) {
                    section.classList.add('drag-over');
                }
            });

            section.addEventListener('dragleave', function() {
                section.classList.remove('drag-over');
            });
        });
    }

    // History Management
    function saveToHistory() {
        const content = document.body.innerHTML;

        // Remove future states if we're not at the end
        if (EditorState.historyIndex < EditorState.history.length - 1) {
            EditorState.history = EditorState.history.slice(0, EditorState.historyIndex + 1);
        }

        EditorState.history.push(content);

        if (EditorState.history.length > EditorState.maxHistory) {
            EditorState.history.shift();
        }

        EditorState.historyIndex = EditorState.history.length - 1;
        updateHistoryButtons();
    }

    function undo() {
        if (EditorState.historyIndex > 0) {
            EditorState.historyIndex--;
            restoreFromHistory();
        }
    }

    function redo() {
        if (EditorState.historyIndex < EditorState.history.length - 1) {
            EditorState.historyIndex++;
            restoreFromHistory();
        }
    }

    function restoreFromHistory() {
        const content = EditorState.history[EditorState.historyIndex];
        document.body.innerHTML = content;

        // Re-initialize editor UI
        createEditorUI();
        bindEvents();

        if (EditorState.isActive) {
            document.body.classList.add('editor-active');
            enableEditing();
        }

        updateHistoryButtons();
        showToast('Changes restored');
    }

    function updateHistoryButtons() {
        const undoBtn = document.getElementById('editor-undo');
        const redoBtn = document.getElementById('editor-redo');

        if (undoBtn) undoBtn.disabled = EditorState.historyIndex <= 0;
        if (redoBtn) redoBtn.disabled = EditorState.historyIndex >= EditorState.history.length - 1;
    }

    // Section Templates
    const sectionTemplates = {
        hero: `
            <header class="custom-hero" style="padding: 100px 0; background: linear-gradient(135deg, #1a3d2e 0%, #2d5a45 100%); color: white; text-align: center;">
                <div class="container">
                    <h1 style="color: white; margin-bottom: 1rem;">Your Headline Here</h1>
                    <p style="font-size: 1.25rem; opacity: 0.9; margin-bottom: 2rem;">Add your compelling subtitle or value proposition here.</p>
                    <a href="#" class="btn btn-primary">Call to Action</a>
                </div>
            </header>
        `,
        text: `
            <section style="padding: 60px 0;">
                <div class="container" style="max-width: 800px;">
                    <h2 style="text-align: center; margin-bottom: 1rem;">Section Title</h2>
                    <p style="text-align: center; color: #6b7280;">Add your content here. This is a simple text section that you can use for descriptions, about us content, or any other text-based information.</p>
                </div>
            </section>
        `,
        features: `
            <section style="padding: 60px 0; background-color: #f9fafb;">
                <div class="container">
                    <h2 style="text-align: center; margin-bottom: 2rem;">Features</h2>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 2rem;">
                        <div style="background: white; padding: 2rem; border-radius: 8px; text-align: center;">
                            <h4>Feature One</h4>
                            <p style="color: #6b7280;">Description of your first feature goes here.</p>
                        </div>
                        <div style="background: white; padding: 2rem; border-radius: 8px; text-align: center;">
                            <h4>Feature Two</h4>
                            <p style="color: #6b7280;">Description of your second feature goes here.</p>
                        </div>
                        <div style="background: white; padding: 2rem; border-radius: 8px; text-align: center;">
                            <h4>Feature Three</h4>
                            <p style="color: #6b7280;">Description of your third feature goes here.</p>
                        </div>
                    </div>
                </div>
            </section>
        `,
        cta: `
            <section style="padding: 80px 0; background: linear-gradient(135deg, #c9a227 0%, #e3bc3d 100%); text-align: center;">
                <div class="container">
                    <h2 style="margin-bottom: 1rem;">Ready to Get Started?</h2>
                    <p style="margin-bottom: 2rem; max-width: 600px; margin-left: auto; margin-right: auto;">Take the next step today. We're here to help you succeed.</p>
                    <a href="#contact" class="btn" style="background: #1a3d2e; color: white; padding: 1rem 2rem; border-radius: 8px; text-decoration: none;">Contact Us Now</a>
                </div>
            </section>
        `,
        testimonial: `
            <section style="padding: 80px 0; background-color: #f9fafb;">
                <div class="container" style="max-width: 800px; text-align: center;">
                    <h2 style="margin-bottom: 2rem;">What Our Clients Say</h2>
                    <blockquote style="font-size: 1.25rem; font-style: italic; color: #374151; margin-bottom: 1.5rem;">"This is an amazing testimonial from a satisfied customer. Add real feedback here to build trust with your visitors."</blockquote>
                    <p style="font-weight: 600;">- Customer Name</p>
                    <p style="color: #6b7280;">Position, Company</p>
                </div>
            </section>
        `,
        faq: `
            <section style="padding: 60px 0;">
                <div class="container" style="max-width: 800px;">
                    <h2 style="text-align: center; margin-bottom: 2rem;">Frequently Asked Questions</h2>
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        <div style="background: #f9fafb; padding: 1.5rem; border-radius: 8px;">
                            <h4 style="margin-bottom: 0.5rem;">Question one goes here?</h4>
                            <p style="color: #6b7280; margin: 0;">Answer to the first question. Make it helpful and informative.</p>
                        </div>
                        <div style="background: #f9fafb; padding: 1.5rem; border-radius: 8px;">
                            <h4 style="margin-bottom: 0.5rem;">Question two goes here?</h4>
                            <p style="color: #6b7280; margin: 0;">Answer to the second question. Keep it clear and concise.</p>
                        </div>
                        <div style="background: #f9fafb; padding: 1.5rem; border-radius: 8px;">
                            <h4 style="margin-bottom: 0.5rem;">Question three goes here?</h4>
                            <p style="color: #6b7280; margin: 0;">Answer to the third question. Address common concerns.</p>
                        </div>
                    </div>
                </div>
            </section>
        `
    };

    function addSection(templateName) {
        const template = sectionTemplates[templateName];
        if (!template) return;

        saveToHistory();

        const temp = document.createElement('div');
        temp.innerHTML = template.trim();
        const newSection = temp.firstChild;

        // Insert before footer or at end
        const footer = document.querySelector('footer');
        if (footer) {
            footer.parentNode.insertBefore(newSection, footer);
        } else {
            document.body.appendChild(newSection);
        }

        // Re-enable editing for new section
        newSection.classList.add('editor-section');
        newSection.setAttribute('draggable', 'true');

        newSection.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, li, a, button').forEach(el => {
            el.setAttribute('contenteditable', 'true');
            el.classList.add('editable');
        });

        setupSectionHover();
        setupDragAndDrop();

        // Scroll to new section
        newSection.scrollIntoView({ behavior: 'smooth', block: 'center' });

        closeModal();
        showToast('Section added');
    }

    // Save & Export
    function saveChanges() {
        // Clone body and clean up editor elements
        const clone = document.body.cloneNode(true);

        // Remove editor UI elements
        const editorElements = clone.querySelectorAll('#editor-toggle, #editor-toolbar, #section-menu, #editor-modal, #editor-toast');
        editorElements.forEach(el => el.remove());

        // Remove editor classes and attributes
        clone.classList.remove('editor-active');
        clone.querySelectorAll('[contenteditable]').forEach(el => {
            el.removeAttribute('contenteditable');
            el.classList.remove('editable');
        });
        clone.querySelectorAll('.editor-section').forEach(el => {
            el.classList.remove('editor-section', 'editor-section-hover');
            el.removeAttribute('draggable');
        });

        // Save to localStorage
        const cleanHTML = clone.innerHTML;
        localStorage.setItem('verselaunch_page_content', cleanHTML);
        localStorage.setItem('verselaunch_saved_date', new Date().toISOString());

        showToast('Changes saved to browser!');
    }

    function exportHTML() {
        // Get full page HTML
        const clone = document.documentElement.cloneNode(true);

        // Remove editor elements
        const editorElements = clone.querySelectorAll('#editor-toggle, #editor-toolbar, #section-menu, #editor-modal, #editor-toast, link[href*="editor"], script[src*="editor"]');
        editorElements.forEach(el => el.remove());

        // Clean up editor attributes
        clone.querySelector('body').classList.remove('editor-active');
        clone.querySelectorAll('[contenteditable]').forEach(el => {
            el.removeAttribute('contenteditable');
            el.classList.remove('editable');
        });
        clone.querySelectorAll('.editor-section').forEach(el => {
            el.classList.remove('editor-section', 'editor-section-hover');
            el.removeAttribute('draggable');
        });

        const fullHTML = '<!DOCTYPE html>\n' + clone.outerHTML;

        // Download file
        const blob = new Blob([fullHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'index-edited.html';
        a.click();
        URL.revokeObjectURL(url);

        showToast('HTML exported!');
    }

    // Load saved content
    function loadSavedContent() {
        const saved = localStorage.getItem('verselaunch_page_content');
        if (saved && confirm('Load previously saved changes?')) {
            // Keep editor elements
            const editorToggle = document.getElementById('editor-toggle');
            const editorToolbar = document.getElementById('editor-toolbar');
            const sectionMenu = document.getElementById('section-menu');
            const editorModal = document.getElementById('editor-modal');
            const editorToast = document.getElementById('editor-toast');

            document.body.innerHTML = saved;

            // Re-add editor elements
            if (editorToggle) document.body.appendChild(editorToggle);
            if (editorToolbar) document.body.appendChild(editorToolbar);
            if (sectionMenu) document.body.appendChild(sectionMenu);
            if (editorModal) document.body.appendChild(editorModal);
            if (editorToast) document.body.appendChild(editorToast);

            showToast('Saved content loaded');
        }
    }

    // Modal
    function openModal() {
        document.getElementById('editor-modal').classList.add('active');
    }

    function closeModal() {
        document.getElementById('editor-modal').classList.remove('active');
    }

    // Toast
    function showToast(message) {
        const toast = document.getElementById('editor-toast');
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // Event Bindings
    function bindEvents() {
        // Toggle button
        document.getElementById('editor-toggle').addEventListener('click', toggleEditor);

        // Toolbar buttons
        document.getElementById('editor-close').addEventListener('click', toggleEditor);
        document.getElementById('editor-undo').addEventListener('click', undo);
        document.getElementById('editor-redo').addEventListener('click', redo);
        document.getElementById('editor-add-section').addEventListener('click', openModal);
        document.getElementById('editor-save').addEventListener('click', saveChanges);
        document.getElementById('editor-export').addEventListener('click', exportHTML);

        // Modal
        document.getElementById('editor-modal').addEventListener('click', function(e) {
            if (e.target === this) closeModal();
        });
        document.querySelector('.editor-modal-close').addEventListener('click', closeModal);

        // Section templates
        document.querySelectorAll('.section-template').forEach(btn => {
            btn.addEventListener('click', function() {
                addSection(this.dataset.template);
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', function(e) {
            // Ctrl+Shift+E - Toggle editor
            if (e.ctrlKey && e.shiftKey && e.key === 'E') {
                e.preventDefault();
                toggleEditor();
            }
            // Ctrl+Z - Undo (only in editor mode)
            if (EditorState.isActive && e.ctrlKey && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                undo();
            }
            // Ctrl+Y or Ctrl+Shift+Z - Redo
            if (EditorState.isActive && ((e.ctrlKey && e.key === 'y') || (e.ctrlKey && e.shiftKey && e.key === 'z'))) {
                e.preventDefault();
                redo();
            }
            // Escape - Close modal or exit editor
            if (e.key === 'Escape') {
                if (document.getElementById('editor-modal').classList.contains('active')) {
                    closeModal();
                }
            }
        });

        // Track changes for undo
        document.addEventListener('input', function(e) {
            if (EditorState.isActive && e.target.hasAttribute('contenteditable')) {
                clearTimeout(window.saveHistoryTimeout);
                window.saveHistoryTimeout = setTimeout(saveToHistory, 500);
            }
        });
    }

    // Initialize
    function init() {
        createEditorUI();
        bindEvents();

        // Check for saved content
        if (localStorage.getItem('verselaunch_page_content')) {
            setTimeout(loadSavedContent, 500);
        }
    }

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
