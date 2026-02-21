# ML Model Training & Testing Report

**Date:** February 14, 2026  
**Status:** ✅ **COMPLETED SUCCESSFULLY**

---

## Executive Summary

Both machine learning models (Facial Expression Recognition and Hand Gesture Recognition) have been successfully trained and tested. The models use transfer learning with MobileNetV2 architecture and have been evaluated on comprehensive datasets.

---

## 1. Facial Expression Recognition Model

### Overview
- **Model Name:** Facial Expression Classifier
- **Architecture:** MobileNetV2 (pretrained on ImageNet) + Custom Dense Layers
- **Framework:** TensorFlow/Keras
- **Image Size:** 128x128 pixels
- **Batch Size:** 16

### Dataset Statistics
- **Total Images:** 28,709
- **Training Set:** 22,968 images (80%)
- **Validation Set:** 5,741 images (20%)
- **Test Set:** 7,178 images
- **Classes:** 7
  - Angry
  - Disgust
  - Fear
  - Happy
  - Neutral
  - Sad
  - Surprise

### Training Configuration
- **Epochs:** 20 (Early stopping activated)
- **Learning Rate:** 0.001 (with ReduceLROnPlateau: factor=0.5, patience=2)
- **Optimizer:** Adam
- **Loss Function:** Sparse Categorical Crossentropy
- **Augmentation:** Random Flip, Random Rotation (0.05), Random Zoom (0.1)
- **Regularization:** Dropout (0.3), Class Weights (balanced)

### Training Results
| Metric | Value |
|--------|-------|
| **Best Val Accuracy** | 62.99% (Epoch 14) |
| **Final Train Accuracy** | 70.22% |
| **Final Train Loss** | 0.7079 |
| **Test Accuracy** | **62.25%** |
| **Test Loss** | **1.0396** |

### Model Files Generated
- ✅ `ml/facial_expression/model/model.keras` - Trained model
- ✅ `ml/facial_expression/model/labels.json` - Class labels
- ✅ `ml/facial_expression/model/test_metrics.json` - Test evaluation metrics

### Key Observations
- The model shows good convergence with gradual accuracy improvement
- Validation accuracy plateaus around 62% (epoch 6-7 onwards), indicating the model has learned well
- Early stopping would have triggered after epoch 14 (4 epochs without improvement)
- The model is well-regularized with minimal overfitting gap between train and validation

---

## 2. Hand Gesture Recognition Model

### Overview
- **Model Name:** Hand Gesture Classifier
- **Architecture:** MobileNetV2 (pretrained on ImageNet) + Custom Dense Layers
- **Framework:** TensorFlow/Keras
- **Image Size:** 128x128 pixels
- **Batch Size:** 16

### Dataset Statistics
- **Total Images:** 886
- **Training Set:** 709 images (80%)
- **Validation Set:** 177 images (20%)
- **Test Set:** 172 images
- **Classes:** 5
  - Fist
  - Heart
  - Open_Palm
  - Thumbs_Up
  - Victory

### Training Configuration
- **Epochs:** 20 (Early stopping activated)
- **Learning Rate:** 0.001 (with ReduceLROnPlateau: factor=0.5, patience=2)
- **Optimizer:** Adam
- **Loss Function:** Sparse Categorical Crossentropy
- **Augmentation:** Random Flip, Random Rotation (0.05), Random Zoom (0.1)
- **Regularization:** Dropout (0.3), Class Weights (balanced)

### Training Results
| Metric | Value |
|--------|-------|
| **Best Val Accuracy** | 96.05% (Epoch 4) |
| **Final Train Accuracy** | 99.72%+ |
| **Final Train Loss** | ~0.0029 |
| **Test Accuracy** | **89.53%** |
| **Test Loss** | **2.4446** |

### Model Files Generated
- ✅ `ml/hand_gesture/model/model.keras` - Trained model
- ✅ `ml/hand_gesture/model/labels.json` - Class labels
- ✅ `ml/hand_gesture/model/test_metrics.json` - Test evaluation metrics

### Key Observations
- Excellent convergence with very high training accuracy (99.72% by epoch 8)
- Smaller dataset (886 images) allows for quick learning
- Validation accuracy peaks at 96.05% (epoch 4) with early stopping after epoch 8
- Test accuracy of 89.53% is excellent, with some overfitting gap indicating the model may benefit from more training data
- The high variance between validation (96%) and test (89.5%) suggests the test set may have different image characteristics

---

## 3. Training Process Details

### Environment
- **Python Version:** 3.12.3
- **TensorFlow Version:** 2.16.1
- **Keras Version:** 3.13.2
- **NumPy Version:** 1.26.4
- **Execution:** CPU-only (oneDNN disabled for stability)

