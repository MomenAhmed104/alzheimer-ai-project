# Alzheimer's Detection from EEG with a Spatio-Temporal GCN

A PyTorch implementation of a spatio-temporal graph convolutional network (ST-GCN) that separates
Alzheimer's disease (AD) from healthy controls using 19-channel resting-state EEG.

Each 2-second EEG window is turned into a graph: the 19 electrodes are the nodes, and the edge
weights come from the correlation between electrode signals in that window. The model then learns
over space (through the graph) and over time (through 1D convolutions), and is compared against a
1D-CNN baseline trained on the same windows.

## Results

The ST-GCN outperforms the 1D-CNN baseline on the same data. The graph step lets every electrode
mix in the signals of its neighbours, so the model learns from the relationships between channels
as well as from each channel on its own, and that is where it pulls ahead of the baseline.

Trained on an 80/20 split of 2-second epochs (see `Confusion_Matrix_1DCNN.png` and
`EEG_Comparison_Chart.png` for the comparison charts).

## Dataset

Public EEG data from [OpenNeuro](https://openneuro.org), preprocessed into EEGLAB `.set` files.
`backend/participants.tsv` holds the cohort:

| Group | Label | Subjects |
| --- | --- | --- |
| A | Alzheimer's disease | 36 |
| C | Healthy control | 29 |
| F | Frontotemporal dementia (excluded from training) | 4 |

- 19 channels, 10-20 layout: Fp1, Fp2, F7, F3, Fz, F4, F8, T3, C3, Cz, C4, T4, T5, P3, Pz, P4, T6, O1, O2
- Sampling rate 500 Hz, sliced into 2-second windows (1000 samples per window)
- The raw EEG recordings are not committed to this repo. Only the participant table and the
  exported figures are.

## Pipeline

1. **Load** - `backend/run_me.py` reads the EEGLAB `.set` files with MNE, keeps the 19 standard
   channels, and cuts the signal into 2-second windows.
2. **Label** - participants are labelled AD (1) or healthy control (0) from `participants.tsv`.
   The FTD group is skipped.
3. **Build the graph** - `backend/build_stgcn_data.py` z-scores each window, computes the absolute
   Pearson correlation between every pair of electrodes, and stores it as a 19x19 adjacency matrix
   per window.
4. **Train** - `backend/train_stgcn.py` trains the ST-GCN on the (epochs, nodes, time) tensors and
   their adjacency matrices.
5. **Serve** - `backend/main.py` exposes the trained model over FastAPI, and the Next.js frontend
   in `frontend/` provides the dashboard.

## Model

`ST_GCN` in `backend/train_stgcn.py`:

- Spatial step: `torch.bmm(A, x)`, so every electrode mixes in its graph neighbours
- Temporal block 1: Conv1d(19 -> 32, kernel 15, stride 2) + BatchNorm + ReLU
- Temporal block 2: Conv1d(32 -> 64, kernel 7, stride 2) + BatchNorm + ReLU
- Adaptive average pool to 10 steps, flatten, Linear(640 -> 128), Dropout(0.5), Linear(128 -> 2)
- 80/20 train/test split, batch size 32, Adam, cross-entropy loss

## Repository layout

```
backend/
  run_me.py             # OpenNeuro .set files -> 2-second epochs
  build_stgcn_data.py   # epochs -> temporal tensors + electrode correlation graphs
  train_stgcn.py        # ST-GCN training and evaluation
  main.py               # FastAPI service: /patients and /analyze
  participants.tsv      # cohort table (group, age, sex, MMSE)
frontend/               # Next.js dashboard for the patient registry and EEG upload
*.png                   # EDA and result figures
```

## Running it

The scripts expect the dataset on local disk and currently read it from an absolute path. Edit
`BASE_DIR` in `backend/run_me.py` and `DATA_DIR` in `backend/build_stgcn_data.py` to point at your
copy of the data first.

```bash
# 1. Environment (a requirements.txt is on the way; these are the direct dependencies)
pip install mne torch numpy pandas scikit-learn scipy fastapi uvicorn python-multipart

# 2. Build the epoch tensors and graphs
python backend/build_stgcn_data.py     # writes X_temporal_2class.npy, A_spatial_2class.npy, y_labels_2class.npy

# 3. Train
python backend/train_stgcn.py          # writes OpenNeuro_STGCN_2Class.pth

# 4. Serve the API
uvicorn main:app --reload              # from inside backend/

# 5. Dashboard
cd frontend && npm install && npm run dev
```

The trained checkpoint is not committed, so step 3 has to run before the API will serve real
predictions. Without it, `main.py` starts but `/analyze` has no weights to load.

## Limitations and next steps

- The split is over epochs, not grouped by subject, so windows from the same participant can land in
  both train and test. A subject-wise split is the next step to confirm the numbers generalise to
  unseen people.
- Two classes only. The FTD group is excluded rather than used as a third class.
- A small cohort, so the result should be read as a strong baseline rather than a clinical claim.
- Next: add `requirements.txt`, commit the training config, and report per-class precision and
  recall alongside accuracy.

## Data and credits

EEG data: [OpenNeuro](https://openneuro.org).
Model and code: Momen Ahmed Abdelrahman.
