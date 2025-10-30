# Sign Language Translator

A browser-based application that translates sign language letters in real-time using computer vision and machine learning.

## Features

- Real-time hand tracking and sign language recognition
- Train the model with your own hand signs
- Save and load trained models
- Responsive design that works on desktop and mobile devices
- No server required - runs entirely in the browser

## How to Use

1. **Start the Camera**: Click the "Start Camera" button to begin.
2. **Train the Model**:
   - Show a hand sign to the camera
   - Click the corresponding letter button (A, B, or C) to train that sign
   - Repeat with different hand positions to improve accuracy
3. **Test the Model**:
   - After training, show the same hand signs to see the translation
   - The recognized letter will appear on screen with a confidence percentage
4. **Save/Load Models**:
   - Click "Save Model" to download your trained model
   - Use "Load Model" to load a previously saved model

## Technologies Used

- [TensorFlow.js](https://www.tensorflow.org/js)
- [HandPose model](https://github.com/tensorflow/tfjs-models/tree/master/handpose)
- [KNN Classifier](https://github.com/tensorflow/tfjs-models/tree/master/knn-classifier)
- Vanilla JavaScript, HTML5, and CSS3

## Setup and Installation

1. Clone this repository
2. Open `index.html` in a modern web browser
   - For best results, use Chrome or Firefox
   - Make sure to allow camera access when prompted

## Deployment

To deploy this application to Netlify:

1. Push your code to a GitHub repository
2. Log in to [Netlify](https://www.netlify.com/)
3. Click "New site from Git" and select your repository
4. Configure the build settings (usually the defaults are fine)
5. Click "Deploy site"

## Limitations

- This is a basic implementation that recognizes simple hand signs
- Accuracy depends on lighting conditions and hand positioning
- The model needs to be trained with your specific hand signs
- Currently supports a limited set of letters (A, B, C) but can be extended

## Future Improvements

- Add more letters and words to the vocabulary
- Implement word and sentence recognition
- Add visual feedback during training
- Improve the UI/UX
- Add support for two-handed signs
- Implement a training mode with guided instructions

## License

This project is open source and available under the [MIT License](LICENSE).