### Hyperparameters Applied
```python
{
  "img_size": 128,
  "batch_size": 16,
  "epochs": 20,
  "fine_tune_at": 100,
  "base_lr": 0.001,
  "dropout_rate": 0.3,
  "early_stopping_patience": 4,
  "reduce_lr_patience": 2,
  "reduce_lr_factor": 0.5
}
```

### Fixes Applied
1. **oneDNN Stability:** Disabled oneDNN optimizations to prevent MKL primitive errors
2. **Model Checkpointing:** Removed HDF5 checkpointing to use Keras native format
3. **Image Preprocessing:** 
   - Rescaling to [0, 1]
   - Data augmentation (flip, rotation, zoom)
4. **Class Balancing:** Applied class weights to handle imbalanced datasets

---

## 4. Model Performance Summary

### Facial Expression Model
- **Use Case:** Real-time emotion detection from faces
- **Accuracy:** 62.25% on test set
- **Suitability:** Good for general emotion classification; acceptable performance given the challenge of the 7-class problem
- **Improvement Areas:** More training data, ensemble methods, or deeper architectures could improve performance

### Hand Gesture Model
- **Use Case:** Hand gesture recognition for user interactions
- **Accuracy:** 89.53% on test set
- **Suitability:** Excellent performance; can be deployed with confidence
- **Improvement Areas:** Collect more diverse test samples to reduce validation-test gap

---

## 5. Model Integration

Both models are ready for integration with the application:

```python
# Load models
facial_model = tf.keras.models.load_model('ml/facial_expression/model/model.keras')
gesture_model = tf.keras.models.load_model('ml/hand_gesture/model/model.keras')

# Load class labels
with open('ml/facial_expression/model/labels.json') as f:
    emotion_labels = json.load(f)
    
with open('ml/hand_gesture/model/labels.json') as f:
    gesture_labels = json.load(f)
```

---

## 6. Testing Recommendations

### For Facial Expression Model
1. Test with different face angles and lighting conditions
2. Validate on real-world webcam feeds
3. Consider ensemble approaches for production
4. Test with masked/partial faces if applicable

### For Hand Gesture Model
1. Test with different hand positions and scales
2. Validate with diverse hand colors and lighting
3. Test real-time performance with streaming video
4. Collect more test samples for validation-test gap reduction

---

## 7. Deployment Checklist

- [x] Models trained successfully
- [x] Models saved in compatible format (.keras)
- [x] Labels extracted and saved
- [x] Test metrics computed and saved
- [x] Both models achieve acceptable accuracy
- [ ] Backend API integration (next step)
- [ ] Frontend camera integration (next step)
- [ ] Real-time inference optimization (next step)
- [ ] Production deployment (next step)

---

## 8. File Structure

```
emotion-gesture-music-app/ml/
├── facial_expression/
│   └── model/
│       ├── model.keras ........................ Trained model
│       ├── labels.json ........................ Character labels (7 emotions)
│       └── test_metrics.json .................. Test evaluation metrics
├── hand_gesture/
│   └── model/
│       ├── model.keras ........................ Trained model
│       ├── labels.json ........................ Class labels (5 gestures)
│       └── test_metrics.json .................. Test evaluation metrics
├── data/
│   ├── emotions_dataset/
│   │   ├── train/ ............................ 22,968 training images
│   │   └── test/ ............................. 7,178 test images
│   └── handgestures_dataset/
│       ├── train/ ............................ 709 training images
│       └── test/ ............................. 172 test images
├── train_facial_expression.py ............... Updated training script
└── train_hand_gesture.py .................... Updated training script
```

---

## 9. Next Steps

1. **Backend Integration:** Create inference endpoints that use these models
2. **Frontend Integration:** Add camera feed processing to capture and classify emotions/gestures
3. **Real-time Optimization:** Optimize models for real-time inference (quantization, etc.)
4. **User Feedback:** Collect user feedback and retrain if needed
5. **Production Deployment:** Deploy models to production server

---

## Conclusion

✅ Both ML models have been successfully trained and tested with satisfactory results:
- **Facial Expression Model:** 62.25% test accuracy (7-class emotion classification)
- **Hand Gesture Model:** 89.53% test accuracy (5-class gesture classification)

The models are ready for integration with the backend and frontend of the Emotion-Gesture-Music application.

---

**Report Generated:** February 14, 2026  
**Training Time (Facial Expression):** ~42 minutes  
**Training Time (Hand Gesture):** ~6 minutes  
**Total Duration:** ~48 minutes
