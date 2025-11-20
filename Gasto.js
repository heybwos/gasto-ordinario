// ==========================================
// FIREBASE CONFIGURATION
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyDZdiI0trPYr-UxRD2Tq7nJZ3gb4uXiqU0",
    authDomain: "gastoiot.firebaseapp.com",
    databaseURL: "https://gastoiot-default-rtdb.firebaseio.com",
    projectId: "gastoiot",
    storageBucket: "gastoiot.firebasestorage.app",
    messagingSenderId: "1019942279715",
    appId: "1:1019942279715:web:b86aaefcc53508894aef96"
};

firebase.initializeApp(firebaseConfig);
const database = firebase.database();

console.log("✅ Firebase inicializado - GastoIOT");

// ==========================================
// VARIABLES GLOBALES
// ==========================================
let realtimeChart = null;
let realtimeData = {
    labels: [],
    consumo: [],
    potencia: [],
    corriente: []
};

const MAX_PUNTOS = 20; // Mostrar últimos 20 puntos

// ==========================================
// TAB NAVIGATION
// ==========================================
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(tabName + '-tab').classList.add('active');
    event.target.classList.add('active');
}

// ==========================================
// INICIALIZAR GRÁFICA EN TIEMPO REAL
// ==========================================
function initializeRealtimeChart() {
    const ctx = document.getElementById('realtimeChart').getContext('2d');
    
    realtimeChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: realtimeData.labels,
            datasets: [
                {
                    label: 'Consumo (kWh)',
                    data: realtimeData.consumo,
                    borderColor: '#ffdd57',
                    backgroundColor: 'rgba(255, 221, 87, 0.2)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    yAxisID: 'y'
                },
                {
                    label: 'Potencia (kW)',
                    data: realtimeData.potencia,
                    borderColor: '#8a4fff',
                    backgroundColor: 'rgba(138, 79, 255, 0.2)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: false,
                    yAxisID: 'y1'
                },
                {
                    label: 'Corriente (A)',
                    data: realtimeData.corriente,
                    borderColor: '#b784ff',
                    backgroundColor: 'rgba(183, 132, 255, 0.2)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: false,
                    yAxisID: 'y2'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    labels: { 
                        color: '#fff',
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(42, 0, 64, 0.9)',
                    titleColor: '#ffdd57',
                    bodyColor: '#fff',
                    borderColor: '#8a4fff',
                    borderWidth: 2
                }
            },
            scales: {
                x: {
                    ticks: { 
                        color: '#b784ff',
                        maxRotation: 45,
                        minRotation: 45
                    },
                    grid: { color: 'rgba(138, 79, 255, 0.2)' }
                },
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Consumo (kWh)',
                        color: '#ffdd57'
                    },
                    ticks: { color: '#ffdd57' },
                    grid: { color: 'rgba(255, 221, 87, 0.1)' }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Potencia (kW)',
                        color: '#8a4fff'
                    },
                    ticks: { color: '#8a4fff' },
                    grid: { drawOnChartArea: false }
                },
                y2: {
                    type: 'linear',
                    display: false,
                    position: 'right'
                }
            }
        }
    });
    
    console.log("✅ Gráfica en tiempo real inicializada");
}

// ==========================================
// ACTUALIZAR GRÁFICA EN TIEMPO REAL
// ==========================================
function updateRealtimeChart(corriente, potencia, consumo) {
    const now = new Date();
    const timeLabel = now.getHours().toString().padStart(2, '0') + ':' + 
                     now.getMinutes().toString().padStart(2, '0') + ':' + 
                     now.getSeconds().toString().padStart(2, '0');
    
    // Agregar nuevo punto
    realtimeData.labels.push(timeLabel);
    realtimeData.consumo.push(consumo);
    realtimeData.potencia.push(potencia);
    realtimeData.corriente.push(corriente);
    
    // Mantener solo los últimos MAX_PUNTOS
    if (realtimeData.labels.length > MAX_PUNTOS) {
        realtimeData.labels.shift();
        realtimeData.consumo.shift();
        realtimeData.potencia.shift();
        realtimeData.corriente.shift();
    }
    
    // Actualizar gráfica
    if (realtimeChart) {
        realtimeChart.update('none'); // 'none' = sin animación para mejor rendimiento
    }
}

