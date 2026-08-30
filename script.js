document.addEventListener('DOMContentLoaded', () => {
    
    // Tab Switching
    const tabBeschreibung = document.getElementById('tab-beschreibung');
    const tabSachwert = document.getElementById('tab-sachwert');
    const tabErtragswert = document.getElementById('tab-ertragswert');
    const tabVergleichswert = document.getElementById('tab-vergleichswert');
    const tabZusammenfassung = document.getElementById('tab-zusammenfassung');
    
    const viewBeschreibung = document.getElementById('beschreibung-view');
    const viewSachwert = document.getElementById('sachwert-view');
    const viewErtragswert = document.getElementById('ertragswert-view');
    const viewVergleichswert = document.getElementById('vergleichswert-view');
    const viewZusammenfassung = document.getElementById('zusammenfassung-view');

    function switchTab(tab) {
        // Reset all
        [tabBeschreibung, tabSachwert, tabErtragswert, tabVergleichswert, tabZusammenfassung].forEach(t => t && t.classList.remove('active'));
        [viewBeschreibung, viewSachwert, viewErtragswert, viewVergleichswert, viewZusammenfassung].forEach(v => v && v.classList.remove('active'));

        if(tab === 'beschreibung') {
            if(tabBeschreibung) tabBeschreibung.classList.add('active');
            if(viewBeschreibung) viewBeschreibung.classList.add('active');
        } else if(tab === 'sachwert') {
            tabSachwert.classList.add('active');
            viewSachwert.classList.add('active');
        } else if(tab === 'ertragswert') {
            tabErtragswert.classList.add('active');
            viewErtragswert.classList.add('active');
        } else if(tab === 'vergleichswert') {
            tabVergleichswert.classList.add('active');
            viewVergleichswert.classList.add('active');
        } else if(tab === 'zusammenfassung') {
            if(tabZusammenfassung) tabZusammenfassung.classList.add('active');
            if(viewZusammenfassung) viewZusammenfassung.classList.add('active');
        }
    }

    if(tabBeschreibung) tabBeschreibung.addEventListener('click', () => switchTab('beschreibung'));
    if(tabSachwert) tabSachwert.addEventListener('click', () => switchTab('sachwert'));
    if(tabErtragswert) tabErtragswert.addEventListener('click', () => switchTab('ertragswert'));
    if(tabVergleichswert) tabVergleichswert.addEventListener('click', () => switchTab('vergleichswert'));
    if(tabZusammenfassung) tabZusammenfassung.addEventListener('click', () => switchTab('zusammenfassung'));

    // Dynamic Rent Rows
    const rentContainer = document.getElementById('rent-items-container');
    const btnAddWohnung = document.getElementById('btnAddWohnung');
    const btnAddStellplatz = document.getElementById('btnAddStellplatz');
    
    let rentItemCount = 0;

    function addRentItem(type) {
        rentItemCount++;
        const id = rentItemCount;
        const div = document.createElement('div');
        div.className = 'rent-item';
        div.id = `rent-item-${id}`;
        
        let title = type === 'wohnung' ? 'Wohnung / Gewerbe' : 'Stellplatz / Garage';
        let fieldsHtml = '';

        if(type === 'wohnung') {
            fieldsHtml = `
                <div class="form-row">
                    <div class="input-group half">
                        <label>Wohnfläche (m²)</label>
                        <input type="number" class="rent-area" placeholder="z.B. 89" min="0" step="0.01">
                    </div>
                    <div class="input-group half">
                        <label>Miete (€/m²)</label>
                        <input type="number" class="rent-price-sqm" placeholder="z.B. 11.00" min="0" step="0.01">
                    </div>
                </div>
                <div class="form-row">
                    <div class="input-group half">
                        <label>ODER Miete pauschal (€/Monat)</label>
                        <input type="number" class="rent-price-month" placeholder="z.B. 979.00" min="0" step="0.01">
                    </div>
                    <div class="input-group half" style="justify-content: flex-end; display: flex; align-items: center;">
                        <span style="font-weight: 600; color: var(--primary-color);">Jahresmiete: <span class="rent-yearly-val">0,00 €</span></span>
                    </div>
                </div>
            `;
        } else {
            fieldsHtml = `
                <div class="form-row">
                    <div class="input-group half">
                        <label>Anzahl</label>
                        <input type="number" class="rent-count" value="1" min="1" step="1">
                    </div>
                    <div class="input-group half">
                        <label>Miete pro Stück (€/Monat)</label>
                        <input type="number" class="rent-price-month" placeholder="z.B. 50.00" min="0" step="0.01">
                    </div>
                </div>
                <div class="form-row">
                    <div class="input-group" style="width: 100%; justify-content: flex-end; display: flex; align-items: center;">
                        <span style="font-weight: 600; color: var(--primary-color);">Jahresmiete: <span class="rent-yearly-val">0,00 €</span></span>
                    </div>
                </div>
            `;
        }

        div.innerHTML = `
            <div class="rent-item-header">
                <span>${title}</span>
                <button type="button" class="btn-remove" onclick="document.getElementById('rent-item-${id}').remove(); window.calculateAll();">Entfernen</button>
            </div>
            ${fieldsHtml}
        `;
        
        rentContainer.appendChild(div);
        calculateAll();
    }

    if(btnAddWohnung) btnAddWohnung.addEventListener('click', () => addRentItem('wohnung'));
    if(btnAddStellplatz) btnAddStellplatz.addEventListener('click', () => addRentItem('stellplatz'));

    // Sync Bodenwert, RND and boG between tabs
    const syncFields = [
        { sachwert: 'bodenwert', ertragswert: 'bodenwert_ertrag' },
        { sachwert: 'rnd', ertragswert: 'rnd_ertrag' },
        { sachwert: 'bog', ertragswert: 'bog_ertrag', vergleichswert: 'bog_vgl' }
    ];

    syncFields.forEach(group => {
        const els = [
            document.getElementById(group.sachwert),
            document.getElementById(group.ertragswert),
            document.getElementById(group.vergleichswert)
        ].filter(el => el !== null);

        els.forEach(el => {
            el.addEventListener('input', (e) => {
                els.forEach(target => {
                    if (target !== el) target.value = e.target.value;
                });
                calculateAll();
            });
        });
    });
    
    // Global listener for all inputs to trigger calculations
    document.querySelector('.app-container').addEventListener('input', calculateAll);
    document.querySelector('.app-container').addEventListener('change', (e) => {
        if(e.target.tagName === 'SELECT') calculateAll();
    });

    // BPI Logic
    const bpiSelect = document.getElementById('bpiSelect');
    const bpiWertEl = document.getElementById('bpiWert');

    function updateBpiFromSelect() {
        if (!bpiSelect || !bpiWertEl) return;
        
        if (bpiSelect.value === 'custom') {
            bpiWertEl.readOnly = false;
            bpiWertEl.focus();
        } else {
            bpiWertEl.value = bpiSelect.value;
            bpiWertEl.readOnly = true; // Optional: Sperren, wenn ein fester Wert gewählt wurde
            calculateAll();
        }
    }
    
    if(bpiSelect) bpiSelect.addEventListener('change', updateBpiFromSelect);

    // Make calculateAll available globally so inline onclick handlers (remove btn) can call it
    window.calculateAll = calculateAll;

    // Initialize with one apartment row
    addRentItem('wohnung');
    
    // Dynamic Vergleichsobjekte
    const vglContainer = document.getElementById('vgl-items-container');
    const btnAddVgl = document.getElementById('btnAddVgl');
    let vglItemCount = 0;

    function addVglItem() {
        vglItemCount++;
        const id = vglItemCount;
        const div = document.createElement('div');
        div.className = 'rent-item'; // Reuse style from rent items
        div.id = `vgl-item-${id}`;
        
        div.innerHTML = `
            <div class="rent-item-header">
                <span>Vergleichsobjekt ${id}</span>
                <button type="button" class="btn-remove" onclick="document.getElementById('vgl-item-${id}').remove(); window.calculateAll();">Entfernen</button>
            </div>
            <div class="form-row">
                <div class="input-group half">
                    <label>Kaufpreis (€)</label>
                    <input type="number" class="vgl-price" placeholder="z.B. 450000" min="0" step="1">
                </div>
                <div class="input-group half">
                    <label>Wohn-/Nutzfläche (m²)</label>
                    <input type="number" class="vgl-area" placeholder="z.B. 120" min="0" step="0.01">
                </div>
            </div>
            <div class="form-row">
                <div class="input-group" style="width: 100%; justify-content: flex-end; display: flex; align-items: center;">
                    <span style="font-weight: 600; color: var(--primary-color);">Preis pro m²: <span class="vgl-sqm-val">0,00 €/m²</span></span>
                </div>
            </div>
        `;
        
        if (vglContainer) vglContainer.appendChild(div);
        calculateAll();
    }

    if (btnAddVgl) btnAddVgl.addEventListener('click', addVglItem);
    addVglItem(); // Init with one comparison object

    // Chart.js init
    let resultsChart = null;
    window.initChart = function() {
        const ctx = document.getElementById('resultsChart');
        if (!ctx) return;
        
        resultsChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Sachwert', 'Ertragswert', 'Vergleichswert'],
                datasets: [{
                    label: 'Wert (gerundet) in €',
                    data: [0, 0, 0],
                    backgroundColor: [
                        'rgba(37, 99, 235, 0.7)',
                        'rgba(139, 92, 246, 0.7)',
                        'rgba(16, 185, 129, 0.7)'
                    ],
                    borderColor: [
                        'rgba(37, 99, 235, 1)',
                        'rgba(139, 92, 246, 1)',
                        'rgba(16, 185, 129, 1)'
                    ],
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(value) + ' €';
                            }
                        }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(context.raw);
                            }
                        }
                    }
                }
            }
        });
    };

    window.updateChart = function(sw, ew, vw) {
        const allLabels = ['Sachwert', 'Ertragswert', 'Vergleichswert'];
        const allData = [sw, ew, vw];
        const allColors = [
            'rgba(37, 99, 235, 0.7)',
            'rgba(139, 92, 246, 0.7)',
            'rgba(16, 185, 129, 0.7)'
        ];
        const allBorders = [
            'rgba(37, 99, 235, 1)',
            'rgba(139, 92, 246, 1)',
            'rgba(16, 185, 129, 1)'
        ];
        
        const activeLabels = [];
        const activeData = [];
        const activeColors = [];
        const activeBorders = [];
        
        for (let i = 0; i < 3; i++) {
            if (allData[i] > 0) {
                activeLabels.push(allLabels[i]);
                activeData.push(allData[i]);
                activeColors.push(allColors[i]);
                activeBorders.push(allBorders[i]);
            }
        }

        if (resultsChart) {
            resultsChart.data.labels = activeLabels.length > 0 ? activeLabels : ['Keine Daten'];
            resultsChart.data.datasets[0].data = activeData.length > 0 ? activeData : [0];
            resultsChart.data.datasets[0].backgroundColor = activeColors.length > 0 ? activeColors : ['rgba(200, 200, 200, 0.5)'];
            resultsChart.data.datasets[0].borderColor = activeBorders.length > 0 ? activeBorders : ['rgba(200, 200, 200, 1)'];
            resultsChart.update();
        }
        
        // Update summary texts and hide if 0
        const toggleRow = (id, val) => {
            const el = document.getElementById(id);
            if (!el) return;
            const parent = el.closest('.result-row');
            if (val > 0) {
                if(parent) parent.style.display = 'flex';
                setRes(id, formatCurrencyRounded(val));
            } else {
                if(parent) parent.style.display = 'none';
            }
        };

        toggleRow('summary_sachwert', sw);
        toggleRow('summary_ertragswert', ew);
        toggleRow('summary_vergleichswert', vw);
        
        const summaryContainer = document.querySelector('.section-zusammenfassung');
        let emptyMsg = document.getElementById('summary-empty-msg');
        
        if (sw === 0 && ew === 0 && vw === 0) {
            if (!emptyMsg && summaryContainer) {
                emptyMsg = document.createElement('p');
                emptyMsg.id = 'summary-empty-msg';
                emptyMsg.className = 'help-text';
                emptyMsg.style.textAlign = 'center';
                emptyMsg.style.marginTop = '1rem';
                emptyMsg.textContent = 'Bisher wurden noch keine Werte berechnet. Bitte fülle die Daten in den anderen Reitern aus.';
                summaryContainer.appendChild(emptyMsg);
            } else if (emptyMsg) {
                emptyMsg.style.display = 'block';
            }
        } else {
            if (emptyMsg) emptyMsg.style.display = 'none';
        }
    };

    // Export / Import
    window.exportData = function() {
        if (typeof window.saveState === 'function') window.saveState();
        const state = localStorage.getItem('immoCalculatorState');
        if (!state) return;
        
        const blob = new Blob([state], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'immobilien-bewertung.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    window.importData = function(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const contents = e.target.result;
                JSON.parse(contents); // Validate JSON
                localStorage.setItem('immoCalculatorState', contents);
                window.location.reload();
            } catch (err) {
                alert('Fehler beim Laden der Datei. Bitte eine gültige JSON-Datei auswählen.');
            }
        };
        reader.readAsText(file);
    };

    window.saveState = function() {
        const state = { inputs: {}, rentItems: [], vglItems: [] };
        
        document.querySelectorAll('input[id], select[id], textarea[id]').forEach(el => {
            state.inputs[el.id] = el.value;
        });

        document.querySelectorAll('#rent-items-container .rent-item').forEach(item => {
            state.rentItems.push({
                type: item.dataset.type,
                area: item.querySelector('.rent-area')?.value || '',
                priceSqm: item.querySelector('.rent-price-sqm')?.value || '',
                priceMonth: item.querySelector('.rent-price-month')?.value || '',
                count: item.querySelector('.rent-count')?.value || ''
            });
        });

        document.querySelectorAll('#vgl-items-container .rent-item').forEach(item => {
            state.vglItems.push({
                price: item.querySelector('.vgl-price')?.value || '',
                area: item.querySelector('.vgl-area')?.value || ''
            });
        });

        localStorage.setItem('immoCalculatorState', JSON.stringify(state));
    };

    window.loadState = function() {
        const saved = localStorage.getItem('immoCalculatorState');
        if (!saved) return false;
        
        try {
            const state = JSON.parse(saved);
            
            if (state.inputs) {
                for (const [id, value] of Object.entries(state.inputs)) {
                    const el = document.getElementById(id);
                    if (el) el.value = value;
                }
                
                // Show PDF extracted data block if data exists
                const extDataBlock = document.getElementById('extractedData');
                if (extDataBlock && state.inputs['extGrundstueck']) {
                    extDataBlock.style.display = 'block';
                }
            }
            
            const rentContainer = document.getElementById('rent-items-container');
            if (rentContainer) rentContainer.innerHTML = '';
            rentItemCount = 0;

            if (state.rentItems && state.rentItems.length > 0) {
                state.rentItems.forEach(itemData => {
                    addRentItem(itemData.type || 'wohnung');
                    const newItem = rentContainer.lastElementChild;
                    if (newItem) {
                        const areaEl = newItem.querySelector('.rent-area');
                        const priceSqmEl = newItem.querySelector('.rent-price-sqm');
                        const priceMonthEl = newItem.querySelector('.rent-price-month');
                        const countEl = newItem.querySelector('.rent-count');
                        
                        if (areaEl) areaEl.value = itemData.area;
                        if (priceSqmEl) priceSqmEl.value = itemData.priceSqm;
                        if (priceMonthEl) priceMonthEl.value = itemData.priceMonth;
                        if (countEl) countEl.value = itemData.count;
                    }
                });
            } else {
                addRentItem('wohnung');
            }

            const vglContainer = document.getElementById('vgl-items-container');
            if (vglContainer) vglContainer.innerHTML = '';
            vglItemCount = 0;

            if (state.vglItems && state.vglItems.length > 0) {
                state.vglItems.forEach(itemData => {
                    addVglItem();
                    const newItem = vglContainer.lastElementChild;
                    if (newItem) {
                        const priceEl = newItem.querySelector('.vgl-price');
                        const areaEl = newItem.querySelector('.vgl-area');
                        if (priceEl) priceEl.value = itemData.price;
                        if (areaEl) areaEl.value = itemData.area;
                    }
                });
            } else {
                addVglItem();
            }
            return true;
        } catch (e) {
            console.error("Error loading state", e);
            return false;
        }
    };

    window.resetCalculator = function() {
        if(confirm('Möchtest du wirklich alle Eingaben löschen?')) {
            localStorage.removeItem('immoCalculatorState');
            window.location.href = window.location.pathname + '?r=' + new Date().getTime();
        }
    };

    // Initial setup
    const loaded = window.loadState();
    if (!loaded) {
        updateBpiFromSelect();
    }
    
    if (typeof window.initChart === 'function') window.initChart();
    
    // PDF Parsing Logic
    const pdfUpload = document.getElementById('pdfUpload');
    const pdfLoading = document.getElementById('pdfLoading');
    const extractedData = document.getElementById('extractedData');
    
    if (pdfUpload) {
        pdfUpload.addEventListener('change', async function(e) {
            const files = e.target.files;
            if (!files || files.length === 0) return;
            
            if (typeof pdfjsLib === 'undefined') {
                alert('PDF.js Bibliothek konnte nicht geladen werden. Bitte prüfe deine Internetverbindung.');
                return;
            }
            
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js';
            
            pdfLoading.style.display = 'block';
            extractedData.style.display = 'none';
            
            try {
                let fullText = '';
                
                for (let f = 0; f < files.length; f++) {
                    const file = files[f];
                    const arrayBuffer = await file.arrayBuffer();
                    const pdf = await pdfjsLib.getDocument({data: arrayBuffer}).promise;
                    
                    for (let i = 1; i <= pdf.numPages; i++) {
                        const page = await pdf.getPage(i);
                        const textContent = await page.getTextContent();
                        const pageText = textContent.items.map(item => item.str).join(' ');
                        fullText += pageText + ' \n';
                    }
                }
                
                // Regex Extractions
                const extGrundstueck = document.getElementById('extGrundstueck');
                const extWohnflaeche = document.getElementById('extWohnflaeche');
                const extBelastungen = document.getElementById('extBelastungen');
                const extVermietet = document.getElementById('extVermietet');
                const extAusstattung = document.getElementById('extAusstattung');
                
                // 1. Grundstücksgröße
                let grundstueckVal = '';
                const grundstueckMatch = fullText.match(/(?:Grundstücksfläche|Grundstücksgröße|Grundstück|Fläche|Größe)[^\d]*?(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d+)?)\s*(?:m²|qm|Quadratmeter)/i);
                const grundbuchMatch = fullText.match(/(?:Größe|Fläche)[^\d]*?(\d{1,2})\s+(\d{2})\s+(\d{2})\b/i);

                if (grundstueckMatch) {
                    grundstueckVal = grundstueckMatch[1] + ' m²';
                } else if (grundbuchMatch) {
                    const ha = parseInt(grundbuchMatch[1], 10) || 0;
                    const ar = parseInt(grundbuchMatch[2], 10) || 0;
                    const mq = parseInt(grundbuchMatch[3], 10) || 0;
                    const totalSqm = (ha * 10000) + (ar * 100) + mq;
                    if (totalSqm > 0) grundstueckVal = totalSqm + ' m² (aus ha/a/m²)';
                }
                extGrundstueck.value = grundstueckVal || 'Nicht gefunden';
                
                // 2. Wohnfläche
                let wohnflaecheVal = '';
                const wohnflaecheMatch = fullText.match(/(?:Gesamtwohnfläche|Wohnfläche|Wfl\.?|Wohnfl\.?|Wohnnutzfläche)[^\d]*?(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d+)?)\s*(?:m²|qm|Quadratmeter)/i);
                
                if (wohnflaecheMatch) {
                    wohnflaecheVal = wohnflaecheMatch[1] + ' m²';
                } else {
                    const simpleAreaMatch = fullText.match(/(?:Fläche|Gesamt)[^\d]*?(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d+)?)\s*(?:m²|qm|Quadratmeter)/i);
                    if (simpleAreaMatch) wohnflaecheVal = simpleAreaMatch[1] + ' m² (ungenaue Zuordnung)';
                }
                extWohnflaeche.value = wohnflaecheVal || 'Nicht gefunden';
                
                // 3. Belastungen (Abt II / Abt III & Grunddienstbarkeiten)
                const belastungen = [];
                const gefundeneRechte = [];
                const searchTerms = ['Wegerecht', 'Geh- und Fahrrecht', 'Gehrecht', 'Fahrrecht', 'Leitungsrecht', 'Wohnrecht', 'Nießbrauch', 'Reallast', 'Dienstbarkeit', 'Erbbaurecht'];
                
                searchTerms.forEach(term => {
                    const regex = new RegExp(term, 'i');
                    if (regex.test(fullText)) {
                        gefundeneRechte.push(term);
                    }
                });

                if (gefundeneRechte.length > 0) {
                    belastungen.push("Abteilung II (Rechte & Belastungen) erkannt:\n- " + gefundeneRechte.join('\n- '));
                } else if (/Abt\.?\s*II|Abteilung\s*II/i.test(fullText)) {
                    belastungen.push("Hinweise auf Abteilung II gefunden, aber keine spezifischen Rechte erkannt.");
                }

                if (/Abt\.?\s*III|Abteilung\s*III|Grundschuld|Hypothek/i.test(fullText)) {
                    belastungen.push("Abteilung III: Hinweise auf Grundschulden/Hypotheken gefunden.");
                }
                
                if (belastungen.length > 0) extBelastungen.value = belastungen.join('\n\n');
                else extBelastungen.value = 'Keine offensichtlichen Hinweise auf Belastungen oder Dienstbarkeiten gefunden.';
                
                // 4. Vermietet
                if (/vermietet|Mieteinnahmen|Mietverhältnis/i.test(fullText) && !/leerstehend|bezugsfrei|nicht vermietet/i.test(fullText)) {
                    extVermietet.value = 'Ja (Hinweise auf Vermietung gefunden)';
                } else if (/leerstehend|bezugsfrei|frei werdend|nicht vermietet/i.test(fullText)) {
                    extVermietet.value = 'Nein (Hinweise auf Leerstand/Bezugsfreiheit)';
                } else {
                    extVermietet.value = 'Unbekannt (Keine eindeutigen Hinweise)';
                }

                // 5. Baubeschreibung / Ausstattung
                const ausstattung = [];
                
                const baujahrMatch = fullText.match(/Baujahr\s*:?\s*(\d{4})/i);
                if (baujahrMatch) ausstattung.push("Baujahr: " + baujahrMatch[1]);
                
                const heizungMatch = fullText.match(/(?:Heizung|Wärmeerzeuger|Heizungsart|Wärmeversorgung)[^\.]*?(Gas|Öl|Pellet|Wärmepumpe|Fernwärme|Elektro|Fußbodenheizung)/i);
                if (heizungMatch) ausstattung.push("Heizung: " + heizungMatch[1]);
                
                const fensterMatch = fullText.match(/Fenster[^\.]*?(Kunststoff|Holz|Aluminium|zweifach|dreifach|isolierverglast)/i);
                if (fensterMatch) ausstattung.push("Fenster: " + fensterMatch[1]);
                
                const dachMatch = fullText.match(/Dach[^\.]*?(Satteldach|Pultdach|Flachdach|Walmdach|Ziegel|Betonstein)/i);
                if (dachMatch) ausstattung.push("Dach: " + dachMatch[1]);
                
                const fassadeMatch = fullText.match(/Fassade[^\.]*?(Putz|Klinker|Wärmedämmverbundsystem|WDVS|Holz)/i);
                if (fassadeMatch) ausstattung.push("Fassade: " + fassadeMatch[1]);
                
                if (extAusstattung) {
                    if (ausstattung.length > 0) {
                        extAusstattung.value = ausstattung.join('\n');
                    } else {
                        extAusstattung.value = "Keine spezifischen Details zur Ausstattung/Bauweise gefunden.";
                    }
                }
                
                pdfLoading.style.display = 'none';
                extractedData.style.display = 'block';
                if (typeof window.saveState === 'function') window.saveState();
                
            } catch (err) {
                console.error(err);
                pdfLoading.style.display = 'none';
                alert('Fehler beim Lesen der PDF-Dateien.');
            }
        });
    }

    calculateAll();
});

