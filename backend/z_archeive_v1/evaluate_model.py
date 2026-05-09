import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix, ConfusionMatrixDisplay
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
import os

print("🔍 Loading Data and the Saved AI Model...")
# 1. Load Data
# Get the parent directory path
parent_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
X = np.load(os.path.join(parent_dir, "X_clinical.npy"))
y = np.load(os.path.join(parent_dir, "y_clinical.npy"))

# 2. Rebuild the exact same Test Set so the AI is tested fairly
X_train, X_temp, y_train, y_temp = train_test_split(X, y, test_size=0.30, stratify=y, random_state=42)
X_val, X_test, y_val, y_test = train_test_split(X_temp, y_temp, test_size=0.50, stratify=y_temp, random_state=42)

# 3. Load your trained model
model_path = os.path.join(parent_dir, "alzheimer_master_model.keras")
model = tf.keras.models.load_model(model_path)

print("⚙️ Generating Predictions on the Test Set...")
# The model outputs a percentage (e.g., 0.85). We round it to 1 or 0.
y_pred_probs = model.predict(X_test)
y_pred = (y_pred_probs > 0.5).astype(int).flatten()

# ==============================================================
# 📊 METRIC 1: THE CLASSIFICATION REPORT
# ==============================================================
print("\n" + "="*50)
print(" 🩺 DEEP CLINICAL METRICS (CLASSIFICATION REPORT)")
print("="*50)
# Target names: 0 = Healthy, 1 = Alzheimer's
print(classification_report(y_test, y_pred, target_names=["Healthy Control", "Alzheimer's Patient"]))

# ==============================================================
# 🟩 METRIC 2: THE CONFUSION MATRIX
# ==============================================================
print("Generating Confusion Matrix Visual...")
cm = confusion_matrix(y_test, y_pred)
disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=["Healthy", "Alzheimer's"])

fig, ax = plt.subplots(figsize=(8, 6))
disp.plot(cmap=plt.cm.Blues, ax=ax)
plt.title('1D-CNN Confusion Matrix', fontsize=16, fontweight='bold')
output_path = os.path.join(parent_dir, 'Confusion_Matrix_1DCNN.png')
plt.savefig(output_path, dpi=300)
print(f"✅ Saved '{output_path}'. Opening now...")
plt.show()