// ==========================================
// REAL-TIME DATA DISPLAY
// ==========================================
function updateDisplay(data) {
    if (data.corriente !== undefined) {
        document.getElementById('currentValue').innerHTML = 
            data.corriente.toFixed(3) + '<span class="unit"> A</span>';
    }
    
    if (data.voltaje !== undefined) {
        document.getElementById('voltageValue').innerHTML = 
            data.voltaje.toFixed(0) + '<span class="unit"> V</span>';
    }
    
    if (data.potencia_kw !== undefined) {
        document.getElementById('powerValue').innerHTML = 
            data.potencia_kw.toFixed(3) + '<span class="unit"> kW</span>';
    }
    
    if (data.fp !== undefined) {
        document.getElementById('fpValue').textContent = data.fp.toFixed(2);
    }
    
    if (data.diario_kwh !== undefined) {
        document.getElementById('dailyEnergy').innerHTML = 
            data.diario_kwh.toFixed(3) + '<span class="unit"> kWh</span>';
        const costoDiario = data.diario_kwh * 1.1;
        document.getElementById('dailyCost').textContent = '$' + costoDiario.toFixed(2) + ' MXN';
        document.getElementById('dailyCostMain').innerHTML = 
            '$' + costoDiario.toFixed(2) + '<span class="unit"> MXN</span>';
    }
    
    if (data.bimestral_kwh !== undefined) {
        document.getElementById('bimonthlyEnergy').innerHTML = 
            data.bimestral_kwh.toFixed(3) + '<span class="unit"> kWh</span>';
        const costoBimestral = data.bimestral_kwh * 1.1;
        document.getElementById('bimonthlyCost').textContent = '$' + costoBimestral.toFixed(2) + ' MXN';
        document.getElementById('bimonthlyCostMain').innerHTML = 
            '$' + costoBimestral.toFixed(2) + '<span class="unit"> MXN</span>';
    }

    const now = new Date();
    const timeString = now.getHours().toString().padStart(2, '0') + ':' + 
                     now.getMinutes().toString().padStart(2, '0') + ':' + 
                     now.getSeconds().toString().padStart(2, '0');
    document.getElementById('lastUpdate').textContent = timeString;
    
    // Actualizar gráfica en tiempo real
    if (data.corriente !== undefined && data.potencia_kw !== undefined && data.diario_kwh !== undefined) {
        updateRealtimeChart(data.corriente, data.potencia_kw, data.diario_kwh);
    }
}

// ==========================================
// HISTORY SEARCH
// ==========================================
function searchHistory() {
    const searchDate = document.getElementById('searchDate').value;
    const searchDay = document.getElementById('searchDay').value;
    const searchHour = document.getElementById('searchHour').value;
    const searchDateFrom = document.getElementById('searchDateFrom').value;
    const searchDateTo = document.getElementById('searchDateTo').value;

    const resultsContainer = document.getElementById('resultsContainer');
    const resultsDiv = document.getElementById('searchResults');
    
    resultsDiv.innerHTML = '<div class="no-results">Buscando...</div>';
    resultsContainer.style.display = 'block';

    let queryPath = '/Historial';
    
    if (searchDate) {
        const [year, month, day] = searchDate.split('-');
        queryPath = `/Historial/${year}/${month}/${day}`;
        
        if (searchHour) {
            queryPath += `/${searchHour}`;
        }
        
        performSearch(queryPath, searchDay);
    } else if (searchDateFrom && searchDateTo) {
        performRangeSearch(searchDateFrom, searchDateTo, searchDay, searchHour);
    } else {
        resultsDiv.innerHTML = '<div class="no-results">Por favor selecciona una fecha o rango</div>';
    }
}

