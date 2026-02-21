import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'  # Hide TensorFlow logs
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '1'  # Enable CPU optimizations

import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications import EfficientNetB0
from tensorflow.keras.applications.efficientnet import preprocess_input
from tensorflow.keras.callbacks import ModelCheckpoint, ReduceLROnPlateau, EarlyStopping
import numpy as np
from PIL import Image

# Configure TensorFlow for CPU optimization
tf.config.threading.set_intra_op_parallelism_threads(4)
tf.config.threading.set_inter_op_parallelism_threads(4)

# ======================
# Settings
# ======================
IMG_SIZE = 224
BATCH_SIZE = 16  # Smaller batch for CPU
EPOCHS_STAGE1 = 40
EPOCHS_STAGE2 = 20

# Dataset paths (script runs inside ml folder)
TRAIN_DIR = "data/emotions_dataset/train"
VAL_DIR = "data/emotions_dataset/test"

MODEL_SAVE_PATH = "facial_expression/model/best_model.keras"
os.makedirs(os.path.dirname(MODEL_SAVE_PATH), exist_ok=True)

# ======================
# Data Cleaning Functions
# ======================
def validate_dataset(data_dir):
    """Validate dataset and report statistics (no copying)"""
    print(f"\nValidating dataset: {data_dir}")
    
    total_images = 0
    valid_images = 0
    invalid_files = []
    
    for emotion_class in os.listdir(data_dir):
        class_path = os.path.join(data_dir, emotion_class)
        if not os.path.isdir(class_path):
            continue
        
        print(f"Checking class: {emotion_class}")
        class_valid = 0
        class_total = 0
        
        for img_file in os.listdir(class_path):
            img_path = os.path.join(class_path, img_file)
            if not os.path.isfile(img_path):
                continue
            
            total_images += 1
            class_total += 1
            
            # Quick validation
            try:
                with Image.open(img_path) as img:
                    img.verify()
                with Image.open(img_path) as img:
                    img = img.convert('RGB')
                    if img.width >= 48 and img.height >= 48:
                        valid_images += 1
                        class_valid += 1
                    else:
                        invalid_files.append(img_path)
            except Exception as e:
                invalid_files.append(img_path)
        
        print(f"  {emotion_class}: {class_valid}/{class_total} images valid")
    
    if invalid_files:
        print(f"\nFound {len(invalid_files)} invalid images (TensorFlow will skip them)")
        for f in invalid_files[:3]:  # Show first 3
            print(f"  - {f}")
        if len(invalid_files) > 3:
            print(f"  ... and {len(invalid_files) - 3} more")
    
    print(f"\nTotal: {valid_images}/{total_images} valid ({valid_images*100//max(total_images,1):.1f}%)")
    return data_dir

# Validate datasets (no copying - use original data)
print("=" * 60)
print("STEP 1: DATA VALIDATION")
print("=" * 60)
TRAIN_DIR = validate_dataset(TRAIN_DIR)
VAL_DIR = validate_dataset(VAL_DIR)

# ======================
# Enhanced Data Generators with Aggressive Augmentation
# ======================
print("\n" + "=" * 60)
print("STEP 2: DATA AUGMENTATION & LOADING")
print("=" * 60)

train_datagen = tf.keras.preprocessing.image.ImageDataGenerator(
    preprocessing_function=preprocess_input,
    rotation_range=30,
    width_shift_range=0.2,
    height_shift_range=0.2,
    shear_range=0.2,
    zoom_range=0.2,
    horizontal_flip=True,
    brightness_range=[0.7, 1.3],
    fill_mode='nearest',
    channel_shift_range=20.0
)

val_datagen = tf.keras.preprocessing.image.ImageDataGenerator(
    preprocessing_function=preprocess_input
)

train_generator = train_datagen.flow_from_directory(
    TRAIN_DIR,
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode="categorical",
    shuffle=True,
    seed=42
)

val_generator = val_datagen.flow_from_directory(
    VAL_DIR,
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode="categorical",
    shuffle=False
)

NUM_CLASSES = train_generator.num_classes
print(f"\nNumber of classes: {NUM_CLASSES}")
print(f"Training samples: {train_generator.samples}")
print(f"Validation samples: {val_generator.samples}")

# ======================
# Class Weights (handle imbalance)
# ======================
print("\n" + "=" * 60)
print("STEP 3: CLASS BALANCING")
print("=" * 60)

class_counts = train_generator.classes
counts = np.bincount(class_counts)
total = np.sum(counts)

class_weights = {}
for i in range(len(counts)):
    class_weights[i] = (total / (len(counts) * counts[i])) ** 0.5  # Smoothed weights

print("\nClass distribution:")
for i, (class_name, count) in enumerate(zip(train_generator.class_indices.keys(), counts)):
    print(f"  {class_name}: {count} images (weight: {class_weights[i]:.3f})")

# ======================
# Build Optimized Model with EfficientNetB0
# ======================
print("\n" + "=" * 60)
print("STEP 4: MODEL ARCHITECTURE")
print("=" * 60)

base_model = EfficientNetB0(
    weights="imagenet",
    include_top=False,
    input_shape=(IMG_SIZE, IMG_SIZE, 3)
)

base_model.trainable = False  # Freeze for stage 1

# Enhanced Classification Head with Regularization
x = base_model.output
x = layers.GlobalAveragePooling2D()(x)
x = layers.BatchNormalization()(x)

# First dense layer with dropout
x = layers.Dense(512, kernel_regularizer=tf.keras.regularizers.l2(0.001))(x)
x = layers.Activation('relu')(x)
x = layers.BatchNormalization()(x)
x = layers.Dropout(0.5)(x)