function getVal(id) {
    const el = document.getElementById(id);
    if(!el) return 0;
    const val = parseFloat(el.value);
    return isNaN(val) ? 0 : val;
}

function formatCurrency(value) {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value);
}

function formatCurrencyRounded(value) {
    const rounded = Math.round(value / 1000) * 1000;
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(rounded);
}

function formatPercent(value) {
    return new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' %';
}

function setRes(id, text) {
    const el = document.getElementById(id);
    if(el) el.textContent = text;
}

function calculateAll() {
    calculateSachwert();
    calculateErtragswert();
    calculateVergleichswert();
    
    validateInputs();
    
    // Get rounded results
    const sw = parseFormattedCurrency(document.getElementById('res_gerundet')?.textContent);
    const ew = parseFormattedCurrency(document.getElementById('res_ertragswertGerundet')?.textContent);
    const vw = parseFormattedCurrency(document.getElementById('res_vergleichswertGerundet')?.textContent);
    
    if (typeof window.updateChart === 'function') {
        window.updateChart(sw, ew, vw);
    }
    
    if (typeof window.saveState === 'function') {
        window.saveState();
    }
}

function parseFormattedCurrency(str) {
    if (!str) return 0;
    // Remove everything except numbers and comma
    let numStr = str.replace(/[^\d,-]/g, '').replace(',', '.');
    let val = parseFloat(numStr);
    return isNaN(val) ? 0 : val;
}

