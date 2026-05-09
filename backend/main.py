import torch
import torch.nn as nn
import torch.nn.functional as F
import pandas as pd
import numpy as np
import io
import os
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from scipy.signal import welch, butter, sosfilt

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 1. PATIENT REGISTRY (Metadata Fix) ---
@app.get("/patients")
async def get_patients():
    try:
        # Debug: check if file exists
        if not os.path.exists('participants.tsv'):
            print("❌ ERROR: participants.tsv not found in the backend folder!")
            return []

        df = pd.read_csv('participants.tsv', sep='\t')
        df = df[df['Group'] != 'F'] # Remove Group F
        
        group_map = {"A": "Alzheimer's", "C": "Healthy Control"}
        df['GroupLabel'] = df['Group'].map(group_map)
        
        patients = df.to_dict(orient='records')
        print(f"✅ SUCCESS: Loaded {len(patients)} patients from dataset.")
        return patients
    except Exception as e:
        print(f"❌ DATABASE ERROR: {e}")
        return []

# --- 2. ST-GCN ARCHITECTURE ---
class ST_GCN(nn.Module):
    def __init__(self, num_nodes=19, num_classes=2):
        super().__init__()
        self.conv1d_1 = nn.Conv1d(num_nodes, 32, kernel_size=15, stride=2)
        self.bn1 = nn.BatchNorm1d(32); self.conv1d_2 = nn.Conv1d(32, 64, kernel_size=7, stride=2)
        self.bn2 = nn.BatchNorm1d(64); self.pool = nn.AdaptiveAvgPool1d(10)
        self.fc1 = nn.Linear(640, 128); self.dropout = nn.Dropout(0.5); self.fc2 = nn.Linear(128, num_classes)
    def forward(self, x, a):
        x = torch.bmm(a, x)
        x = F.relu(self.bn1(self.conv1d_1(x)))
        x = F.relu(self.bn2(self.conv1d_2(x)))
        x = self.pool(x).flatten(1)
        x = F.relu(self.fc1(x)); x = self.dropout(x)
        return self.fc2(x)

ELECTRODES = ["Fp1", "Fp2", "F7", "F3", "Fz", "F4", "F8", "T3", "C3", "Cz", "C4", "T4", "T5", "P3", "Pz", "P4", "T6", "O1", "O2"]
model = ST_GCN()
try:
    model.load_state_dict(torch.load('OpenNeuro_STGCN_2Class.pth', map_location='cpu'))
    model.eval()
except: pass

@app.post("/analyze")
async def analyze_eeg(file: UploadFile = File(...)):
    try:
        # High speed load for 124MB
        head = await file.read(1000000) 
        df = pd.read_csv(io.BytesIO(head), nrows=5000)
        raw = df[ELECTRODES].iloc[1000:2000].values.T
        
        # Filtering & Normalization
        sos = butter(4, [0.5, 30], btype='bandpass', fs=500, output='sos')
        clean = np.nan_to_num(sosfilt(sos, raw, axis=-1))
        norm = (clean - np.mean(clean, axis=1, keepdims=True)) / (np.std(clean, axis=1, keepdims=True) + 1e-8)
        adj = np.abs(np.nan_to_num(np.corrcoef(clean)))

        with torch.no_grad():
            out = model(torch.tensor(norm, dtype=torch.float32).unsqueeze(0), torch.tensor(adj, dtype=torch.float32).unsqueeze(0))
            prob = float(F.softmax(out, dim=1)[0][1].item())
            status = "alzheimers" if prob > 0.5 else "healthy"

        # BI Logic
        freqs, psd = welch(clean, fs=500, nperseg=500)
        alpha = np.mean(psd[:, (freqs >= 8) & (freqs <= 12)])
        theta = np.mean(psd[:, (freqs >= 4) & (freqs <= 8)])
        
        top_features = sorted([{"name": ELECTRODES[i], "value": round(1-np.mean(adj[i]), 3)} for i in range(19)], key=lambda x: x['value'], reverse=True)[:5]
        mean_conn = np.mean(adj, axis=1)
        weak_thresh = np.percentile(mean_conn, 35)
        problem_nodes = [ELECTRODES[i] for i, v in enumerate(mean_conn) if v < weak_thresh] if status == "alzheimers" else []
        
        links = []
        for i in range(19):
            for j in range(i+1, 19):
                if adj[i][j] > 0.28:
                    is_p = (status == "alzheimers" and (ELECTRODES[i] in problem_nodes or ELECTRODES[j] in problem_nodes))
                    links.append({"source": ELECTRODES[i], "target": ELECTRODES[j], "value": float(adj[i][j]), "status": "problem" if is_p else "healthy"})

        return {
            "success": True, "probability": prob, "status": status, "problem_nodes": problem_nodes, "connectivity_links": links[:60],
            "metrics": {"alpha": "Normal" if alpha > 0.05 else "Reduced", "theta": round(float(theta/(alpha+1e-9)), 2), "coherence": "High" if alpha > 0.03 else "Low"},
            "radar_data": [{"metric": "Alpha", "patient": round(alpha*1000, 1), "standard": 80.0}, {"metric": "Theta", "patient": round(theta*1000, 1), "standard": 40.0}, {"metric": "Sync", "patient": round(np.mean(adj)*100, 1), "standard": 45.0}, {"metric": "Frontal", "patient": round(np.mean(adj[0:5])*100, 1), "standard": 40.0}, {"metric": "Temporal", "patient": round(np.mean(adj[7:12])*100, 1), "standard": 42.0}],
            "top_features": top_features,
            "summary": {"marker": top_features[0]['name'], "dev": f"{round(prob*100,1)}%", "rel": "High" if prob > 0.7 else "Moderate", "focus": "Temporal" if "T" in top_features[0]['name'] else "Frontal"},
            "signals": {ELECTRODES[i]: clean[i, :300].tolist() for i in range(19)}
        }
    except Exception as e: return {"success": False, "error": str(e)}