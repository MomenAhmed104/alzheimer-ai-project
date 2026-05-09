import numpy as np
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Conv1D, MaxPooling1D, Flatten, Dense, Dropout, BatchNormalization
from sklearn.model_selection import train_test_split

print("🧠 Loading the Golden Dataset...")
X = np.load("X_clinical.npy")
y = np.load("y_clinical.npy")

print(f"📊 Initial Dataset Shape: {X.shape}") 

# ==============================================================
# ✂️ THE 70 / 15 / 15 SPLIT
# ==============================================================
# CUT 1: Take 70% for Training, leave 30% in a "Temp" pile
X_train, X_temp, y_train, y_temp = train_test_split(X, y, test_size=0.30, stratify=y, random_state=42)

# CUT 2: Cut the 30% Temp pile exactly in half (15% Validation, 15% Test)
X_val, X_test, y_val, y_test = train_test_split(X_temp, y_temp, test_size=0.50, stratify=y_temp, random_state=42)

print(f"📚 Training:   {len(X_train)} windows (70%)")
print(f"📝 Validation: {len(X_val)} windows (15%)")
print(f"🎓 Test:       {len(X_test)} windows (15%)")
# ==============================================================

# Build the Clinical CNN Architecture
model = Sequential([
    Conv1D(filters=64, kernel_size=5, activation='relu', input_shape=(X.shape[1], X.shape[2])),
    BatchNormalization(),
    MaxPooling1D(pool_size=2),
    
    Conv1D(filters=128, kernel_size=5, activation='relu'),
    BatchNormalization(),
    MaxPooling1D(pool_size=2),
    
    Conv1D(filters=64, kernel_size=3, activation='relu'),
    MaxPooling1D(pool_size=2),
    
    Dropout(0.4), 
    Flatten(),
    
    Dense(64, activation='relu'),
    Dropout(0.3),
    Dense(1, activation='sigmoid') 
])

model.compile(optimizer=tf.keras.optimizers.Adam(learning_rate=0.001), 
              loss='binary_crossentropy', 
              metrics=['accuracy'])

print("\n🚀 Training the AI...")
# Notice we are now using (X_val, y_val) for the validation_data!
history = model.fit(X_train, y_train, 
                    epochs=20, 
                    batch_size=32, 
                    validation_data=(X_val, y_val))

print("\n🎓 TAKING THE FINAL EXAM...")
# The AI has NEVER seen X_test before this exact moment.
test_loss, test_accuracy = model.evaluate(X_test, y_test)

print(f"\n🏆 FINAL REAL-WORLD ACCURACY: {test_accuracy * 100:.2f}%")

model.save("alzheimer_master_model.keras")
print("💾 Model completely trained and saved as 'alzheimer_master_model.keras'")