# Retroactive Exercise Detection
Master's thesis by: Leevi M - Oct 29th 2026

## Introduction

This repository contains complete implementation for my Master's thesis, which aimed to produce Proof of concept of the retroactive exercise detection system, which could be run in a microservice.

Working implementation can be started and tested with the given example days by first starting the backend-service, for example, in a container and starting the thesis-vite-frontend locally.

The implementation is divided into several subsections which are presented in the 'Repository layout'.

## Repository layout

### 1. `data-collection/`
- contains `data/` folder, has date 2 example datas
- `data-fetcher-node` implementation
- see [..data-fetcher-node/readme.md](data-collection/data-fetcher-node/readme.md)


### 2. `data-analysis/`
- Early data-analysis scripts
- per-date analysis notebook
- Initial model design and testing notebook
- V1.2x models design and training notebook
- mass-training notebook
- V1.3 models design and training notebook
- scoring notebooks - V3 for latest comparisons
- see [data-analysis/readme.md](data-analysis/readme.md) for data-formatting to dataframes from example days.

### 3. `backend/`
- Implementation of the Java microservice.
- Contains 2 models for testing
- Start by running (after docker/podman running):
```
mvn install
docker compose -f compose.yml up  
```

### 4. `frontend/`
- Implementation of the demo-frontend.
- In `frontend/thesis-vite-frontend`, run:
```sh
npm install
npm run dev
```

### Other
- diary/ - 2 example days for testing
- pics/ work progress snapshots
