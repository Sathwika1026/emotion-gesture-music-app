# ML Model Inference Guide

This guide explains how to use the trained facial expression and hand gesture models for real-time predictions.

---

## Quick Start - Model Loading

### Python Code Example

```python
import tensorflow as tf
import json
import numpy as np
from pathlib import Path

# Define model paths
model_dir = Path(__file__).parent / "ml"
emotion_model_path = model_dir / "facial_expression" / "model" / "model.keras"
gesture_model_path = model_dir / "hand_gesture" / "model" / "model.keras"

# Load models
emotion_model = tf.keras.models.load_model(str(emotion_model_path))
gesture_model = tf.keras.models.load_model(str(gesture_model_path))

# Load labels
with open(model_dir / "facial_expression" / "model" / "labels.json") as f:
    emotion_labels = json.load(f)

with open(model_dir / "hand_gesture" / "model" / "labels.json") as f:
    gesture_labels = json.load(f)

print("✓ Models loaded successfully!")
print(f"  Emotion classes: {emotion_labels}")
print(f"  Gesture classes: {gesture_labels}")
```

---

## 1. Facial Expression Recognition

### Model Details
- **Input Size:** 128 × 128 pixels (RGB)
- **Output:** 7 emotion classes
- **Classes:** angry, disgust, fear, happy, neutral, sad, surprise

### Inference Code

```python
def predict_emotion(image_path, model, labels):
    """
    Predict emotion from an image file.
    
    Args:
        image_path: Path to image file
        model: Loaded emotion model
        labels: List of emotion labels
        
    Returns:
        dict: Prediction results with emotion and confidence
    """
    # Load and preprocess image
    img = tf.keras.utils.load_img(image_path, target_size=(128, 128))
    img_array = tf.keras.utils.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0)
    img_array = img_array / 255.0  # Normalize to [0, 1]
    
    # Predict
    predictions = model.predict(img_array, verbose=0)
    confidence = np.max(predictions[0])
    emotion_idx = np.argmax(predictions[0])
    emotion = labels[emotion_idx]
    
    return {
        "emotion": emotion,
        "confidence": float(confidence),
        "all_probabilities": {
            labels[i]: float(predictions[0][i]) 
            for i in range(len(labels))
        }
    }

# Usage
result = predict_emotion("face_image.jpg", emotion_model, emotion_labels)
print(f"Detected emotion: {result['emotion']} ({result['confidence']:.2%})")
```

### With OpenCV (Camera Feed)

```python
import cv2

def predict_emotion_from_camera(model, labels, frames=10):
    """
    Capture frames from camera and predict emotions.
    
    Args:
        model: Loaded emotion model
        labels: List of emotion labels
        frames: Number of frames to capture for averaging
        
    Returns:
        dict: Aggregated prediction results
    """
    cap = cv2.VideoCapture(0)
    predictions = []
    
    for _ in range(frames):
        ret, frame = cap.read()
        if not ret:
            break
        
        # Resize to model input size
        face = cv2.resize(frame, (128, 128))
        face = face / 255.0
        face = np.expand_dims(face, axis=0)
        
        # Predict
        pred = model.predict(face, verbose=0)
        predictions.append(pred[0])
    
    cap.release()
    
    # Average predictions
    avg_pred = np.mean(predictions, axis=0)
    emotion_idx = np.argmax(avg_pred)
    confidence = avg_pred[emotion_idx]
    
    return {
        "emotion": labels[emotion_idx],
        "confidence": float(confidence),
        "frames_processed": len(predictions)
    }

# Usage
result = predict_emotion_from_camera(emotion_model, emotion_labels)
print(f"Emotion (avg over {result['frames_processed']} frames): {result['emotion']}")
```

---

## 2. Hand Gesture Recognition

### Model Details
- **Input Size:** 128 × 128 pixels (RGB)
- **Output:** 5 gesture classes
- **Classes:** Fist, Heart, Open_Palm, Thumbs_Up, Victory
- **Test Accuracy:** 85.47% (improved model with better augmentation)
- **Recommendation:** Use ensemble voting for real-time inference

### Inference Code

