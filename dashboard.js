// Geochemical Exploration Dashboard JavaScript
// Data processing, visualization, and interactivity

class GeochemDashboard {
    constructor() {
        this.data = {
            targetsData: [],
            explorationData: [],
            tenementData: [],
            filteredData: []
        };
        this.charts = {};
        this.map = null;
        this.mapLayers = {
            targets: null,
            tenements: null
        };
        this.currentPage = 1;
        this.itemsPerPage = 25;
        this.filters = {
            location: '',
            rockType: '',
            risk: '',
            confidence: 0,
            search: ''
        };
        
        this.init();
    }

    async init() {
        try {
            this.showLoading(true);
            await this.loadData();
            this.setupEventListeners();
            this.initializeCharts();
            this.initializeMap();
            this.updateStats();
            this.populateFilters();
            this.applyFiltersAndUpdate();
            this.updateLastUpdated();
            lucide.createIcons(); // Initialize Lucide icons
        } catch (error) {
            console.error('Failed to initialize dashboard:', error);
            this.showError('Failed to load dashboard data');
        } finally {
            this.showLoading(false);
        }
    }

    async loadData() {
        try {
            // Load all CSV files
            const [targetsResponse, explorationResponse, tenementResponse] = await Promise.all([
                fetch('./dashboard_targets_summary.csv'),
                fetch('./exploration_targets_hallberg.csv'),
                fetch('./wa_tenement_ownership_check.csv')
            ]);

            if (!targetsResponse.ok || !explorationResponse.ok || !tenementResponse.ok) {
                throw new Error('Failed to load CSV files');
            }

            const targetsText = await targetsResponse.text();
            const explorationText = await explorationResponse.text();
            const tenementText = await tenementResponse.text();

            this.data.targetsData = this.parseCSV(targetsText);
            this.data.explorationData = this.parseCSV(explorationText);
            this.data.tenementData = this.parseCSV(tenementText);
            
            // Merge data based on common fields
            this.mergeData();
        } catch (error) {
            console.error('Error loading data:', error);
            throw error;
        }
    }

    parseCSV(text) {
        const lines = text.trim().split('\n');
        const headers = lines[0].split(',');
        
        return lines.slice(1).map(line => {
            const values = this.parseCSVLine(line);
            const obj = {};
            headers.forEach((header, index) => {
                obj[header.trim()] = values[index]?.trim() || '';
            });
            return obj;
        });
    }

    parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current);
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current);
        return result;
    }

    mergeData() {
        // Use targets data as primary, enhance with exploration data where available
        this.data.filteredData = this.data.targetsData.map(target => {
            const exploration = this.data.explorationData.find(exp => 
                exp.Number === target.Number
            );
            
            return {
                ...target,
                ...(exploration || {}),
                // Ensure numeric fields are properly converted
                Latitude: parseFloat(target.Latitude) || 0,
                Longitude: parseFloat(target.Longitude) || 0,
                Prediction_Confidence: parseFloat(target.Prediction_Confidence) || 0,
                Pathfinder_Score: exploration ? parseFloat(exploration.Pathfinder_Score) || 0 : 0,
                Priority_Rank: exploration ? parseFloat(exploration.Priority_Rank) || 0 : 0
            };
        });
    }

    updateStats() {
        const totalTargets = this.data.filteredData.length;
        const excellentTargets = this.data.filteredData.filter(d => 
            d.Risk_Assessment?.includes('Excellent')).length;
        const goodTargets = this.data.filteredData.filter(d => 
            d.Risk_Assessment?.includes('Good')).length;
        
        const avgConfidence = this.data.filteredData.reduce((sum, d) => 
            sum + d.Prediction_Confidence, 0) / totalTargets;

        document.getElementById('total-targets').textContent = totalTargets.toLocaleString();
        document.getElementById('excellent-targets').textContent = excellentTargets.toLocaleString();
        document.getElementById('good-targets').textContent = goodTargets.toLocaleString();
        document.getElementById('avg-confidence').textContent = `${(avgConfidence * 100).toFixed(1)}%`;

        // Update progress bars
        const excellentProgress = (excellentTargets / totalTargets) * 100;
        const goodProgress = (goodTargets / totalTargets) * 100;
        
        document.getElementById('excellent-progress').style.width = `${excellentProgress}%`;
        document.getElementById('good-progress').style.width = `${goodProgress}%`;
    }

    populateFilters() {
        // Get unique values for filters
        const locations = [...new Set(this.data.filteredData.map(d => d.Location))].sort();
        const rockTypes = [...new Set(this.data.filteredData.map(d => d['Rock Type']))].sort();
        const risks = [...new Set(this.data.filteredData.map(d => d.Risk_Assessment))].sort();

        this.populateSelect('location-filter', locations);
        this.populateSelect('rock-type-filter', rockTypes);
        this.populateSelect('risk-filter', risks);
    }

    populateSelect(selectId, options) {
        const select = document.getElementById(selectId);
        const currentValue = select.value;
        
        // Clear existing options except the first one
        select.innerHTML = select.firstElementChild.outerHTML;
        
        options.forEach(option => {
            if (option) {
                const optionElement = document.createElement('option');
                optionElement.value = option;
                optionElement.textContent = option;
                select.appendChild(optionElement);
            }
        });
        
        // Restore previous selection if it still exists
        if (currentValue && options.includes(currentValue)) {
            select.value = currentValue;
        }
    }

    initializeCharts() {
        Chart.defaults.font.family = 'Inter';
        Chart.defaults.color = getComputedStyle(document.documentElement).getPropertyValue('--color-secondary');
        
        this.createRiskChart();
        this.createRockTypeChart();
        this.createScatterChart();
    }

    createRiskChart() {
        const ctx = document.getElementById('risk-chart').getContext('2d');
        const riskData = this.aggregateData('Risk_Assessment');
        
        this.charts.risk = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(riskData),
                datasets: [{
                    data: Object.values(riskData),
                    backgroundColor: [
                        '#16a34a', // green for excellent
                        '#2563eb', // blue for good
                        '#ea580c', // orange for moderate
                        '#dc2626'  // red for high risk
                    ],
                    borderColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-card'),
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: { size: 12 }
                        }
                    },
                    tooltip: {
                        backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-card'),
                        titleColor: getComputedStyle(document.documentElement).getPropertyValue('--color-primary'),
                        bodyColor: getComputedStyle(document.documentElement).getPropertyValue('--color-secondary'),
                        borderColor: getComputedStyle(document.documentElement).getPropertyValue('--border'),
                        borderWidth: 1,
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed / total) * 100).toFixed(1);
                                return `${context.label}: ${context.parsed} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    createRockTypeChart() {
        const ctx = document.getElementById('rock-type-chart').getContext('2d');
        const rockData = this.aggregateData('Rock Type');
        
        // Get top 10 rock types for better readability
        const sortedEntries = Object.entries(rockData).sort((a, b) => b[1] - a[1]).slice(0, 10);
        const labels = sortedEntries.map(entry => entry[0]);
        const data = sortedEntries.map(entry => entry[1]);
        
        this.charts.rockType = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Count',
                    data: data,
                    backgroundColor: '#2563eb',
                    borderColor: '#1d4ed8',
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-card'),
                        titleColor: getComputedStyle(document.documentElement).getPropertyValue('--color-primary'),
                        bodyColor: getComputedStyle(document.documentElement).getPropertyValue('--color-secondary'),
                        borderColor: getComputedStyle(document.documentElement).getPropertyValue('--border'),
                        borderWidth: 1
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: {
                            maxRotation: 45,
                            minRotation: 45,
                            font: { size: 10 }
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--bg-subtle')
                        }
                    }
                }
            }
        });
    }

    createScatterChart() {
        const ctx = document.getElementById('scatter-chart').getContext('2d');
        
        const data = this.data.filteredData
            .filter(d => d.Prediction_Confidence > 0 && d.Priority_Rank > 0)
            .map(d => ({
                x: d.Prediction_Confidence,
                y: d.Priority_Rank,
                label: `${d.Number} - ${d.Location}`,
                risk: d.Risk_Assessment
            }));

        this.charts.scatter = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Excellent Targets',
                    data: data.filter(d => d.risk?.includes('Excellent')),
                    backgroundColor: '#16a34a',
                    borderColor: '#15803d',
                    pointRadius: 6,
                    pointHoverRadius: 8
                }, {
                    label: 'Good Targets',
                    data: data.filter(d => d.risk?.includes('Good')),
                    backgroundColor: '#2563eb',
                    borderColor: '#1d4ed8',
                    pointRadius: 5,
                    pointHoverRadius: 7
                }, {
                    label: 'Other Targets',
                    data: data.filter(d => !d.risk?.includes('Excellent') && !d.risk?.includes('Good')),
                    backgroundColor: '#ea580c',
                    borderColor: '#d97706',
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 20
                        }
                    },
                    tooltip: {
                        backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-card'),
                        titleColor: getComputedStyle(document.documentElement).getPropertyValue('--color-primary'),
                        bodyColor: getComputedStyle(document.documentElement).getPropertyValue('--color-secondary'),
                        borderColor: getComputedStyle(document.documentElement).getPropertyValue('--border'),
                        borderWidth: 1,
                        callbacks: {
                            title: function(context) {
                                return context[0].raw.label;
                            },
                            label: function(context) {
                                const confidence = (context.parsed.x * 100).toFixed(2);
                                return [`Confidence: ${confidence}%`, `Priority Rank: ${context.parsed.y}`];
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Prediction Confidence'
                        },
                        min: 0,
                        max: 1,
                        ticks: {
                            callback: function(value) {
                                return `${(value * 100).toFixed(0)}%`;
                            }
                        },
                        grid: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--bg-subtle')
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Priority Rank'
                        },
                        reverse: true, // Lower rank = higher priority
                        grid: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--bg-subtle')
                        }
                    }
                }
            }
        });
    }

    aggregateData(field) {
        const counts = {};
        this.data.filteredData.forEach(item => {
            const value = item[field] || 'Unknown';
            counts[value] = (counts[value] || 0) + 1;
        });
        return counts;
    }

    setupEventListeners() {
        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', this.toggleTheme.bind(this));
        
        // Refresh data
        document.getElementById('refresh-data').addEventListener('click', this.refreshData.bind(this));
        
        // Filters
        document.getElementById('apply-filters').addEventListener('click', this.applyFiltersAndUpdate.bind(this));
        document.getElementById('clear-filters').addEventListener('click', this.clearFilters.bind(this));
        
        // Confidence slider
        const confidenceSlider = document.getElementById('confidence-filter');
        confidenceSlider.addEventListener('input', (e) => {
            document.getElementById('confidence-value').textContent = `${Math.round(e.target.value * 100)}%`;
        });
        
        // Search
        document.getElementById('search-input').addEventListener('input', 
            this.debounce(this.handleSearch.bind(this), 300));
        
        // Pagination
        document.getElementById('prev-page').addEventListener('click', this.prevPage.bind(this));
        document.getElementById('next-page').addEventListener('click', this.nextPage.bind(this));
        
        // Export
        document.getElementById('export-data').addEventListener('click', this.exportData.bind(this));
        
        // Map controls
        document.getElementById('toggle-targets').addEventListener('click', this.toggleTargetsLayer.bind(this));
        document.getElementById('toggle-tenements').addEventListener('click', this.toggleTenementsLayer.bind(this));
        document.getElementById('fit-bounds').addEventListener('click', this.fitMapBounds.bind(this));
        
        // Responsive chart resize
        window.addEventListener('resize', this.debounce(() => {
            Object.values(this.charts).forEach(chart => {
                if (chart) chart.resize();
            });
            if (this.map) {
                this.map.invalidateSize();
            }
        }, 250));
    }

    toggleTheme() {
        const html = document.documentElement;
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Update theme toggle icon
        const icon = document.querySelector('#theme-toggle i');
        icon.setAttribute('data-lucide', newTheme === 'dark' ? 'sun' : 'moon');
        lucide.createIcons();
        
        // Update chart colors for theme
        setTimeout(() => {
            this.updateChartColors();
        }, 100);
    }

    updateChartColors() {
        const textColor = getComputedStyle(document.documentElement).getPropertyValue('--color-secondary');
        Chart.defaults.color = textColor;
        
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.update('none');
            }
        });
    }

    refreshData() {
        this.showLoading(true);
        setTimeout(async () => {
            try {
                await this.loadData();
                this.updateStats();
                this.populateFilters();
                this.applyFiltersAndUpdate();
                this.updateLastUpdated();
                this.updateCharts();
            } catch (error) {
                this.showError('Failed to refresh data');
            } finally {
                this.showLoading(false);
            }
        }, 500);
    }

    applyFiltersAndUpdate() {
        this.filters.location = document.getElementById('location-filter').value;
        this.filters.rockType = document.getElementById('rock-type-filter').value;
        this.filters.risk = document.getElementById('risk-filter').value;
        this.filters.confidence = parseFloat(document.getElementById('confidence-filter').value);
        
        this.filterData();
        this.currentPage = 1;
        this.updateTable();
        this.updateStats();
        this.updateCharts();
        this.updateMap();
    }

    clearFilters() {
        document.getElementById('location-filter').value = '';
        document.getElementById('rock-type-filter').value = '';
        document.getElementById('risk-filter').value = '';
        document.getElementById('confidence-filter').value = 0;
        document.getElementById('confidence-value').textContent = '0%';
        document.getElementById('search-input').value = '';
        
        this.filters = { location: '', rockType: '', risk: '', confidence: 0, search: '' };
        this.applyFiltersAndUpdate();
    }

    handleSearch() {
        this.filters.search = document.getElementById('search-input').value.toLowerCase();
        this.filterData();
        this.currentPage = 1;
        this.updateTable();
        this.updateMap();
    }

    filterData() {
        this.data.filteredData = this.data.targetsData.filter(item => {
            // Merge with exploration data
            const exploration = this.data.explorationData.find(exp => exp.Number === item.Number);
            const merged = { ...item, ...(exploration || {}) };
            
            return (
                (!this.filters.location || merged.Location === this.filters.location) &&
                (!this.filters.rockType || merged['Rock Type'] === this.filters.rockType) &&
                (!this.filters.risk || merged.Risk_Assessment === this.filters.risk) &&
                (parseFloat(merged.Prediction_Confidence) >= this.filters.confidence) &&
                (!this.filters.search || 
                    Object.values(merged).some(value => 
                        String(value).toLowerCase().includes(this.filters.search)
                    )
                )
            );
        }).map(item => {
            const exploration = this.data.explorationData.find(exp => exp.Number === item.Number);
            return {
                ...item,
                ...(exploration || {}),
                Latitude: parseFloat(item.Latitude) || 0,
                Longitude: parseFloat(item.Longitude) || 0,
                Prediction_Confidence: parseFloat(item.Prediction_Confidence) || 0,
                Pathfinder_Score: exploration ? parseFloat(exploration.Pathfinder_Score) || 0 : 0,
                Priority_Rank: exploration ? parseFloat(exploration.Priority_Rank) || 0 : 0
            };
        });
    }

    updateTable() {
        const tbody = document.getElementById('targets-tbody');
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        const pageData = this.data.filteredData.slice(start, end);
        
        tbody.innerHTML = pageData.map(item => {
            const riskBadge = this.getRiskBadge(item.Risk_Assessment);
            const priorityBadge = this.getPriorityBadge(item.Priority_Rank);
            
            return `
                <tr>
                    <td>${item.Number}</td>
                    <td>${item.Location}</td>
                    <td>${item.Latitude.toFixed(6)}, ${item.Longitude.toFixed(6)}</td>
                    <td>${item['Rock Type'] || 'N/A'}</td>
                    <td>${riskBadge}</td>
                    <td>${(item.Prediction_Confidence * 100).toFixed(2)}%</td>
                    <td>${priorityBadge}</td>
                    <td>
                        <button onclick="dashboard.viewDetails('${item.Number}')" class="btn-secondary text-xs">
                            <i data-lucide="eye" class="h-3 w-3 mr-1"></i>
                            View
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
        
        this.updatePagination();
        document.getElementById('table-count').textContent = `${this.data.filteredData.length} targets shown`;
        
        // Re-initialize icons for the new content
        lucide.createIcons();
    }

    getRiskBadge(risk) {
        if (!risk) return '<span class="badge badge-secondary">Unknown</span>';
        
        if (risk.includes('Excellent')) {
            return '<span class="badge badge-success">Excellent</span>';
        } else if (risk.includes('Good')) {
            return '<span class="badge badge-secondary">Good</span>';
        } else if (risk.includes('Moderate')) {
            return '<span class="badge badge-warning">Moderate</span>';
        } else {
            return '<span class="badge badge-error">High Risk</span>';
        }
    }

    getPriorityBadge(priority) {
        if (!priority || priority === 0) return '<span class="badge badge-secondary">N/A</span>';
        
        if (priority <= 3) {
            return `<span class="badge badge-success">High (${priority})</span>`;
        } else if (priority <= 6) {
            return `<span class="badge badge-secondary">Medium (${priority})</span>`;
        } else {
            return `<span class="badge badge-warning">Low (${priority})</span>`;
        }
    }

    updatePagination() {
        const totalPages = Math.ceil(this.data.filteredData.length / this.itemsPerPage);
        const start = (this.currentPage - 1) * this.itemsPerPage + 1;
        const end = Math.min(this.currentPage * this.itemsPerPage, this.data.filteredData.length);
        
        document.getElementById('showing-start').textContent = start;
        document.getElementById('showing-end').textContent = end;
        document.getElementById('total-count').textContent = this.data.filteredData.length;
        
        document.getElementById('prev-page').disabled = this.currentPage === 1;
        document.getElementById('next-page').disabled = this.currentPage === totalPages || totalPages === 0;
    }

    prevPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.updateTable();
        }
    }

    nextPage() {
        const totalPages = Math.ceil(this.data.filteredData.length / this.itemsPerPage);
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.updateTable();
        }
    }

    updateCharts() {
        // Destroy existing charts and recreate with filtered data
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        
        this.createRiskChart();
        this.createRockTypeChart();
        this.createScatterChart();
    }

    exportData() {
        const csvContent = this.convertToCSV(this.data.filteredData);
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `exploration_targets_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    convertToCSV(data) {
        if (!data.length) return '';
        
        const headers = Object.keys(data[0]);
        const csvHeaders = headers.join(',');
        const csvRows = data.map(row => 
            headers.map(header => {
                const value = row[header];
                // Escape quotes and wrap in quotes if contains comma
                if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                    return `"${value.replace(/"/g, '""')}"`;
                }
                return value;
            }).join(',')
        );
        
        return [csvHeaders, ...csvRows].join('\n');
    }

    viewDetails(targetNumber) {
        const target = this.data.filteredData.find(t => t.Number === targetNumber);
        if (!target) return;
        
        const details = `
            Target Details:
            Number: ${target.Number}
            Location: ${target.Location}
            Coordinates: ${target.Latitude}, ${target.Longitude}
            Rock Type: ${target['Rock Type'] || 'N/A'}
            Risk Assessment: ${target.Risk_Assessment}
            Prediction Confidence: ${(target.Prediction_Confidence * 100).toFixed(2)}%
            Priority Rank: ${target.Priority_Rank || 'N/A'}
            Pathfinder Score: ${target.Pathfinder_Score || 'N/A'}
        `;
        
        alert(details); // In a real app, this would be a modal
    }

    updateLastUpdated() {
        const now = new Date().toLocaleString();
        document.getElementById('last-updated').textContent = `Last updated: ${now}`;
    }

    showLoading(show) {
        const overlay = document.getElementById('loading-overlay');
        overlay.classList.toggle('hidden', !show);
    }

    showError(message) {
        console.error(message);
        // In a real app, this would show a toast notification or modal
        alert(`Error: ${message}`);
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Map functionality
    initializeMap() {
        try {
            // Initialize Leaflet map centered on Western Australia
            this.map = L.map('exploration-map').setView([-29.5, 120.5], 6);
            
            // Add OpenStreetMap tile layer
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 18
            }).addTo(this.map);
            
            // Initialize layer groups
            this.mapLayers.targets = L.layerGroup().addTo(this.map);
            this.mapLayers.tenements = L.layerGroup().addTo(this.map);
            
            // Add map event handlers
            this.map.on('moveend', () => {
                this.updateMapCenter();
            });
            
            // Initial map data load
            this.updateMap();
            
        } catch (error) {
            console.error('Failed to initialize map:', error);
            this.showError('Failed to initialize map');
        }
    }

    updateMap() {
        if (!this.map) return;
        
        // Clear existing layers
        this.mapLayers.targets.clearLayers();
        this.mapLayers.tenements.clearLayers();
        
        // Add target markers
        this.addTargetMarkers();
        this.addTenementMarkers();
        
        // Update map statistics
        this.updateMapStats();
    }

    addTargetMarkers() {
        const markers = [];
        
        this.data.filteredData.forEach(target => {
            if (target.Latitude && target.Longitude && target.Latitude !== 0 && target.Longitude !== 0) {
                const color = this.getTargetColor(target.Risk_Assessment);
                const size = this.getTargetSize(target.Prediction_Confidence);
                
                const marker = L.circleMarker([target.Latitude, target.Longitude], {
                    radius: size,
                    fillColor: color,
                    color: '#ffffff',
                    weight: 2,
                    opacity: 0.8,
                    fillOpacity: 0.7
                });
                
                // Create popup content
                const popupContent = this.createTargetPopup(target);
                marker.bindPopup(popupContent);
                
                // Add click event to highlight target
                marker.on('click', () => {
                    this.highlightTarget(target.Number);
                });
                
                this.mapLayers.targets.addLayer(marker);
                markers.push([target.Latitude, target.Longitude]);
            }
        });
        
        // Store markers for bounds calculation
        this.currentMarkers = markers;
    }

    addTenementMarkers() {
        const uniqueTenements = new Map();
        
        // Process tenement data to avoid duplicates
        this.data.tenementData.forEach(tenement => {
            const lat = parseFloat(tenement.latitude_gda94);
            const lng = parseFloat(tenement.longitude_gda94);
            
            if (lat && lng && lat !== 0 && lng !== 0) {
                const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
                if (!uniqueTenements.has(key)) {
                    uniqueTenements.set(key, tenement);
                }
            }
        });
        
        uniqueTenements.forEach(tenement => {
            const lat = parseFloat(tenement.latitude_gda94);
            const lng = parseFloat(tenement.longitude_gda94);
            const isAvailable = tenement.availability_assessment?.includes('Available');
            
            const marker = L.marker([lat, lng], {
                icon: this.createTenementIcon(isAvailable)
            });
            
            // Create popup content
            const popupContent = this.createTenementPopup(tenement);
            marker.bindPopup(popupContent);
            
            this.mapLayers.tenements.addLayer(marker);
        });
    }

    getTargetColor(riskAssessment) {
        if (!riskAssessment) return '#64748b'; // slate-500 for unknown
        
        if (riskAssessment.includes('Excellent')) {
            return '#16a34a'; // green-600
        } else if (riskAssessment.includes('Good')) {
            return '#2563eb'; // blue-600
        } else if (riskAssessment.includes('Moderate')) {
            return '#ea580c'; // orange-600
        } else {
            return '#dc2626'; // red-600 for high risk
        }
    }

    getTargetSize(confidence) {
        // Size based on confidence: 4-12px radius
        return Math.max(4, Math.min(12, confidence * 12));
    }

    createTenementIcon(isAvailable) {
        const color = isAvailable ? '#10b981' : '#dc2626'; // emerald-500 or red-600
        
        return L.divIcon({
            html: `<div style="
                width: 8px; 
                height: 8px; 
                background-color: ${color}; 
                border: 1px solid white; 
                border-radius: 2px;
            "></div>`,
            className: 'custom-tenement-icon',
            iconSize: [8, 8],
            iconAnchor: [4, 4]
        });
    }

    createTargetPopup(target) {
        return `
            <div class="popup-title">Target ${target.Number} - ${target.Location}</div>
            <div class="popup-content">
                <div class="popup-row">
                    <span class="popup-label">Coordinates:</span>
                    <span class="popup-value">${target.Latitude.toFixed(4)}, ${target.Longitude.toFixed(4)}</span>
                </div>
                <div class="popup-row">
                    <span class="popup-label">Rock Type:</span>
                    <span class="popup-value">${target['Rock Type'] || 'N/A'}</span>
                </div>
                <div class="popup-row">
                    <span class="popup-label">Risk Assessment:</span>
                    <span class="popup-value popup-risk ${this.getRiskClass(target.Risk_Assessment)}">
                        ${target.Risk_Assessment || 'Unknown'}
                    </span>
                </div>
                <div class="popup-row">
                    <span class="popup-label">Confidence:</span>
                    <span class="popup-value">${(target.Prediction_Confidence * 100).toFixed(1)}%</span>
                </div>
                ${target.Priority_Rank ? `
                <div class="popup-row">
                    <span class="popup-label">Priority Rank:</span>
                    <span class="popup-value">${target.Priority_Rank}</span>
                </div>
                ` : ''}
            </div>
        `;
    }

    createTenementPopup(tenement) {
        return `
            <div class="popup-title">Tenement Area</div>
            <div class="popup-content">
                <div class="popup-row">
                    <span class="popup-label">Location:</span>
                    <span class="popup-value">${tenement.location || 'N/A'}</span>
                </div>
                <div class="popup-row">
                    <span class="popup-label">Coordinates:</span>
                    <span class="popup-value">${tenement.coordinates_string || 'N/A'}</span>
                </div>
                <div class="popup-row">
                    <span class="popup-label">Status:</span>
                    <span class="popup-value">${tenement.tenement_status || 'Unknown'}</span>
                </div>
                <div class="popup-row">
                    <span class="popup-label">Availability:</span>
                    <span class="popup-value">${tenement.availability_assessment || 'Unknown'}</span>
                </div>
                <div class="popup-row">
                    <span class="popup-label">Tenement Count:</span>
                    <span class="popup-value">${tenement.tenement_count || '0'}</span>
                </div>
            </div>
        `;
    }

    getRiskClass(risk) {
        if (!risk) return 'unknown';
        if (risk.includes('Excellent')) return 'excellent';
        if (risk.includes('Good')) return 'good';
        if (risk.includes('Moderate')) return 'moderate';
        return 'unknown';
    }

    updateMapStats() {
        const visibleTargets = this.data.filteredData.length;
        const availableAreas = this.data.tenementData.filter(t => 
            t.availability_assessment?.includes('Available')).length;
            
        document.getElementById('map-targets-count').textContent = visibleTargets;
        document.getElementById('map-available-count').textContent = availableAreas;
    }

    updateMapCenter() {
        if (!this.map) return;
        
        const center = this.map.getCenter();
        const lat = center.lat.toFixed(2);
        const lng = center.lng.toFixed(2);
        const latDir = lat >= 0 ? 'N' : 'S';
        const lngDir = lng >= 0 ? 'E' : 'W';
        
        document.getElementById('map-center').textContent = 
            `${Math.abs(lat)}°${latDir}, ${Math.abs(lng)}°${lngDir}`;
    }

    toggleTargetsLayer() {
        const btn = document.getElementById('toggle-targets');
        
        if (this.map.hasLayer(this.mapLayers.targets)) {
            this.map.removeLayer(this.mapLayers.targets);
            btn.classList.remove('active');
        } else {
            this.map.addLayer(this.mapLayers.targets);
            btn.classList.add('active');
        }
    }

    toggleTenementsLayer() {
        const btn = document.getElementById('toggle-tenements');
        
        if (this.map.hasLayer(this.mapLayers.tenements)) {
            this.map.removeLayer(this.mapLayers.tenements);
            btn.classList.remove('active');
        } else {
            this.map.addLayer(this.mapLayers.tenements);
            btn.classList.add('active');
        }
    }

    fitMapBounds() {
        if (!this.map || !this.currentMarkers || this.currentMarkers.length === 0) return;
        
        try {
            const group = new L.featureGroup([
                ...Array.from(this.mapLayers.targets.getLayers()),
                ...Array.from(this.mapLayers.tenements.getLayers())
            ]);
            
            if (group.getLayers().length > 0) {
                this.map.fitBounds(group.getBounds(), { padding: [20, 20] });
            }
        } catch (error) {
            console.error('Error fitting map bounds:', error);
            // Fallback to Western Australia bounds
            this.map.setView([-29.5, 120.5], 6);
        }
    }

    highlightTarget(targetNumber) {
        // This could be enhanced to highlight the target in the table or show additional details
        console.log(`Highlighted target: ${targetNumber}`);
        
        // Scroll to target in table if visible
        const tableRows = document.querySelectorAll('#targets-tbody tr');
        tableRows.forEach(row => {
            const numberCell = row.cells[0];
            if (numberCell && numberCell.textContent === targetNumber) {
                row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                row.classList.add('highlight');
                setTimeout(() => row.classList.remove('highlight'), 2000);
            }
        });
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Set initial theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    // Update theme toggle icon
    const icon = document.querySelector('#theme-toggle i');
    if (icon) {
        icon.setAttribute('data-lucide', savedTheme === 'dark' ? 'sun' : 'moon');
    }
    
    // Initialize dashboard
    window.dashboard = new GeochemDashboard();
});
