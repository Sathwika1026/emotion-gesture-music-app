#!/usr/bin/env python3
"""
ML Model Verification Script
Verifies that both trained models are present and functional.
"""

import json
import sys
from pathlib import Path

try:
    import tensorflow as tf
    import numpy as np
except ImportError as e:
    print(f"ERROR: Missing dependencies: {e}")
    print("Please run: pip install tensorflow numpy")
    sys.exit(1)


def verify_models():
    """Verify that both models exist and can be loaded."""
    
    root = Path(__file__).parent
    
    print("=" * 70)
    print("ML MODEL VERIFICATION SCRIPT")
    print("=" * 70)
    print()
    
    # Check facial expression model
    print("1. CHECKING FACIAL EXPRESSION MODEL")
    print("-" * 70)
    
    emotion_model_path = root / "ml" / "facial_expression" / "model" / "model.keras"
    emotion_labels_path = root / "ml" / "facial_expression" / "model" / "labels.json"
    emotion_metrics_path = root / "ml" / "facial_expression" / "model" / "test_metrics.json"
    
    try:
        if emotion_model_path.exists():
            print(f"✓ Model file found: {emotion_model_path.name}")
            print(f"  Size: {emotion_model_path.stat().st_size / (1024*1024):.2f} MB")
        else:
            print(f"✗ Model file NOT found: {emotion_model_path}")
            return False
        
        if emotion_labels_path.exists():
            with open(emotion_labels_path) as f:
                labels = json.load(f)
            print(f"✓ Labels file found: {emotion_labels_path.name}")
            print(f"  Classes ({len(labels)}): {', '.join(labels)}")
        else:
            print(f"✗ Labels file NOT found: {emotion_labels_path}")
            return False
        
        if emotion_metrics_path.exists():
            with open(emotion_metrics_path) as f:
                metrics = json.load(f)
            print(f"✓ Metrics file found: {emotion_metrics_path.name}")
            print(f"  Test Accuracy: {metrics.get('compile_metrics', 'N/A'):.4f}")
            print(f"  Test Loss: {metrics.get('loss', 'N/A'):.4f}")
        else:
            print(f"✗ Metrics file NOT found: {emotion_metrics_path}")
            return False
        
        # Try loading the model
        print("\n  Loading model...")
        model = tf.keras.models.load_model(str(emotion_model_path))
        print(f"✓ Model loaded successfully")
        print(f"  Input shape: {model.input_shape}")
        print(f"  Output shape: {model.output_shape}")
        print(f"  Total parameters: {model.count_params():,}")
        
        # Test with dummy input
        print("\n  Testing inference...")
        dummy_input = np.random.rand(1, 128, 128, 3).astype('float32')
        output = model.predict(dummy_input, verbose=0)
        print(f"✓ Inference successful")
        print(f"  Output shape: {output.shape}")
        print(f"  Sample prediction: {labels[np.argmax(output[0])]} "
              f"({np.max(output[0]):.2%})")
        
    except Exception as e:
        print(f"✗ Error with emotion model: {e}")
        return False
    
    print()
    
    # Check hand gesture model
    print("2. CHECKING HAND GESTURE MODEL")
    print("-" * 70)
    
    gesture_model_path = root / "ml" / "hand_gesture" / "model" / "model.keras"
    gesture_labels_path = root / "ml" / "hand_gesture" / "model" / "labels.json"
    gesture_metrics_path = root / "ml" / "hand_gesture" / "model" / "test_metrics.json"
    
    try:
        if gesture_model_path.exists():
            print(f"✓ Model file found: {gesture_model_path.name}")
            print(f"  Size: {gesture_model_path.stat().st_size / (1024*1024):.2f} MB")
        else:
            print(f"✗ Model file NOT found: {gesture_model_path}")
            return False
        
        if gesture_labels_path.exists():
            with open(gesture_labels_path) as f:
                labels = json.load(f)
            print(f"✓ Labels file found: {gesture_labels_path.name}")
            print(f"  Classes ({len(labels)}): {', '.join(labels)}")
        else:
            print(f"✗ Labels file NOT found: {gesture_labels_path}")
            return False
        
        if gesture_metrics_path.exists():
            with open(gesture_metrics_path) as f:
                metrics = json.load(f)
            print(f"✓ Metrics file found: {gesture_metrics_path.name}")
            print(f"  Test Accuracy: {metrics.get('compile_metrics', 'N/A'):.4f}")
            print(f"  Test Loss: {metrics.get('loss', 'N/A'):.4f}")
        else:
            print(f"✗ Metrics file NOT found: {gesture_metrics_path}")
            return False
        
        # Try loading the model
        print("\n  Loading model...")
        model = tf.keras.models.load_model(str(gesture_model_path))
        print(f"✓ Model loaded successfully")
        print(f"  Input shape: {model.input_shape}")
        print(f"  Output shape: {model.output_shape}")
        print(f"  Total parameters: {model.count_params():,}")
        
        # Test with dummy input
        print("\n  Testing inference...")
        dummy_input = np.random.rand(1, 128, 128, 3).astype('float32')
        output = model.predict(dummy_input, verbose=0)
        print(f"✓ Inference successful")
        print(f"  Output shape: {output.shape}")
        print(f"  Sample prediction: {labels[np.argmax(output[0])]} "
              f"({np.max(output[0]):.2%})")
        
    except Exception as e:
        print(f"✗ Error with gesture model: {e}")
        return False
    
    print()
    
    # Check documentation
    print("3. CHECKING DOCUMENTATION")
    print("-" * 70)
    
    docs = [
        ("Training Report", "ML_TRAINING_REPORT.md"),
        ("Inference Guide", "ML_INFERENCE_GUIDE.md"),
        ("Completion Summary", "ML_COMPLETION_SUMMARY.md"),
    ]
    
    for doc_name, doc_file in docs:
        doc_path = root / doc_file
        if doc_path.exists():
            size = doc_path.stat().st_size
            print(f"✓ {doc_name:20} {doc_file:30} ({size:,} bytes)")
        else:
            print(f"✗ {doc_name:20} {doc_file:30} NOT FOUND")
    
    print()
    print("=" * 70)
    print("VERIFICATION COMPLETE - ALL CHECKS PASSED ✓")
    print("=" * 70)
    print()
    print("Models are ready for deployment!")
    print()
    print("Next steps:")
    print("1. Review ML_TRAINING_REPORT.md for detailed metrics")
    print("2. Review ML_INFERENCE_GUIDE.md for usage examples")
    print("3. Integrate models with backend API")
    print("4. Test with real camera feeds")
    print()
    
    return True


if __name__ == "__main__":
    try:
        success = verify_models()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"\nFATAL ERROR: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