# Second dense layer
x = layers.Dense(256, kernel_regularizer=tf.keras.regularizers.l2(0.001))(x)
x = layers.Activation('relu')(x)
x = layers.BatchNormalization()(x)
x = layers.Dropout(0.4)(x)

# Third dense layer
x = layers.Dense(128, kernel_regularizer=tf.keras.regularizers.l2(0.001))(x)
x = layers.Activation('relu')(x)
x = layers.BatchNormalization()(x)
x = layers.Dropout(0.3)(x)

# Output layer with label smoothing (implemented in loss)
output = layers.Dense(NUM_CLASSES, activation="softmax")(x)

model = models.Model(inputs=base_model.input, outputs=output)

print(f"Model created with {model.count_params():,} total parameters")
print(f"Trainable parameters: {sum([tf.size(w).numpy() for w in model.trainable_weights]):,}")

# ======================
# Enhanced Callbacks
# ======================
checkpoint = ModelCheckpoint(
    MODEL_SAVE_PATH,
    monitor="val_accuracy",
    save_best_only=True,
    mode='max',
    verbose=1
)

reduce_lr = ReduceLROnPlateau(
    monitor="val_loss",
    factor=0.2,
    patience=4,
    min_lr=1e-7,
    verbose=1,
    cooldown=2
)

early_stop = EarlyStopping(
    monitor="val_loss",
    patience=10,
    restore_best_weights=True,
    verbose=1
)

# ======================
# Stage 1: Feature Extraction
# ======================
print("\n" + "=" * 60)
print("STAGE 1: FEATURE EXTRACTION (Transfer Learning)")
print("=" * 60)

# Use label smoothing for better generalization
model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
    loss=tf.keras.losses.CategoricalCrossentropy(label_smoothing=0.1),
    metrics=["accuracy", tf.keras.metrics.TopKCategoricalAccuracy(k=3, name='top_3_accuracy')]
)

history1 = model.fit(
    train_generator,
    validation_data=val_generator,
    epochs=EPOCHS_STAGE1,
    class_weight=class_weights,
    callbacks=[checkpoint, reduce_lr, early_stop],
    verbose=1
)

print("\nStage 1 completed!")
print(f"Best validation accuracy: {max(history1.history['val_accuracy']):.4f}")

# ======================
# Stage 2: Fine-tuning
# ======================
print("\n" + "=" * 60)
print("STAGE 2: FINE-TUNING (Partial Unfreezing)")
print("=" * 60)

# Load best model from stage 1
model = tf.keras.models.load_model(MODEL_SAVE_PATH)
base_model = model.layers[0]
base_model.trainable = True

# Freeze early layers, unfreeze later layers
freeze_until = len(base_model.layers) // 2
for layer in base_model.layers[:freeze_until]:
    layer.trainable = False

trainable_layers = sum([1 for layer in base_model.layers if layer.trainable])
print(f"Unfrozen {trainable_layers}/{len(base_model.layers)} layers in base model")

# Recompile with lower learning rate
model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),
    loss=tf.keras.losses.CategoricalCrossentropy(label_smoothing=0.1),
    metrics=["accuracy", tf.keras.metrics.TopKCategoricalAccuracy(k=3, name='top_3_accuracy')]
)

history2 = model.fit(
    train_generator,
    validation_data=val_generator,
    epochs=EPOCHS_STAGE2,
    class_weight=class_weights,
    callbacks=[checkpoint, reduce_lr, early_stop],
    verbose=1
)

print("\nStage 2 completed!")
print(f"Best validation accuracy: {max(history2.history['val_accuracy']):.4f}")

# ======================
# Final Evaluation
# ======================
print("\n" + "=" * 60)
print("FINAL EVALUATION")
print("=" * 60)

# Load best model
best_model = tf.keras.models.load_model(MODEL_SAVE_PATH)

# Evaluate on validation set
print("\nEvaluating on validation set...")
loss, accuracy, top3_acc = best_model.evaluate(val_generator, verbose=0)

print(f"\n{'='*60}")
print(f"FINAL RESULTS")
print(f"{'='*60}")
print(f"Validation Loss: {loss:.4f}")
print(f"Validation Accuracy: {accuracy*100:.2f}%")
print(f"Top-3 Accuracy: {top3_acc*100:.2f}%")
print(f"{'='*60}")

if accuracy >= 0.85:
    print(f"\n✓ SUCCESS! Achieved target accuracy of >85%")
else:
    print(f"\n! Accuracy is {accuracy*100:.2f}%. Target is 85%.")
    print(f"  Consider: more data, longer training, or different augmentations.")

print(f"\nBest model saved at: {MODEL_SAVE_PATH}")
print("Training completed successfully!")

# Save training history
import json
history_path = "facial_expression/model/training_history.json"
combined_history = {
    'stage1': {k: [float(v) for v in vals] for k, vals in history1.history.items()},
    'stage2': {k: [float(v) for v in vals] for k, vals in history2.history.items()},
    'final_metrics': {
        'val_loss': float(loss),
        'val_accuracy': float(accuracy),
        'top3_accuracy': float(top3_acc)
    }
}
with open(history_path, 'w') as f:
    json.dump(combined_history, f, indent=2)
print(f"Training history saved to: {history_path}")

# Save labels mapping
labels_path = "facial_expression/model/labels.json"
labels_dict = {v: k for k, v in train_generator.class_indices.items()}
with open(labels_path, 'w') as f:
    json.dump(labels_dict, f, indent=2)
print(f"Labels mapping saved to: {labels_path}")

print("\n" + "=" * 60)
print("ALL TASKS COMPLETED!")
print("=" * 60)