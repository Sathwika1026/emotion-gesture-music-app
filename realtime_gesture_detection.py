"""
Real-time Hand Gesture & Emotion Detection with Ensemble Voting
Improves real-time inference reliability with test-time augmentation
"""

import numpy as np
import tensorflow as tf
from pathlib import Path
import json
import cv2


class EnsembleGestureDetector:
    """Ensemble detector using multiple augmented views for robustness"""
    
    def __init__(self, model_path, labels_path):
        """Load model with error handling"""
        try:
            self.model = tf.keras.models.load_model(str(model_path))
            with open(labels_path) as f:
                self.labels = json.load(f)
            self.target_size = self.model.input_shape[1]
            print(f"✓ Model loaded: {model_path.name}")
            print(f"✓ Classes: {', '.join(self.labels)}")
        except Exception as e:
            print(f"✗ Failed to load model: {e}")
            raise
    
    def preprocess_image(self, image, target_size=None):
        """Preprocess single image"""
        if target_size is None:
            target_size = self.target_size
        
        # Ensure image is RGB
        if len(image.shape) == 2:  # Grayscale
            image = cv2.cvtColor(image, cv2.COLOR_GRAY2RGB)
        elif image.shape[2] == 4:  # RGBA
            image = cv2.cvtColor(image, cv2.COLOR_RGBA2RGB)
        
        # Resize
        image = cv2.resize(image, (target_size, target_size))
        
        # Normalize to [0, 1]
        image = image.astype('float32') / 255.0
        return image
    
    def predict_with_augmentation(self, image, num_augmentations=5):
        """
        Predict using ensemble of augmented views for robustness.
        
        This helps with real-time inference by averaging predictions
        across slightly different views of the same image.
        """
        predictions = []
        
        # Original prediction
        processed = self.preprocess_image(image)
        processed = np.expand_dims(processed, axis=0)
        pred = self.model.predict(processed, verbose=0)
        predictions.append(pred[0])
        
        # Augmented predictions for robustness
        h, w = image.shape[:2]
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
            brightness = np.random.uniform(0.8, 1.2)
            aug_img = cv2.convertScaleAbs(aug_img * brightness)
            
            processed = self.preprocess_image(aug_img)
            processed = np.expand_dims(processed, axis=0)
            pred = self.model.predict(processed, verbose=0)
            predictions.append(pred[0])
        
        # Average predictions
        avg_pred = np.mean(predictions, axis=0)
        return avg_pred
    
    def predict_single(self, image, use_ensemble=True):
        """
        Predict gesture from image with optional ensemble voting.
        
        Args:
            image: Input image (BGR from OpenCV or RGB array)
            use_ensemble: Use ensemble augmentation for better robustness
            
        Returns:
            dict: prediction, confidence, and all class probabilities
        """
        if use_ensemble:
            prediction = self.predict_with_augmentation(image, num_augmentations=4)
        else:
            processed = self.preprocess_image(image)
            processed = np.expand_dims(processed, axis=0)
            prediction = self.model.predict(processed, verbose=0)[0]
        
        pred_idx = np.argmax(prediction)
        confidence = float(prediction[pred_idx])
        gesture = self.labels[pred_idx]
        
        return {
            "gesture": gesture,
            "confidence": confidence,
            "all_probabilities": {
                self.labels[i]: float(prediction[i])
                for i in range(len(self.labels))
            },
            "is_confident": confidence > 0.6  # Confidence threshold
        }
    
    def run_realtime(self, camera_id=0, confidence_threshold=0.5):
        """
        Run real-time gesture detection from webcam.
        
        Args:
            camera_id: Camera device ID (default 0)
            confidence_threshold: Only display predictions above this threshold
        """
        cap = cv2.VideoCapture(camera_id)
        
        if not cap.isOpened():
            print(f"✗ Could not open camera {camera_id}")
            return
        
        print("✓ Starting real-time detection (press 'q' to exit)")
        
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            # Mirror frame for selfie view
            frame = cv2.flip(frame, 1)
            h, w = frame.shape[:2]
            
            # Detect gesture
            result = self.predict_single(frame, use_ensemble=True)
            
            # Prepare display text
            gesture = result["gesture"]
            conf = result["confidence"]
            is_conf = result["is_confident"]
            
            # Color based on confidence
            color = (0, 255, 0) if is_conf else (0, 165, 255)  # Green or Orange
            
            # Display gesture
            text = f"{gesture}: {conf:.1%}"
            cv2.putText(frame, text, (10, 40), 
                       cv2.FONT_HERSHEY_SIMPLEX, 1, color, 2)
            
            # Display confidence threshold indicator
            if not is_conf:
                cv2.putText(frame, "Low confidence", (10, 80),
                           cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 165, 255), 2)
            
            # Display all probabilities as bars
            y_offset = 130
            for i, label in enumerate(self.labels):
                prob = result["all_probabilities"][label]
                bar_width = int(prob * 200)
                cv2.rectangle(frame, (10, y_offset + i*25), 
                            (10 + bar_width, y_offset + i*25 + 15),
                            (0, 255, 0), -1)
                text = f"{label}: {prob:.0%}"
                cv2.putText(frame, text, (220, y_offset + i*25 + 12),
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
            
            # Display instructions
            cv2.putText(frame, "Press 'q' to exit", (10, h - 10),
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (200, 200, 200), 1)
            
            # Show frame
            cv2.imshow("Hand Gesture Detection (Ensemble)", frame)
            
            # Check for exit
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
        
        cap.release()
        cv2.destroyAllWindows()
        print("✓ Detection stopped")


def main():
    """Example usage"""
    # Paths
    root = Path(".")
    model_path = root / "ml" / "hand_gesture" / "model" / "model.keras"
    labels_path = root / "ml" / "hand_gesture" / "model" / "labels.json"
    
    if not model_path.exists():
        print(f"✗ Model not found: {model_path}")
        return
    
    # Create detector
    detector = EnsembleGestureDetector(model_path, labels_path)
    
    # Run real-time detection
    print("\n🎥 Starting real-time hand gesture detection...")
    print("Make sure your webcam is connected and working.")
    detector.run_realtime(camera_id=0)


if __name__ == "__main__":
    main()
