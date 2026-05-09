import mne
import numpy as np
import pandas as pd
import os
import warnings

# Silence MNE warnings
warnings.filterwarnings('ignore')
mne.set_log_level('WARNING')

BASE_DIR = r"D:\mumen\neuro_data"
DERIVATIVES_PATH = os.path.join(BASE_DIR, "derivatives")
PARTICIPANTS_FILE = os.path.join(BASE_DIR, "participants.tsv")
CHANNELS = ['Fp1', 'Fp2', 'F7', 'F3', 'Fz', 'F4', 'F8', 'T3', 'C3', 'Cz', 'C4', 'T4', 'T5', 'P3', 'Pz', 'P4', 'T6', 'O1', 'O2']

print("🚀 --- RUNNING THE REAL V8 SCRIPT (THE 'A' & 'C' FIX) ---")

# Load and clean the Answer Key
df = pd.read_csv(PARTICIPANTS_FILE, sep=None, engine='python')
df.columns = df.columns.str.strip().str.replace('"', '').str.replace("'", "")
df['participant_id'] = df['participant_id'].astype(str).str.strip().str.replace('"', '')
df['Group'] = df['Group'].astype(str).str.strip().str.upper().str.replace('"', '').str.replace("'", "")

print(f"✅ Loaded {len(df)} patients.")

X, y = [], []
ad_count, cn_count = 0, 0

for _, p in df.iterrows():
    group = p['Group']
    sub_id = p['participant_id']
    
    # 🚨 THE FIX: Looking for 'A' and 'C' instead of 'AD' and 'CN'
    if group == 'A' or group == 'C':
        label = 1 if group == 'A' else 0
        patient_folder = os.path.join(DERIVATIVES_PATH, sub_id)
        
        # Hunt for the .set file
        file_path = None
        if os.path.exists(patient_folder):
            for root, dirs, files in os.walk(patient_folder):
                for file in files:
                    if file.endswith(".set"):
                        file_path = os.path.join(root, file)
                        break
        
        if file_path:
            print(f"🧠 Processing {sub_id} (Group {group})...")
            try:
                raw = mne.io.read_raw_eeglab(file_path, preload=True)
                
                # Check for our 19 sensors
                if all(ch in raw.ch_names for ch in CHANNELS):
                    data = raw.get_data(picks=CHANNELS).T
                    
                    # Chop into 2-second windows (1000 rows)
                    epochs = [data[i : i + 1000] for i in range(0, len(data) - 1000, 1000)]
                    
                    if epochs:
                        X.append(np.array(epochs))
                        y.append(np.full(len(epochs), label))
                        if label == 1: ad_count += 1 
                        else: cn_count += 1
                        print(f"   ✅ Saved {len(epochs)} windows.")
                else:
                    print(f"   ⚠️ Missing standard channels in {sub_id}")
            except Exception as e:
                print(f"   ⚠️ Error reading {sub_id}: {e}")
        else:
            print(f"   ❌ No .set file found in folder {sub_id}")

if X:
    X_final = np.vstack(X)
    y_final = np.concatenate(y)
    print("\n==================================================")
    print(f"📊 SUCCESS! Processed Alzheimer's (A): {ad_count} | Healthy (C): {cn_count}")
    print(f"📐 Final 3D Matrix Shape: {X_final.shape}")
    print("==================================================")
    np.save("X_clinical.npy", X_final)
    np.save("y_clinical.npy", y_final)
else:
    print("\n🚨 STILL FAILED. ZERO DATA EXTRACTED.")