function performSearch(path, dayFilter) {
    const resultsDiv = document.getElementById('searchResults');
    
    database.ref(path).once('value')
        .then(snapshot => {
            const data = snapshot.val();
            if (!data) {
                resultsDiv.innerHTML = '<div class="no-results">No se encontraron datos</div>';
                return;
            }

            const results = [];
            processData(data, results, dayFilter);

            if (results.length === 0) {
                resultsDiv.innerHTML = '<div class="no-results">No hay datos que coincidan</div>';
            } else {
                displayResults(results);
            }
        })
        .catch(error => {
            console.error("Error:", error);
            resultsDiv.innerHTML = '<div class="no-results">Error al buscar</div>';
        });
}

function processData(data, results, dayFilter) {
    if (data.timestamp) {
        if (!dayFilter || data.dia_semana == dayFilter) {
            results.push(data);
        }
    } else {
        for (let key in data) {
            processData(data[key], results, dayFilter);
        }
    }
}

function performRangeSearch(dateFrom, dateTo, dayFilter, hourFilter) {
    const resultsDiv = document.getElementById('searchResults');
    const startDate = new Date(dateFrom);
    const endDate = new Date(dateTo);
    
    const promises = [];
    const results = [];

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const year = d.getFullYear();
        const month = (d.getMonth() + 1).toString().padStart(2, '0');
        const day = d.getDate().toString().padStart(2, '0');
        
        let path = `/Historial/${year}/${month}/${day}`;
        if (hourFilter) {
            path += `/${hourFilter}`;
        }
        
        promises.push(
            database.ref(path).once('value')
                .then(snapshot => {
                    const data = snapshot.val();
                    if (data) {
                        processData(data, results, dayFilter);
                    }
                })
        );
    }

    Promise.all(promises)
        .then(() => {
            if (results.length === 0) {
                resultsDiv.innerHTML = '<div class="no-results">No hay datos en este rango</div>';
            } else {
                displayResults(results);
            }
        })
        .catch(error => {
            console.error("Error:", error);
            resultsDiv.innerHTML = '<div class="no-results">Error al buscar</div>';
        });
}

function displayResults(results) {
    const resultsDiv = document.getElementById('searchResults');
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    
    results.sort((a, b) => b.timestamp - a.timestamp);
    
    let html = '';
    results.forEach(result => {
        const dateStr = result.fecha || 'Fecha desconocida';
        const timeStr = result.hora ? `${result.hora}:00` : 'Hora desconocida';
        const dayName = result.dia_semana !== undefined ? days[result.dia_semana] : '';
        
        html += `
            <div class="result-item">
                <div class="time">${dayName ? dayName + ', ' : ''}${dateStr} - ${timeStr}</div>
                <div class="data">
                    <div>⚡ Corriente: <strong>${result.corriente?.toFixed(3) || 0} A</strong></div>
                    <div>💡 Potencia: <strong>${result.potencia_w?.toFixed(0) || 0} W</strong></div>
                    <div>📊 kW: <strong>${result.potencia_kw?.toFixed(3) || 0} kW</strong></div>
                    <div>📈 Diario: <strong>${result.diario_kwh?.toFixed(3) || 0} kWh</strong></div>
                    <div>📉 Bimestral: <strong>${result.bimestral_kwh?.toFixed(3) || 0} kWh</strong></div>
                </div>
            </div>
        `;
    });
    
    resultsDiv.innerHTML = html;
}

// ==========================================
// FIREBASE LISTENERS
// ==========================================
function setupFirebaseListeners() {
    database.ref('/Mediciones').on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            updateDisplay({
                corriente: data.Irms || 0,
                voltaje: data.Vrms || 127,
                potencia_kw: data.PActiva || 0,
                fp: data.FP || 1.0,
                diario_kwh: data.Consumo_diario || 0,
                bimestral_kwh: data.Consumo_bimestral || 0
            });
        }
    });
}

// ==========================================
// INITIALIZATION
// ==========================================
window.addEventListener('load', () => {
    initializeRealtimeChart();
    setupFirebaseListeners();
    updateDisplay({ 
        corriente: 0, 
        voltaje: 127,
        potencia_kw: 0, 
        fp: 1.0,
        diario_kwh: 0, 
        bimestral_kwh: 0 
    });
    
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('searchDate').value = today;
    
    console.log("✅ Sistema GastoIOT inicializado con gráfica en tiempo real");
});