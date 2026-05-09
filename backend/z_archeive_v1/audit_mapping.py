import pandas as pd
import os

BASE_DIR = r"D:\mumen\neuro_data"
DERIVATIVES_PATH = os.path.join(BASE_DIR, "derivatives")
PARTICIPANTS_FILE = os.path.join(BASE_DIR, "participants.tsv")

print("🔍 --- THE DEEP AUDIT ---")

# 1. Check if the file exists
if not os.path.exists(PARTICIPANTS_FILE):
    print(f"❌ FILE MISSING: I cannot find 'participants.tsv' at {PARTICIPANTS_FILE}")
else:
    print(f"✅ FOUND: 'participants.tsv'")
    
    # 2. Check the format (is it tab or comma separated?)
    try:
        # We try to read it both ways to be safe
        df = pd.read_csv(PARTICIPANTS_FILE, sep=None, engine='python')
        print(f"📄 File Columns found: {list(df.columns)}")
        print(f"🆔 First 3 IDs in file: {list(df.iloc[:3, 0])}") # First column usually has IDs
        
        # 3. Check the folder names
        if os.path.exists(DERIVATIVES_PATH):
            folders = [d for d in os.listdir(DERIVATIVES_PATH) if os.path.isdir(os.path.join(DERIVATIVES_PATH, d))]
            print(f"📂 First 3 Folders on Disk: {folders[:3]}")
            
            # 4. Try to find a match
            sample_id = str(df.iloc[0, 0])
            if sample_id in folders:
                print(f"🤝 MATCH FOUND! ID '{sample_id}' exists as a folder.")
            else:
                print(f"💔 MISMATCH: ID '{sample_id}' from the file does NOT match folder names.")
                print(f"   (Hint: Check if the file says '001' but the folder is 'sub-001')")
                
        else:
            print(f"❌ FOLDER MISSING: Derivatives path is wrong: {DERIVATIVES_PATH}")
    except Exception as e:
        print(f"❌ ERROR reading file: {e}")