function validateInputs() {
    // Liegenschaftszins > 15% is warning
    const lz = document.getElementById('liegenschaftszins');
    if (lz) {
        if (parseFloat(lz.value) > 15) lz.classList.add('warning');
        else lz.classList.remove('warning');
    }
    
    // RND > 100 Jahre
    const rndEls = [document.getElementById('rnd'), document.getElementById('rnd_ertrag')];
    rndEls.forEach(el => {
        if (el) {
            if (parseFloat(el.value) > 100) el.classList.add('warning');
            else el.classList.remove('warning');
        }
    });

    // Sachwertfaktor > 2.0 or < 0.5
    const swf = document.getElementById('sachwertfaktor');
    if (swf) {
        const val = parseFloat(swf.value);
        if (val > 2.0 || (val > 0 && val < 0.5)) swf.classList.add('warning');
        else swf.classList.remove('warning');
    }
}

function calculateSachwert() {
    // 1. Basisdaten
    const bgf = getVal('bgf');
    const bpiWert = getVal('bpiWert');
    
    // 2. NHK
    const nhkBasis = getVal('nhkBasis');
    let regionalfaktor = getVal('regionalfaktor');
    if (regionalfaktor === 0) regionalfaktor = 1;

    let nhkStichtag = 0;
    if (bpiWert > 0) {
        // Gemäß ImmoWertV 2021 wird der Regionalfaktor erst bei den Gebäudeherstellungskosten angewendet
        nhkStichtag = nhkBasis * (bpiWert / 100);
    }
    setRes('res_nhkStichtag', new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(nhkStichtag) + ' / m²');

    // 3. Herstellungskosten
    const normgebaeude = bgf * nhkStichtag * regionalfaktor;
    setRes('res_normgebaeude', formatCurrency(normgebaeude));

    const zuAbschlaege = getVal('zuAbschlaege');
    const besBauteileHk = getVal('besBauteileHk');
    const besEinrichtungen = getVal('besEinrichtungen');
    
    const gebaeudeherstellungskosten = normgebaeude + zuAbschlaege + besBauteileHk + besEinrichtungen;
    setRes('res_gebaeudeherstellungskosten', formatCurrency(gebaeudeherstellungskosten));

    // 4. Alterswertminderung (linear)
    const gnd = getVal('gnd');
    const rnd = getVal('rnd');
    
    let awmFaktor = 0;
    if (gnd > 0) {
        let factor = (gnd - rnd) / gnd;
        if (factor < 0) factor = 0;
        if (factor > 1) factor = 1;
        awmFaktor = factor;
    }
    setRes('res_awmFaktor', formatPercent(awmFaktor * 100));

    const awmBetrag = gebaeudeherstellungskosten * awmFaktor;
    setRes('res_awmBetrag', '- ' + formatCurrency(awmBetrag));

    // 5. Zeitwert & Gebäudesachwert
    const gebaeudeZeitwert = gebaeudeherstellungskosten - awmBetrag;
    setRes('res_gebaeudeZeitwert', formatCurrency(gebaeudeZeitwert));

    const garage = getVal('garage');
    const besBauteileZeit = getVal('besBauteileZeit');
    
    const gebaeudesachwert = gebaeudeZeitwert + garage + besBauteileZeit;
    setRes('res_gebaeudesachwert', formatCurrency(gebaeudesachwert));

    // 6. Außenanlagen & Bodenwert
    const aussenanlagenProzent = getVal('aussenanlagenProzent');
    const aussenanlagenBetrag = gebaeudesachwert * (aussenanlagenProzent / 100);
    setRes('res_aussenanlagenBetrag', formatCurrency(aussenanlagenBetrag));

    const sachwertGebaudeAussen = gebaeudesachwert + aussenanlagenBetrag;
    setRes('res_sachwertGebaudeAussen', formatCurrency(sachwertGebaudeAussen));

    const flaeche = getVal('grundstuecksflaeche');
    const brw = getVal('bodenrichtwert');
    const bodenwert = flaeche * brw;
    setRes('res_bodenwert_calc', formatCurrency(bodenwert));
    
    // Also set it for Ertragswert display
    setRes('res_bodenwert_ertrag', formatCurrency(bodenwert));

    const vorlaeufigerSachwert = sachwertGebaudeAussen + bodenwert;
    setRes('res_vorlaeufigerSachwert', formatCurrency(vorlaeufigerSachwert));

    // 7. Marktanpassung
    let sachwertfaktor = getVal('sachwertfaktor');
    if(sachwertfaktor === 0) sachwertfaktor = 1; 
    
    const wertVorBog = vorlaeufigerSachwert * sachwertfaktor;
    setRes('res_wertVorBog', formatCurrency(wertVorBog));

    const bog = getVal('bog');
    const marktanSachwert = wertVorBog - bog; 
    setRes('res_marktanSachwert', formatCurrency(marktanSachwert));
    setRes('res_gerundet', formatCurrencyRounded(marktanSachwert));
}

