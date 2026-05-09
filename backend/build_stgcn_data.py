import os
import glob
import pandas as pd
import numpy as np

print("🧠 --- BOOTING 2-CLASS ST-GCN DATA PIPELINE ---")

# 1. The Absolute Path from your system
DATA_DIR = r"D:\mumen\neuro_data\CSV_Exports"

# Setup master lists to hold all patient data in memory safely
X_all = []
A_all = []
y_all = []

# Find all CSV files in your external folder
csv_files = glob.glob(os.path.join(DATA_DIR, "*.csv"))
print(f"📂 Found {len(csv_files)} total CSV files in {DATA_DIR}")

epochs_processed = 0

for file_path in csv_files:
    filename = os.path.basename(file_path)
    
    # ==========================================
    # 2. THE FILTER: Skip FTD and assign labels
    # ==========================================
    if "Group_F" in filename or "FTD" in filename:
        print(f"⏭️ Skipping FTD patient: {filename}")
        continue
        
    if "Group_A" in filename or "AD" in filename:
        label = 1
    elif "Group_C" in filename or "CN" in filename or "Healthy" in filename:
        label = 0
    else:
        continue

    print(f"⚙️ Processing {filename} (Class: {label})...")
    
    # ==========================================
    # 3. LOAD AND SLICE (TEMPORAL) - Fixed for Data Leakage
    # ==========================================
    df = pd.read_csv(file_path)
    
    # 🔴 THE SURGICAL CUT: 
    # Grab all rows, but only columns from index 1 (skipping time) 
    # up to -1 (skipping the diagnosis column at the end).
    raw_data = df.iloc[:, 1:-1].values 
    
    rows_per_epoch = 1000 # 500Hz * 2 Seconds
    num_electrodes = raw_data.shape[1] # This is now exactly 19
    
    total_epochs = raw_data.shape[0] // rows_per_epoch
    trimmed_data = raw_data[:total_epochs * rows_per_epoch, :]
    
    # Reshape to (Epochs, Electrodes, Time Steps)
    X_temp = trimmed_data.reshape(total_epochs, rows_per_epoch, num_electrodes)
    X_temp = np.transpose(X_temp, (0, 2, 1))
    
    # ==========================================
    # 4. SPATIAL MAPPER
    # ==========================================
    A_temp = np.zeros((total_epochs, num_electrodes, num_electrodes))
    for i in range(total_epochs):
        corr_matrix = np.corrcoef(X_temp[i])
        # Replace any potential math errors with 0.0 to prevent crashing
        np.nan_to_num(corr_matrix, copy=False, nan=0.0) 
        A_temp[i] = np.abs(corr_matrix)
        
    X_all.append(X_temp)
    A_all.append(A_temp)
    
    y_temp = np.full((total_epochs,), label)
    y_all.append(y_temp)
    
    epochs_processed += total_epochs

# ==========================================
# 5. MERGE AND SAVE
# ==========================================
print("\n📦 Merging all patient data into master arrays...")
X_final = np.vstack(X_all)
A_final = np.vstack(A_all)
y_final = np.concatenate(y_all)

print("\n💾 SAVING TO DISK...")
np.save("X_temporal_2class.npy", X_final)
np.save("A_spatial_2class.npy", A_final)
np.save("y_labels_2class.npy", y_final)

print(f"✅ SUCCESS! Generated {epochs_processed} total 2-second Epochs.")
print(f"Features (X) Shape: {X_final.shape}")
print(f"Maps (A) Shape: {A_final.shape}")
print(f"Labels (y) Shape: {y_final.shape}")