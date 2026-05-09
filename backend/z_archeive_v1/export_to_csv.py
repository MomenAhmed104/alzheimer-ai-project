import mne
import pandas as pd
import os
import warnings

# Silence MNE warnings
warnings.filterwarnings('ignore')
mne.set_log_level('WARNING')

# ==============================================================
# 📂 PATHS
# ==============================================================
BASE_DIR = r"D:\mumen\neuro_data"
DERIVATIVES_PATH = os.path.join(BASE_DIR, "derivatives")
PARTICIPANTS_FILE = os.path.join(BASE_DIR, "participants.tsv")

# Create a new folder specifically for your CSVs
CSV_OUT_DIR = os.path.join(BASE_DIR, "CSV_Exports")
if not os.path.exists(CSV_OUT_DIR):
    os.makedirs(CSV_OUT_DIR)

CHANNELS = ['Fp1', 'Fp2', 'F7', 'F3', 'Fz', 'F4', 'F8', 'T3', 'C3', 'Cz', 'C4', 'T4', 'T5', 'P3', 'Pz', 'P4', 'T6', 'O1', 'O2']

print("🚀 --- BOOTING CSV EXPORT PIPELINE ---")

# Load and clean the Answer Key
df = pd.read_csv(PARTICIPANTS_FILE, sep=None, engine='python')
df.columns = df.columns.str.strip().str.replace('"', '').str.replace("'", "")
df['participant_id'] = df['participant_id'].astype(str).str.strip().str.replace('"', '')
df['Group'] = df['Group'].astype(str).str.strip().str.upper().str.replace('"', '').str.replace("'", "")

processed_count = 0

for _, p in df.iterrows():
    group = p['Group']
    sub_id = p['participant_id']
    
    # Target our A (Alzheimer's) and C (Control) groups
    if group == 'A' or group == 'C':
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
            out_file = os.path.join(CSV_OUT_DIR, f"{sub_id}_Group_{group}.csv")
            
            # Skip if we already exported this patient (saves time if it crashes)
            if os.path.exists(out_file):
                print(f"⏭️ Skipping {sub_id} - CSV already exists.")
                continue
                
            print(f"📝 Exporting {sub_id} (Group {group}) to CSV...")
            try:
                # 1. Load the raw binary data
                raw = mne.io.read_raw_eeglab(file_path, preload=True)
                
                # 2. Pick only our 19 specific channels
                valid_channels = [ch for ch in CHANNELS if ch in raw.ch_names]
                raw.pick_channels(valid_channels)
                
                # 3. Translate directly to a Pandas DataFrame
                # 'time_format=None' keeps the time column as simple seconds (0.000, 0.002, 0.004...)
                patient_df = raw.to_data_frame(time_format=None)
                
                # Add the target label as the last column so it's ready for ML
                patient_df['Diagnosis'] = 1 if group == 'A' else 0
                
                # 4. Save to CSV
                patient_df.to_csv(out_file, index=False)
                print(f"   ✅ Saved {len(patient_df):,} rows.")
                processed_count += 1
                
            except Exception as e:
                print(f"   ⚠️ Error exporting {sub_id}: {e}")
        else:
            print(f"   ❌ No .set file found in folder {sub_id}")

print("\n==================================================")
print(f"🏁 EXPORT COMPLETE. Successfully created {processed_count} CSV files.")
print(f"📂 You can find them here: {CSV_OUT_DIR}")
print("==================================================")