function calculateErtragswert() {
    // 1. Jahresrohertrag
    let jahresrohertrag = 0;
    
    document.querySelectorAll('.rent-item').forEach(item => {
        const areaEl = item.querySelector('.rent-area');
        const priceSqmEl = item.querySelector('.rent-price-sqm');
        const priceMonthEl = item.querySelector('.rent-price-month');
        const countEl = item.querySelector('.rent-count');
        const yearlyValEl = item.querySelector('.rent-yearly-val');

        let monthlyRent = 0;
        
        // If it's a Wohnung
        if(areaEl && priceSqmEl) {
            const area = parseFloat(areaEl.value) || 0;
            const priceSqm = parseFloat(priceSqmEl.value) || 0;
            const priceMonth = parseFloat(priceMonthEl.value) || 0;
            
            if(priceMonth > 0) {
                monthlyRent = priceMonth;
            } else {
                monthlyRent = area * priceSqm;
            }
        } 
        // If it's a Stellplatz
        else if(countEl && priceMonthEl) {
            const count = parseFloat(countEl.value) || 1;
            const priceMonth = parseFloat(priceMonthEl.value) || 0;
            monthlyRent = count * priceMonth;
        }

        const yearly = monthlyRent * 12;
        jahresrohertrag += yearly;
        
        if(yearlyValEl) yearlyValEl.textContent = formatCurrency(yearly);
    });

    setRes('res_jahresrohertrag', formatCurrency(jahresrohertrag));

    // 2. Bewirtschaftungskosten
    const bwkProzent = getVal('bwkProzent');
    const bwkBetrag = jahresrohertrag * (bwkProzent / 100);
    setRes('res_bwkBetrag', '- ' + formatCurrency(bwkBetrag));

    const jahresreinertrag = jahresrohertrag - bwkBetrag;
    setRes('res_jahresreinertrag', formatCurrency(jahresreinertrag));

    // 3. Bodenwertverzinsung
    const flaeche = getVal('grundstuecksflaeche');
    const brw = getVal('bodenrichtwert');
    const bodenwert = flaeche * brw;
    const liegenschaftszins = getVal('liegenschaftszins');
    const bodenwertverzinsung = bodenwert * (liegenschaftszins / 100);
    setRes('res_bodenwertverzinsung', '- ' + formatCurrency(bodenwertverzinsung));

    let reinertragGebaeude = jahresreinertrag - bodenwertverzinsung;
    if(reinertragGebaeude < 0) reinertragGebaeude = 0; // Gem. ImmoWertV
    setRes('res_reinertragGebaeude', formatCurrency(reinertragGebaeude));

    // 4. Vervielfältiger
    const rnd = getVal('rnd_ertrag');
    let vervielfaeltiger = 0;
    
    if (rnd > 0 && liegenschaftszins > 0) {
        const p = liegenschaftszins / 100;
        const q = 1 + p;
        const qn = Math.pow(q, rnd);
        vervielfaeltiger = (qn - 1) / (qn * p);
    } else if (liegenschaftszins === 0) {
        vervielfaeltiger = rnd;
    }
    
    setRes('res_vervielfaeltiger', new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(vervielfaeltiger));

    const ertragswertGebaeude = reinertragGebaeude * vervielfaeltiger;
    setRes('res_ertragswertGebaeude', formatCurrency(ertragswertGebaeude));

    // 5. Marktanpassung & Endergebnis
    const vorlaeufigerErtragswert = ertragswertGebaeude + bodenwert;
    setRes('res_vorlaeufigerErtragswert', formatCurrency(vorlaeufigerErtragswert));

    const bog = getVal('bog_ertrag');
    const marktanErtragswert = vorlaeufigerErtragswert - bog;
    setRes('res_marktanErtragswert', formatCurrency(marktanErtragswert));
    setRes('res_ertragswertGerundet', formatCurrencyRounded(marktanErtragswert));
}

