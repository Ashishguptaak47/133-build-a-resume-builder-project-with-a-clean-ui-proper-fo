document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('resume-form');
    const previewViewport = document.getElementById('resume-document');
    const templateSelect = document.getElementById('select-template');
    const btnLoadSample = document.getElementById('btn-load-sample');
    const btnExportJson = document.getElementById('btn-export-json');
    const inputImportJson = document.getElementById('input-import-json');
    const btnPrint = document.getElementById('btn-print');

    const btnAddExp = document.getElementById('btn-add-exp');
    const expContainer = document.getElementById('exp-container');

    const btnAddEdu = document.getElementById('btn-add-edu');
    const eduContainer = document.getElementById('edu-container');

    const btnAddProj = document.getElementById('btn-add-proj');
    const projContainer = document.getElementById('proj-container');

    let debounceTimer = null;

    // Create item card for Experience
    function createExpCard(data = {}) {
        const div = document.createElement('div');
        div.className = 'item-card';
        div.innerHTML = `
            <div class="item-card-header">
                <span style="font-size: 0.8rem; font-weight:600; color:#93c5fd;">Role</span>
                <button type="button" class="btn-remove">Remove</button>
            </div>
            <div class="grid-2">
                <div class="field">
                    <label>Job Title</label>
                    <input type="text" class="exp-title" value="${escapeAttr(data.title || '')}">
                </div>
                <div class="field">
                    <label>Company</label>
                    <input type="text" class="exp-company" value="${escapeAttr(data.company || '')}">
                </div>
            </div>
            <div class="grid-2">
                <div class="field">
                    <label>Start - End (e.g. 2021 - Present)</label>
                    <input type="text" class="exp-dates" value="${escapeAttr(data.start_date || '')} ${data.end_date ? '- ' + escapeAttr(data.end_date) : ''}">
                </div>
                <div class="field">
                    <label>Location</label>
                    <input type="text" class="exp-location" value="${escapeAttr(data.location || '')}">
                </div>
            </div>
            <div class="field">
                <label>Responsibilities & Achievements</label>
                <textarea class="exp-desc" rows="2">${escapeAttr(data.description || '')}</textarea>
            </div>
        `;
        div.querySelector('.btn-remove').addEventListener('click', () => {
            div.remove();
            triggerRender();
        });
        return div;
    }

    // Create item card for Education
    function createEduCard(data = {}) {
        const div = document.createElement('div');
        div.className = 'item-card';
        div.innerHTML = `
            <div class="item-card-header">
                <span style="font-size: 0.8rem; font-weight:600; color:#93c5fd;">Degree / Certification</span>
                <button type="button" class="btn-remove">Remove</button>
            </div>
            <div class="grid-2">
                <div class="field">
                    <label>Degree / Program</label>
                    <input type="text" class="edu-degree" value="${escapeAttr(data.degree || '')}">
                </div>
                <div class="field">
                    <label>Institution</label>
                    <input type="text" class="edu-inst" value="${escapeAttr(data.institution || '')}">
                </div>
            </div>
            <div class="grid-2">
                <div class="field">
                    <label>Graduation Year</label>
                    <input type="text" class="edu-year" value="${escapeAttr(data.year || '')}">
                </div>
                <div class="field">
                    <label>Details / Honors</label>
                    <input type="text" class="edu-details" value="${escapeAttr(data.details || '')}">
                </div>
            </div>
        `;
        div.querySelector('.btn-remove').addEventListener('click', () => {
            div.remove();
            triggerRender();
        });
        return div;
    }

    // Create item card for Project
    function createProjCard(data = {}) {
        const div = document.createElement('div');
        div.className = 'item-card';
        div.innerHTML = `
            <div class="item-card-header">
                <span style="font-size: 0.8rem; font-weight:600; color:#93c5fd;">Project</span>
                <button type="button" class="btn-remove">Remove</button>
            </div>
            <div class="grid-2">
                <div class="field">
                    <label>Project Name</label>
                    <input type="text" class="proj-name" value="${escapeAttr(data.name || '')}">
                </div>
                <div class="field">
                    <label>Tech Stack</label>
                    <input type="text" class="proj-tech" value="${escapeAttr(data.technologies || '')}">
                </div>
            </div>
            <div class="field">
                <label>URL / Repository</label>
                <input type="text" class="proj-link" value="${escapeAttr(data.link || '')}">
            </div>
            <div class="field">
                <label>Description</label>
                <textarea class="proj-desc" rows="2">${escapeAttr(data.description || '')}</textarea>
            </div>
        `;
        div.querySelector('.btn-remove').addEventListener('click', () => {
            div.remove();
            triggerRender();
        });
        return div;
    }

    function escapeAttr(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    function extractFormData() {
        const skillsRaw = document.getElementById('skills').value;
        const skills = skillsRaw
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);

        const experience = Array.from(expContainer.querySelectorAll('.item-card')).map(card => {
            const dates = (card.querySelector('.exp-dates').value || '').split('-');
            const start = dates[0] ? dates[0].trim() : '';
            const end = dates[1] ? dates[1].trim() : '';
            const isCurrent = end.toLowerCase() === 'present';
            return {
                title: card.querySelector('.exp-title').value,
                company: card.querySelector('.exp-company').value,
                location: card.querySelector('.exp-location').value,
                start_date: start,
                end_date: end,
                current: isCurrent,
                description: card.querySelector('.exp-desc').value
            };
        });

        const education = Array.from(eduContainer.querySelectorAll('.item-card')).map(card => ({
            degree: card.querySelector('.edu-degree').value,
            institution: card.querySelector('.edu-inst').value,
            year: card.querySelector('.edu-year').value,
            details: card.querySelector('.edu-details').value
        }));

        const projects = Array.from(projContainer.querySelectorAll('.item-card')).map(card => ({
            name: card.querySelector('.proj-name').value,
            technologies: card.querySelector('.proj-tech').value,
            link: card.querySelector('.proj-link').value,
            description: card.querySelector('.proj-desc').value
        }));

        return {
            full_name: document.getElementById('full_name').value || 'Your Name',
            title: document.getElementById('title').value || '',
            email: document.getElementById('email').value || '',
            phone: document.getElementById('phone').value || '',
            location: document.getElementById('location').value || '',
            website: document.getElementById('website').value || '',
            summary: document.getElementById('summary').value || '',
            skills: skills,
            experience: experience,
            education: education,
            projects: projects,
            template: templateSelect.value
        };
    }

    function populateForm(data) {
        document.getElementById('full_name').value = data.full_name || '';
        document.getElementById('title').value = data.title || '';
        document.getElementById('email').value = data.email || '';
        document.getElementById('phone').value = data.phone || '';
        document.getElementById('location').value = data.location || '';
        document.getElementById('website').value = data.website || '';
        document.getElementById('summary').value = data.summary || '';
        document.getElementById('skills').value = (data.skills || []).join(', ');

        if (data.template) {
            templateSelect.value = data.template;
        }

        expContainer.innerHTML = '';
        (data.experience || []).forEach(item => expContainer.appendChild(createExpCard(item)));

        eduContainer.innerHTML = '';
        (data.education || []).forEach(item => eduContainer.appendChild(createEduCard(item)));

        projContainer.innerHTML = '';
        (data.projects || []).forEach(item => projContainer.appendChild(createProjCard(item)));

        triggerRender();
    }

    async function renderResume() {
        const payload = extractFormData();
        try {
            const response = await fetch('/api/render', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (response.ok) {
                const json = await response.json();
                previewViewport.innerHTML = json.html;
            }
        } catch (err) {
            console.error('Rendering error:', err);
        }
    }

    function triggerRender() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(renderResume, 150);
    }

    // Event Listeners
    form.addEventListener('input', triggerRender);
    templateSelect.addEventListener('change', triggerRender);

    btnAddExp.addEventListener('click', () => {
        expContainer.appendChild(createExpCard());
        triggerRender();
    });

    btnAddEdu.addEventListener('click', () => {
        eduContainer.appendChild(createEduCard());
        triggerRender();
    });

    btnAddProj.addEventListener('click', () => {
        projContainer.appendChild(createProjCard());
        triggerRender();
    });

    btnLoadSample.addEventListener('click', () => {
        if (window.INITIAL_SAMPLE) {
            populateForm(window.INITIAL_SAMPLE);
        }
    });

    btnExportJson.addEventListener('click', () => {
        const data = extractFormData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(data.full_name || 'resume').toLowerCase().replace(/\s+/g, '_')}_resume.json`;
        a.click();
        URL.revokeObjectURL(url);
    });

    inputImportJson.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = JSON.parse(event.target.result);
                populateForm(json);
            } catch (err) {
                alert('Invalid JSON file format.');
            }
        };
        reader.readAsText(file);
    });

    btnPrint.addEventListener('click', () => {
        window.print();
    });

    // Initial Load
    if (window.INITIAL_SAMPLE) {
        populateForm(window.INITIAL_SAMPLE);
    } else {
        triggerRender();
    }
});