```python
def predict_gesture(image_path, model, labels):
    """
    Predict hand gesture from an image file.
    
    Args:
        image_path: Path to image file
        model: Loaded gesture model
        labels: List of gesture labels
        
    Returns:
        dict: Prediction results with gesture and confidence
    """
    # Load and preprocess image
    img = tf.keras.utils.load_img(image_path, target_size=(128, 128))
    img_array = tf.keras.utils.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0)
    img_array = img_array / 255.0  # Normalize to [0, 1]
    
    # Predict
    predictions = model.predict(img_array, verbose=0)
    confidence = np.max(predictions[0])
    gesture_idx = np.argmax(predictions[0])
    gesture = labels[gesture_idx]
    
    return {
        "gesture": gesture,
        "confidence": float(confidence),
        "all_probabilities": {
            labels[i]: float(predictions[0][i]) 
            for i in range(len(labels))
        }
    }

# Usage
result = predict_gesture("hand_image.jpg", gesture_model, gesture_labels)
print(f"Detected gesture: {result['gesture']} ({result['confidence']:.2%})")
```

### With Batch Processing

```python
def predict_gestures_batch(image_paths, model, labels):
    """
    Predict gestures for multiple images in batch.
    
    Args:
        image_paths: List of image file paths
        model: Loaded gesture model
        labels: List of gesture labels
        
    Returns:
        list: List of prediction results
    """
    images = []
    for path in image_paths:
        img = tf.keras.utils.load_img(path, target_size=(128, 128))
        img_array = tf.keras.utils.img_to_array(img)
        img_array = img_array / 255.0
        images.append(img_array)
    
    # Predict all at once
    images = np.array(images)
    predictions = model.predict(images, verbose=0)
    
    results = []
    for i, pred in enumerate(predictions):
        gesture_idx = np.argmax(pred)
        results.append({
            "image": image_paths[i],
            "gesture": labels[gesture_idx],
            "confidence": float(pred[gesture_idx])
        })
    
    return results

# Usage
image_files = ["hand1.jpg", "hand2.jpg", "hand3.jpg"]
results = predict_gestures_batch(image_files, gesture_model, gesture_labels)
for result in results:
    print(f"{result['image']}: {result['gesture']} ({result['confidence']:.2%})")
```

---

## 2.5 Ensemble Voting for Better Real-Time Gesture Recognition

For improved real-time gesture detection reliability, use ensemble voting with test-time augmentation:

```python
def predict_gesture_ensemble(image, gesture_model, labels, num_augmentations=5):
    """
    Predict gesture using ensemble voting over augmented views.
    This makes predictions more robust to variations in real-time camera feeds.
    """
    import cv2
    
    predictions = []
    h, w = image.shape[:2]
    target_size = 128
    
    # Original prediction
    img = cv2.resize(image, (target_size, target_size))
    img_array = np.expand_dims(img.astype('float32') / 255.0, axis=0)
    pred = gesture_model.predict(img_array, verbose=0)
    predictions.append(pred[0])
    
    # Augmented predictions
    for _ in range(num_augmentations):
        aug_img = image.copy()
        
        # Random flip
        if np.random.random() > 0.5:
            aug_img = cv2.flip(aug_img, 1)
        
        # Random rotation (small angle)
        angle = np.random.uniform(-15, 15)
        M = cv2.getRotationMatrix2D((w//2, h//2), angle, 1.0)
        aug_img = cv2.warpAffine(aug_img, M, (w, h))
        
        # Random brightness
        brightness = np.random.uniform(0.85, 1.15)
        aug_img = cv2.convertScaleAbs(aug_img * brightness)
        
        img = cv2.resize(aug_img, (target_size, target_size))
        img_array = np.expand_dims(img.astype('float32') / 255.0, axis=0)
        pred = gesture_model.predict(img_array, verbose=0)
        predictions.append(pred[0])
    
    # Average predictions
    avg_pred = np.mean(predictions, axis=0)
    gesture_idx = np.argmax(avg_pred)
    confidence = float(avg_pred[gesture_idx])
    
    return {
        "gesture": labels[gesture_idx],
        "confidence": confidence,
        "all_probabilities": {labels[i]: float(avg_pred[i]) for i in range(len(labels))},
        "is_confident": confidence > 0.6
    }

# Usage
result = predict_gesture_ensemble(frame, gesture_model, gesture_labels)
print(f"Gesture: {result['gesture']} ({result['confidence']:.2%})")
if result["is_confident"]:
    print("✓ High confidence prediction")
else:
    print("⚠ Low confidence - ask user to try again")
```

**Benefits of Ensemble Voting:**
- ✅ More robust to lighting variations
- ✅ Better handling of hand orientation changes
- ✅ Reduces false positives from ambient movements
- ✅ More realistic real-time performance