function calculateVergleichswert() {
    // 1. Vergleichsobjekte & Durchschnitt
    let totalSqmPrice = 0;
    let countValid = 0;

    document.querySelectorAll('#vgl-items-container .rent-item').forEach(item => {
        const priceEl = item.querySelector('.vgl-price');
        const areaEl = item.querySelector('.vgl-area');
        const sqmValEl = item.querySelector('.vgl-sqm-val');

        if(priceEl && areaEl) {
            const price = parseFloat(priceEl.value) || 0;
            const area = parseFloat(areaEl.value) || 0;
            
            let sqmPrice = 0;
            if (area > 0 && price > 0) {
                sqmPrice = price / area;
                totalSqmPrice += sqmPrice;
                countValid++;
            }
            
            if (sqmValEl) {
                sqmValEl.textContent = formatCurrency(sqmPrice) + ' / m²';
            }
        }
    });

    let avgSqmPrice = 0;
    if (countValid > 0) {
        avgSqmPrice = totalSqmPrice / countValid;
    }
    setRes('res_vglDurchschnitt', formatCurrency(avgSqmPrice) + ' / m²');

    // 2. Anpassung
    const indexProzent = getVal('vglIndexProzent');
    const lageProzent = getVal('vglLageProzent');
    
    // Mathematisch: (1 + index/100) * (1 + lage/100) oder additiv. ImmoWertV erlaubt beide.
    // Ein additiver Aufschlag auf den Durchschnittswert ist für Anwender am transparentesten.
    const combinedFactor = 1 + (indexProzent / 100) + (lageProzent / 100);
    const angepassterPreis = avgSqmPrice * combinedFactor;
    
    setRes('res_vglAngepasst', formatCurrency(angepassterPreis) + ' / m²');

    // 3. Berechnung
    const bewertungsObjektFlaeche = getVal('vglWohnflaeche');
    const vorlaeufigerVergleichswert = angepassterPreis * bewertungsObjektFlaeche;
    setRes('res_vorlaeufigerVergleichswert', formatCurrency(vorlaeufigerVergleichswert));

    // 4. Marktanpassung (boG)
    const bogVgl = getVal('bog_vgl');
    const marktanVergleichswert = vorlaeufigerVergleichswert - bogVgl;
    
    setRes('res_marktanVergleichswert', formatCurrency(marktanVergleichswert));
    setRes('res_vergleichswertGerundet', formatCurrencyRounded(marktanVergleichswert));
}


// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then((registration) => {
            console.log('ServiceWorker registration successful with scope: ', registration.scope);
        }, (err) => {
            console.log('ServiceWorker registration failed: ', err);
        });
    });
}

