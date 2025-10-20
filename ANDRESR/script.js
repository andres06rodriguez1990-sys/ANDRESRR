// Detector de Somnolencia - JavaScript
class DrowsinessDetector {
    constructor() {
        this.model = null;
        this.video = null;
        this.canvas = null;
        this.ctx = null;
        this.isDetecting = false;
        this.alarmAudio = null;
        this.isAlarmPlaying = false;
        this.lastPrediction = null;
        this.confidenceThreshold = 0.7;
        
        // Elementos del DOM
        this.statusDot = document.getElementById('statusDot');
        this.statusText = document.getElementById('statusText');
        this.confidenceValue = document.getElementById('confidenceValue');
        this.confidenceFill = document.getElementById('confidenceFill');
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.testAlarmBtn = document.getElementById('testAlarmBtn');
        
        // Controles de configuración de alarma
        this.alarmTypeSelect = document.getElementById('alarmType');
        this.alarmVolumeSlider = document.getElementById('alarmVolume');
        this.volumeValueDisplay = document.getElementById('volumeValue');
        this.progressiveAlarmCheckbox = document.getElementById('progressiveAlarm');
        
        this.initializeElements();
        this.setupEventListeners();
        this.createAlarmAudio();
    }
    
    initializeElements() {
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
    }
    
    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.startDetection());
        this.stopBtn.addEventListener('click', () => this.stopDetection());
        this.testAlarmBtn.addEventListener('click', () => this.testAlarm());
        
        // Event listeners para configuración de alarma
        this.alarmTypeSelect.addEventListener('change', (e) => {
            this.alarmConfig.type = e.target.value;
        });
        
        this.alarmVolumeSlider.addEventListener('input', (e) => {
            this.alarmConfig.volume = parseFloat(e.target.value);
            this.volumeValueDisplay.textContent = Math.round(e.target.value * 100) + '%';
        });
        
        this.progressiveAlarmCheckbox.addEventListener('change', (e) => {
            this.alarmConfig.progressive = e.target.checked;
        });
        
        // Manejo de errores de cámara
        this.video.addEventListener('error', (e) => {
            console.error('Error de cámara:', e);
            this.updateStatus('Error de cámara', 'error');
        });
    }
    
    createAlarmAudio() {
        // Crear contexto de audio
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.alarmInterval = null;
        this.alarmIntensity = 0;
        this.maxAlarmIntensity = 5;
        
        // Configuración de alarma
        this.alarmConfig = {
            volume: 0.5,
            type: 'emergency', // 'beep', 'siren', 'emergency', 'pulse'
            progressive: true
        };
        
        // Crear diferentes tipos de alarmas
        this.alarmTypes = {
            beep: () => this.createBeepAlarm(),
            siren: () => this.createSirenAlarm(),
            emergency: () => this.createEmergencyAlarm(),
            pulse: () => this.createPulseAlarm()
        };
    }
    
    createBeepAlarm() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime);
        
        const volume = this.alarmConfig.volume * (1 + this.alarmIntensity * 0.2);
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }
    
    createSirenAlarm() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'sawtooth';
        const baseFreq = 400 + (this.alarmIntensity * 100);
        const endFreq = 800 + (this.alarmIntensity * 200);
        
        oscillator.frequency.setValueAtTime(baseFreq, this.audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(endFreq, this.audioContext.currentTime + 0.5);
        oscillator.frequency.linearRampToValueAtTime(baseFreq, this.audioContext.currentTime + 1.0);
        
        const volume = this.alarmConfig.volume * (1 + this.alarmIntensity * 0.3);
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1.0);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 1.0);
    }
    
    createEmergencyAlarm() {
        // Alarma de emergencia con múltiples tonos
        const frequencies = [440, 554, 659, 880]; // A, C#, E, A
        const duration = 0.2;
        
        frequencies.forEach((freq, index) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(freq * (1 + this.alarmIntensity * 0.1), this.audioContext.currentTime);
            
            const startTime = this.audioContext.currentTime + (index * duration);
            const volume = this.alarmConfig.volume * (1 + this.alarmIntensity * 0.4);
            
            gainNode.gain.setValueAtTime(0, startTime);
            gainNode.gain.linearRampToValueAtTime(volume, startTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
            
            oscillator.start(startTime);
            oscillator.stop(startTime + duration);
        });
    }
    
    createPulseAlarm() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        const lfo = this.audioContext.createOscillator();
        const lfoGain = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // LFO para modulación
        lfo.connect(lfoGain);
        lfoGain.connect(oscillator.frequency);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
        
        lfo.frequency.setValueAtTime(8, this.audioContext.currentTime);
        lfoGain.gain.setValueAtTime(50, this.audioContext.currentTime);
        
        const volume = this.alarmConfig.volume * (1 + this.alarmIntensity * 0.3);
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.8);
        
        oscillator.start(this.audioContext.currentTime);
        lfo.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.8);
        lfo.stop(this.audioContext.currentTime + 0.8);
    }
    
    startAlarm() {
        if (this.alarmInterval) return; // Ya está sonando
        
        this.alarmIntensity = 0;
        this.playAlarmSound();
        
        if (this.alarmConfig.progressive) {
            this.alarmInterval = setInterval(() => {
                this.alarmIntensity = Math.min(this.alarmIntensity + 1, this.maxAlarmIntensity);
                this.playAlarmSound();
            }, 2000); // Incrementar intensidad cada 2 segundos
        } else {
            this.alarmInterval = setInterval(() => {
                this.playAlarmSound();
            }, 1500); // Repetir cada 1.5 segundos
        }
    }
    
    stopAlarm() {
        if (this.alarmInterval) {
            clearInterval(this.alarmInterval);
            this.alarmInterval = null;
        }
        this.alarmIntensity = 0;
    }
    
    playAlarmSound() {
        if (this.isAlarmPlaying) return;
        
        this.isAlarmPlaying = true;
        const alarmFunction = this.alarmTypes[this.alarmConfig.type];
        
        if (alarmFunction) {
            alarmFunction();
        }
        
        // Reset flag after sound duration
        setTimeout(() => {
            this.isAlarmPlaying = false;
        }, 1000);
    }
    
    async loadModel() {
        try {
            this.updateStatus('Cargando modelo...', 'loading');
            
            // URL del modelo de Teachable Machine
            const modelUrl = 'https://teachablemachine.withgoogle.com/models/icxwmC3xI/';
            
            // Cargar el modelo usando TensorFlow.js
            this.model = await tf.loadLayersModel(modelUrl + 'model.json');
            
            console.log('Modelo cargado exitosamente');
            this.updateStatus('Modelo cargado', 'ready');
            return true;
        } catch (error) {
            console.error('Error cargando el modelo:', error);
            this.updateStatus('Error cargando modelo', 'error');
            return false;
        }
    }
    
    async startCamera() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                }
            });
            
            this.video.srcObject = stream;
            
            return new Promise((resolve) => {
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    this.canvas.width = this.video.videoWidth;
                    this.canvas.height = this.video.videoHeight;
                    resolve(true);
                };
            });
        } catch (error) {
            console.error('Error accediendo a la cámara:', error);
            this.updateStatus('Error de cámara', 'error');
            return false;
        }
    }
    
    async startDetection() {
        try {
            this.startBtn.disabled = true;
            this.updateStatus('Iniciando...', 'loading');
            
            // Cargar modelo y cámara en paralelo
            const [modelLoaded, cameraStarted] = await Promise.all([
                this.loadModel(),
                this.startCamera()
            ]);
            
            if (!modelLoaded || !cameraStarted) {
                this.startBtn.disabled = false;
                return;
            }
            
            this.isDetecting = true;
            this.stopBtn.disabled = false;
            this.updateStatus('Detectando...', 'detecting');
            
            // Iniciar loop de detección
            this.detectionLoop();
            
        } catch (error) {
            console.error('Error iniciando detección:', error);
            this.updateStatus('Error de inicio', 'error');
            this.startBtn.disabled = false;
        }
    }
    
    stopDetection() {
        this.isDetecting = false;
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        
        // Detener stream de video
        if (this.video.srcObject) {
            const tracks = this.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            this.video.srcObject = null;
        }
        
        this.updateStatus('Detenido', 'stopped');
        this.statusDot.className = 'status-dot';
    }
    
    async detectionLoop() {
        if (!this.isDetecting) return;
        
        try {
            // Capturar frame del video
            this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
            
            // Preprocesar imagen para el modelo
            const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
            const tensor = this.preprocessImage(imageData);
            
            // Realizar predicción
            const prediction = await this.model.predict(tensor);
            const probabilities = await prediction.data();
            
            // Interpretar resultados
            const awakeProb = probabilities[0];
            const sleepyProb = probabilities[1];
            const maxProb = Math.max(awakeProb, sleepyProb);
            const isSleepy = sleepyProb > awakeProb && maxProb > this.confidenceThreshold;
            
            // Actualizar UI
            this.updatePrediction(isSleepy, maxProb);
            
            // Manejar alarma
            if (isSleepy) {
                this.startAlarm();
            } else {
                this.stopAlarm();
            }
            
            // Limpiar tensor
            tensor.dispose();
            prediction.dispose();
            
        } catch (error) {
            console.error('Error en detección:', error);
        }
        
        // Continuar loop
        if (this.isDetecting) {
            requestAnimationFrame(() => this.detectionLoop());
        }
    }
    
    preprocessImage(imageData) {
        // Convertir ImageData a tensor y redimensionar
        const tensor = tf.browser.fromPixels(imageData);
        const resized = tf.image.resizeBilinear(tensor, [224, 224]);
        const normalized = resized.div(255.0);
        const batched = normalized.expandDims(0);
        
        // Limpiar tensores intermedios
        tensor.dispose();
        resized.dispose();
        normalized.dispose();
        
        return batched;
    }
    
    updatePrediction(isSleepy, confidence) {
        const confidencePercent = Math.round(confidence * 100);
        
        // Actualizar indicador visual
        this.statusDot.className = `status-dot ${isSleepy ? 'sleepy' : 'awake'}`;
        this.statusText.textContent = isSleepy ? '¡Dormido!' : 'Despierto';
        
        // Actualizar barra de confianza
        this.confidenceValue.textContent = `${confidencePercent}%`;
        this.confidenceFill.style.width = `${confidencePercent}%`;
        
        // Cambiar color de la barra según el estado
        if (isSleepy) {
            this.confidenceFill.style.background = 'linear-gradient(90deg, #f87171, #dc2626)';
        } else {
            this.confidenceFill.style.background = 'linear-gradient(90deg, #4ade80, #22c55e)';
        }
    }
    
    updateStatus(message, type) {
        this.statusText.textContent = message;
        this.statusDot.className = `status-dot ${type}`;
    }
    
    testAlarm() {
        this.startAlarm();
        // Detener después de 5 segundos para la prueba
        setTimeout(() => {
            this.stopAlarm();
        }, 5000);
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    // Verificar compatibilidad del navegador
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Tu navegador no soporta acceso a la cámara. Por favor, usa un navegador moderno.');
        return;
    }
    
    if (!window.tf) {
        alert('Error cargando TensorFlow.js. Verifica tu conexión a internet.');
        return;
    }
    
    // Inicializar detector
    const detector = new DrowsinessDetector();
    
    // Manejar visibilidad de la página para pausar/reanudar detección
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && detector.isDetecting) {
            console.log('Página oculta - pausando detección');
        } else if (!document.hidden && detector.isDetecting) {
            console.log('Página visible - reanudando detección');
        }
    });
    
    // Manejar errores globales
    window.addEventListener('error', (event) => {
        console.error('Error global:', event.error);
    });
    
    // Manejar errores de promesas no capturadas
    window.addEventListener('unhandledrejection', (event) => {
        console.error('Promesa rechazada:', event.reason);
    });
});

// Funciones de utilidad para accesibilidad
function announceToScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.style.position = 'absolute';
    announcement.style.left = '-10000px';
    announcement.style.width = '1px';
    announcement.style.height = '1px';
    announcement.style.overflow = 'hidden';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    setTimeout(() => {
        document.body.removeChild(announcement);
    }, 1000);
}

// Optimizaciones de rendimiento
const performanceObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
        if (entry.entryType === 'measure') {
            console.log(`${entry.name}: ${entry.duration}ms`);
        }
    }
});

if (window.PerformanceObserver) {
    performanceObserver.observe({ entryTypes: ['measure'] });
}