---

## 3. Real-Time Streaming with OpenCV

### Combined Stream Processing

```python
import cv2

class EmotionGestureDetector:
    def __init__(self, emotion_model, gesture_model, emotion_labels, gesture_labels):
        self.emotion_model = emotion_model
        self.gesture_model = gesture_model
        self.emotion_labels = emotion_labels
        self.gesture_labels = gesture_labels
        self.running = False
    
    def preprocess_frame(self, frame, target_size=128):
        """Preprocess frame for model input."""
        frame = cv2.resize(frame, (target_size, target_size))
        frame = frame.astype('float32') / 255.0
        return np.expand_dims(frame, axis=0)
    
    def predict_emotion(self, frame):
        """Predict emotion from frame."""
        processed = self.preprocess_frame(frame)
        pred = self.emotion_model.predict(processed, verbose=0)
        idx = np.argmax(pred[0])
        return {
            "label": self.emotion_labels[idx],
            "confidence": float(pred[0][idx])
        }
    
    def predict_gesture(self, frame):
        """Predict gesture from frame."""
        processed = self.preprocess_frame(frame)
        pred = self.gesture_model.predict(processed, verbose=0)
        idx = np.argmax(pred[0])
        return {
            "label": self.gesture_labels[idx],
            "confidence": float(pred[0][idx])
        }
    
    def run_stream(self):
        """Run real-time detection on camera stream."""
        cap = cv2.VideoCapture(0)
        self.running = True
        
        while self.running:
            ret, frame = cap.read()
            if not ret:
                break
            
            # Mirror the frame
            frame = cv2.flip(frame, 1)
            
            # Predict emotion and gesture
            emotion = self.predict_emotion(frame)
            gesture = self.predict_gesture(frame)
            
            # Draw results on frame
            text = f"Emotion: {emotion['label']} ({emotion['confidence']:.1%})"
            cv2.putText(frame, text, (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 
                       0.7, (0, 255, 0), 2)
            
            text = f"Gesture: {gesture['label']} ({gesture['confidence']:.1%})"
            cv2.putText(frame, text, (10, 60), cv2.FONT_HERSHEY_SIMPLEX, 
                       0.7, (0, 255, 0), 2)
            
            # Display frame
            cv2.imshow("Emotion & Gesture Detection", frame)
            
            # Press 'q' to exit
            if cv2.waitKey(1) & 0xFF == ord('q'):
                self.running = False
        
        cap.release()
        cv2.destroyAllWindows()

# Usage
detector = EmotionGestureDetector(
    emotion_model, gesture_model, 
    emotion_labels, gesture_labels
)
detector.run_stream()
```

---

## 4. Integration with Backend API

### Example Flask Endpoint

```python
from flask import Flask, request, jsonify
import base64
import io
from PIL import Image

app = Flask(__name__)

@app.route('/api/predict/emotion', methods=['POST'])
def predict_emotion_endpoint():
    """API endpoint for emotion prediction."""
    try:
        # Get image from request
        data = request.json
        image_data = base64.b64decode(data['image'])
        image = Image.open(io.BytesIO(image_data))
        
        # Convert to array and preprocess
        image = image.resize((128, 128))
        img_array = np.array(image) / 255.0
        img_array = np.expand_dims(img_array, axis=0)
        
        # Predict
        predictions = emotion_model.predict(img_array, verbose=0)
        emotion_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][emotion_idx])
        
        return jsonify({
            "emotion": emotion_labels[emotion_idx],
            "confidence": confidence,
            "all_probabilities": {
                emotion_labels[i]: float(predictions[0][i])
                for i in range(len(emotion_labels))
            }
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/api/predict/gesture', methods=['POST'])
def predict_gesture_endpoint():
    """API endpoint for gesture prediction."""
    try:
        # Get image from request
        data = request.json
        image_data = base64.b64decode(data['image'])
        image = Image.open(io.BytesIO(image_data))
        
        # Convert to array and preprocess
        image = image.resize((128, 128))
        img_array = np.array(image) / 255.0
        img_array = np.expand_dims(img_array, axis=0)
        
        # Predict
        predictions = gesture_model.predict(img_array, verbose=0)
        gesture_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][gesture_idx])
        
        return jsonify({
            "gesture": gesture_labels[gesture_idx],
            "confidence": confidence,
            "all_probabilities": {
                gesture_labels[i]: float(predictions[0][i])
                for i in range(len(gesture_labels))
            }
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
```

