// DOM Elements
const video = document.getElementById('webcam');
const canvas = document.getElementById('output');
const ctx = canvas.getContext('2d');
const startButton = document.getElementById('startButton');
const translationOutput = document.getElementById('translationOutput');

// Training buttons
const trainABtn = document.getElementById('trainA');
const trainBBtn = document.getElementById('trainB');
const trainCBtn = document.getElementById('trainC');
const saveModelBtn = document.getElementById('saveModel');
const loadModelBtn = document.getElementById('loadModel');

// Model variables
let net;
let classifier;
let isPredicting = false;

// Initialize the application
async function init() {
    try {
        // Load the HandPose model
        net = await handpose.load();
        console.log('HandPose model loaded');
        
        // Initialize the KNN classifier
        classifier = knnClassifier.create();
        
        // Set up event listeners
        setupEventListeners();
        
    } catch (err) {
        console.error('Failed to initialize app:', err);
        alert('Failed to initialize the application. Please check the console for details.');
    }
}

// Set up event listeners
function setupEventListeners() {
    startButton.addEventListener('click', toggleWebcam);
    trainABtn.addEventListener('click', () => train('A'));
    trainBBtn.addEventListener('click', () => train('B'));
    trainCBtn.addEventListener('click', () => train('C'));
    saveModelBtn.addEventListener('click', saveModel);
    loadModelBtn.addEventListener('click', loadModel);
}

// Toggle webcam on/off
async function toggleWebcam() {
    if (video.srcObject) {
        // Stop the webcam
        video.srcObject.getTracks().forEach(track => track.stop());
        video.srcObject = null;
        startButton.textContent = 'Start Camera';
        isPredicting = false;
    } else {
        // Start the webcam
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: 640,
                    height: 480,
                    facingMode: 'user'
                },
                audio: false
            });
            
            video.srcObject = stream;
            await video.play();
            
            // Set canvas dimensions to match video
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            
            startButton.textContent = 'Stop Camera';
            isPredicting = true;
            
            // Start prediction loop
            predict();
            
        } catch (err) {
            console.error('Error accessing webcam:', err);
            alert('Could not access the webcam. Please ensure you have granted camera permissions.');
        }
    }
}

// Train the model with a specific class
async function train(className) {
    if (!video.srcObject) {
        alert('Please start the webcam first');
        return;
    }
    
    try {
        // Get hand landmarks
        const hands = await net.estimateHands(video);
        
        if (hands.length > 0) {
            // Get the hand landmarks
            const hand = hands[0];
            const landmarks = hand.landmarks;
            
            // Flatten the landmarks array to create a feature vector
            const features = landmarks.flat();
            
            // Add the example to the classifier
            classifier.addExample(features, className);
            
            // Visual feedback
            translationOutput.textContent = `Trained ${className}`;
            setTimeout(() => {
                if (isPredicting) {
                    translationOutput.textContent = 'Show me a sign...';
                }
            }, 1000);
            
            console.log(`Trained class: ${className}`);
        } else {
            translationOutput.textContent = 'No hand detected. Please show your hand to the camera.';
        }
    } catch (err) {
        console.error('Error during training:', err);
        translationOutput.textContent = 'Error during training. Please try again.';
    }
}

// Make predictions
async function predict() {
    if (!isPredicting) return;
    
    try {
        // Get hand landmarks
        const hands = await net.estimateHands(video);
        
        // Clear the canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (hands.length > 0) {
            const hand = hands[0];
            const landmarks = hand.landmarks;
            
            // Draw hand landmarks
            drawHand(landmarks);
            
            // Only make predictions if we have some training data
            if (classifier.getNumClasses() > 0) {
                // Flatten the landmarks array to create a feature vector
                const features = landmarks.flat();
                
                // Make a prediction
                const result = await classifier.predictClass(features);
                
                // Update the UI with the prediction
                const confidence = (result.confidences[result.label] * 100).toFixed(2);
                if (confidence > 80) {  // Only show predictions with >80% confidence
                    translationOutput.textContent = `Sign: ${result.label} (${confidence}%)`;
                }
            }
        }
    } catch (err) {
        console.error('Error during prediction:', err);
    }
    
    // Continue the prediction loop
    if (isPredicting) {
        requestAnimationFrame(predict);
    }
}

// Draw hand landmarks on the canvas
function drawHand(landmarks) {
    // Draw connections
    const fingerJoints = [
        [0, 1, 2, 3, 4],       // Thumb
        [0, 5, 6, 7, 8],       // Index finger
        [0, 9, 10, 11, 12],    // Middle finger
        [0, 13, 14, 15, 16],   // Ring finger
        [0, 17, 18, 19, 20]    // Pinky
    ];
    
    // Draw connections
    ctx.strokeStyle = '#FF0000';
    ctx.lineWidth = 2;
    
    fingerJoints.forEach(finger => {
        for (let i = 0; i < finger.length - 1; i++) {
            const start = landmarks[finger[i]];
            const end = landmarks[finger[i + 1]];
            
            ctx.beginPath();
            ctx.moveTo(start[0], start[1]);
            ctx.lineTo(end[0], end[1]);
            ctx.stroke();
        }
    });
    
    // Draw keypoints
    ctx.fillStyle = '#00FF00';
    landmarks.forEach(point => {
        ctx.beginPath();
        ctx.arc(point[0], point[1], 3, 0, 2 * Math.PI);
        ctx.fill();
    });
}

// Save the trained model
function saveModel() {
    const dataset = classifier.getClassifierDataset();
    const datasetObj = {};
    
    Object.keys(dataset).forEach(key => {
        const data = dataset[key].dataSync();
        datasetObj[key] = Array.from(data);
    });
    
    const jsonStr = JSON.stringify(datasetObj);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sign-language-model.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    translationOutput.textContent = 'Model saved successfully!';
}

// Load a trained model
async function loadModel() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        try {
            const jsonStr = await file.text();
            const dataset = JSON.parse(jsonStr);
            const tensorObj = {};
            
            Object.keys(dataset).forEach(key => {
                tensorObj[key] = tf.tensor2d(dataset[key], [dataset[key].length / 63, 63]);
            });
            
            classifier.setClassifierDataset(tensorObj);
            translationOutput.textContent = 'Model loaded successfully!';
            console.log('Model loaded:', classifier.getNumClasses(), 'classes');
            
        } catch (err) {
            console.error('Error loading model:', err);
            translationOutput.textContent = 'Error loading model. Please try again.';
        }
    };
    
    input.click();
}

// Initialize the application when the page loads
window.addEventListener('DOMContentLoaded', init);