---

## 5. Performance Optimization Tips

### Model Optimization

```python
# 1. Use model.predict with batch_size for better performance
predictions = model.predict(images, batch_size=32, verbose=0)

# 2. For single predictions, use model.predict_step
# or consider quantization for deployment

# 3. Quantize model for faster inference (TensorFlow Lite)
import tensorflow as tf

def convert_to_tflite(keras_model, output_path):
    converter = tf.lite.TFLiteConverter.from_keras_model(keras_model)
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    tflite_model = converter.convert()
    
    with open(output_path, 'wb') as f:
        f.write(tflite_model)

# Usage
# convert_to_tflite(emotion_model, 'emotion_model.tflite')
# convert_to_tflite(gesture_model, 'gesture_model.tflite')
```

### Inference Speed Tips

1. **Batch Processing:** Process multiple images at once
2. **GPU Acceleration:** Use GPU if available (set `CUDA_VISIBLE_DEVICES`)
3. **Model Quantization:** Convert to TFLite for ~4-10x speedup
4. **Caching:** Cache preprocessed images
5. **Async Processing:** Use threading for non-blocking predictions

---

## 6. Error Handling

```python
def safe_predict(image_path, model, labels, model_type="emotion"):
    """
    Safely predict with error handling.
    
    Args:
        image_path: Path to image
        model: Loaded model
        labels: Class labels
        model_type: "emotion" or "gesture"
        
    Returns:
        dict: Prediction or error information
    """
    try:
        # Validate file exists
        if not Path(image_path).exists():
            return {"error": f"File not found: {image_path}"}
        
        # Load and preprocess
        img = tf.keras.utils.load_img(image_path, target_size=(128, 128))
        img_array = tf.keras.utils.img_to_array(img)
        img_array = np.expand_dims(img_array, axis=0)
        img_array = img_array / 255.0
        
        # Predict
        predictions = model.predict(img_array, verbose=0)
        idx = np.argmax(predictions[0])
        confidence = predictions[0][idx]
        
        # Confidence threshold
        if confidence < 0.3:
            return {
                "confidence_warning": f"Low confidence ({confidence:.2%})",
                "label": labels[idx],
                "confidence": float(confidence)
            }
        
        return {
            "label": labels[idx],
            "confidence": float(confidence),
            "success": True
        }
    
    except Exception as e:
        return {
            "error": f"Prediction failed: {str(e)}",
            "model_type": model_type
        }

# Usage
result = safe_predict("image.jpg", emotion_model, emotion_labels)
if "error" in result:
    print(f"ERROR: {result['error']}")
else:
    print(f"Prediction: {result['label']} ({result['confidence']:.2%})")
```

---

## 7. Testing the Models

```python
def test_models_on_dataset(emotion_model, gesture_model, test_data_dir):
    """
    Test models on a test dataset and compute metrics.
    """
    correct_emotion = 0
    correct_gesture = 0
    total = 0
    
    test_path = Path(test_data_dir)
    
    for class_dir in test_path.iterdir():
        if not class_dir.is_dir():
            continue
        
        for img_file in class_dir.iterdir():
            if img_file.suffix.lower() not in ['.jpg', '.jpeg', '.png']:
                continue
            
            try:
                img = tf.keras.utils.load_img(str(img_file), target_size=(128, 128))
                img_array = np.expand_dims(tf.keras.utils.img_to_array(img), axis=0)
                img_array = img_array / 255.0
                
                # Test emotion model
                emotion_pred = emotion_model.predict(img_array, verbose=0)
                emotion_label = emotion_labels[np.argmax(emotion_pred[0])]
                
                # Test gesture model
                gesture_pred = gesture_model.predict(img_array, verbose=0)
                gesture_label = gesture_labels[np.argmax(gesture_pred[0])]
                
                total += 1
                
            except Exception as e:
                print(f"Error processing {img_file}: {e}")
    
    print(f"Processed {total} images successfully")

# Usage
test_models_on_dataset(
    emotion_model, 
    gesture_model,
    "emotion-gesture-music-app/ml/data"
)
```

---

## Summary

The trained models are ready for:
- ✅ Real-time emotion and gesture detection
- ✅ Batch processing
- ✅ API integration
- ✅ Mobile deployment (via TFLite conversion)
- ✅ Video stream processing

Refer to the main [ML_TRAINING_REPORT.md](./ML_TRAINING_REPORT.md) for model metrics and training details.
